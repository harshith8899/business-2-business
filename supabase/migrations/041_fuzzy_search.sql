-- =============================================================================
-- Migration: 041_fuzzy_search.sql
-- Description:
--   Typo-tolerant, ranked text search for every browse surface and the
--   global search (issue #56). "lathee" finds "Lathe", "compresser" finds
--   "Compressor", and exact matches always rank above near-spellings.
--
--   How it works:
--     * pg_trgm compares words by shared three-letter chunks
--       (word_similarity).
--     * search_token_score(token, text) scores one search word against
--       one text: 1 for an exact (case-insensitive) substring, otherwise
--       its word_similarity. Words under 4 letters must match exactly
--       ("cnc", "gst", "vmc"), because near-spellings of very short words
--       are mostly noise.
--     * search_score(tokens, main, extra) needs EVERY search word to
--       match the main text (title/headline) or the extra text
--       (description/about) with a score of at least 0.6, and returns NULL
--       otherwise. The rank is the sum of each word's best score, with
--       matches in the extra text weighted 0.8, so title matches rank
--       first.
--     * One search_<table>(tokens) function per searched table. Each
--       returns that table's own rows (active ones only), best match
--       first, so the app keeps its existing select/embeds/filters and
--       just starts the query from the function instead of the table.
--       Every table tagged with machine categories also takes
--       p_category_ids: rows in those categories match too, ranked like an
--       exact title match (used by global search when the term names a
--       category). That is the five tables with a machine_category_id
--       column, and the four provider tables whose categories live in a
--       join table (service, job work, packers & movers, job seekers).
--       Business Services and Investors have no machine categories.
--     * The app splits and normalises the search into words
--       (src/lib/api/searchUtil.js searchTokens) and passes them as
--       p_tokens.
--     * public_browse() (signed-out search) gets the same matching.
--
--   Security: every search_<table> function is SECURITY INVOKER, so the
--   caller's RLS on the underlying table applies exactly as for a direct
--   select. Execute is granted to authenticated only, as the tables
--   themselves are authenticated-only (020). No table, column, row or
--   policy changes.
--
--   No trigram indexes: the score is computed per active row, so an index
--   would not be used. Fine at current table sizes; revisit if search gets
--   slow.
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- Unqualified word_similarity on purpose: search_path includes both public
-- and extensions, so this works wherever pg_trgm is installed.
CREATE OR REPLACE FUNCTION public.search_token_score(p_token TEXT, p_text TEXT)
RETURNS REAL
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = public, extensions
AS $$
    SELECT (CASE
        WHEN p_text IS NULL OR p_token IS NULL OR p_token = '' THEN 0
        WHEN strpos(lower(p_text), lower(p_token)) > 0 THEN 1
        WHEN length(p_token) < 4 THEN 0
        ELSE word_similarity(lower(p_token), lower(p_text))
    END)::REAL;
$$;

COMMENT ON FUNCTION public.search_token_score(TEXT, TEXT) IS
'Search helper: 1 for an exact substring, else pg_trgm word_similarity (0 for words under 4 letters).';

CREATE OR REPLACE FUNCTION public.search_score(p_tokens TEXT[], p_main TEXT, p_extra TEXT)
RETURNS REAL
LANGUAGE plpgsql
IMMUTABLE
PARALLEL SAFE
SET search_path = public, extensions
AS $$
DECLARE
    v_token TEXT;
    v_main  REAL;
    v_extra REAL;
    v_total REAL := 0;
BEGIN
    IF p_tokens IS NULL OR cardinality(p_tokens) = 0 THEN
        RETURN NULL;
    END IF;

    FOREACH v_token IN ARRAY p_tokens LOOP
        v_main  := public.search_token_score(v_token, p_main);
        v_extra := public.search_token_score(v_token, p_extra);
        IF GREATEST(v_main, v_extra) < 0.6 THEN
            RETURN NULL;
        END IF;
        v_total := v_total + GREATEST(v_main, 0.8 * v_extra);
    END LOOP;

    RETURN v_total;
END;
$$;

COMMENT ON FUNCTION public.search_score(TEXT[], TEXT, TEXT) IS
'Search helper: rank of a row for the given search words, or NULL when any word fails to match.';

REVOKE EXECUTE ON FUNCTION public.search_token_score(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_token_score(TEXT, TEXT) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.search_score(TEXT[], TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_score(TEXT[], TEXT, TEXT) TO authenticated;

-- -----------------------------------------------------------------------------
-- One search function per searched table
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.search_marketplace_listings(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.marketplace_listings
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.marketplace_listings t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.title, t.description),
               CASE WHEN t.machine_category_id = ANY (p_category_ids)
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.status = 'ACTIVE'
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_marketplace_listings(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_marketplace_listings(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_service_requirements(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.service_requirements
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.service_requirements t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.title, t.description),
               CASE WHEN t.machine_category_id = ANY (p_category_ids)
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.status = 'ACTIVE'
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_service_requirements(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_service_requirements(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_jobwork_requirements(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.jobwork_requirements
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.jobwork_requirements t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.title, t.description),
               CASE WHEN t.machine_category_id = ANY (p_category_ids)
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.status = 'ACTIVE'
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_jobwork_requirements(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_jobwork_requirements(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_job_posts(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.job_posts
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.job_posts t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.title, t.description),
               CASE WHEN t.machine_category_id = ANY (p_category_ids)
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.status = 'ACTIVE'
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_job_posts(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_job_posts(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_packers_movers_requirements(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.packers_movers_requirements
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.packers_movers_requirements t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.title, t.description),
               CASE WHEN t.machine_category_id = ANY (p_category_ids)
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.status = 'ACTIVE'
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_packers_movers_requirements(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_packers_movers_requirements(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_business_service_requirements(p_tokens TEXT[])
RETURNS SETOF public.business_service_requirements
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.business_service_requirements t
    CROSS JOIN LATERAL (
        SELECT public.search_score(p_tokens, t.title, t.description) AS score
    ) s
    WHERE t.status = 'ACTIVE'
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_business_service_requirements(TEXT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_business_service_requirements(TEXT[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_funding_requirements(p_tokens TEXT[])
RETURNS SETOF public.funding_requirements
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.funding_requirements t
    CROSS JOIN LATERAL (
        SELECT public.search_score(p_tokens, t.title, t.description) AS score
    ) s
    WHERE t.status = 'ACTIVE'
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_funding_requirements(TEXT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_funding_requirements(TEXT[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_service_capabilities(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.service_capabilities
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.service_capabilities t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.title, t.description),
               CASE WHEN EXISTS (
                        SELECT 1 FROM public.service_capability_categories c
                        WHERE c.profile_id = t.profile_id
                          AND c.machine_category_id = ANY (p_category_ids)
                    )
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.is_active
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_service_capabilities(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_service_capabilities(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_jobwork_capabilities(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.jobwork_capabilities
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.jobwork_capabilities t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.title, t.description),
               CASE WHEN EXISTS (
                        SELECT 1 FROM public.jobwork_capability_categories c
                        WHERE c.profile_id = t.profile_id
                          AND c.machine_category_id = ANY (p_category_ids)
                    )
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.is_active
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_jobwork_capabilities(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_jobwork_capabilities(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_packers_movers_capabilities(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.packers_movers_capabilities
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.packers_movers_capabilities t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.title, t.description),
               CASE WHEN EXISTS (
                        SELECT 1 FROM public.packers_movers_capability_categories c
                        WHERE c.profile_id = t.profile_id
                          AND c.machine_category_id = ANY (p_category_ids)
                    )
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.is_active
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_packers_movers_capabilities(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_packers_movers_capabilities(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_job_seeker_profiles(p_tokens TEXT[], p_category_ids UUID[] DEFAULT NULL)
RETURNS SETOF public.job_seeker_profiles
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.job_seeker_profiles t
    CROSS JOIN LATERAL (
        SELECT GREATEST(
               public.search_score(p_tokens, t.headline, t.about),
               CASE WHEN EXISTS (
                        SELECT 1 FROM public.job_seeker_categories c
                        WHERE c.profile_id = t.profile_id
                          AND c.machine_category_id = ANY (p_category_ids)
                    )
                    THEN cardinality(p_tokens)::REAL END
           ) AS score
    ) s
    WHERE t.is_active
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_job_seeker_profiles(TEXT[], UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_job_seeker_profiles(TEXT[], UUID[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_business_service_capabilities(p_tokens TEXT[])
RETURNS SETOF public.business_service_capabilities
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.business_service_capabilities t
    CROSS JOIN LATERAL (
        SELECT public.search_score(p_tokens, t.title, t.description) AS score
    ) s
    WHERE t.is_active
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_business_service_capabilities(TEXT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_business_service_capabilities(TEXT[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.search_investor_capabilities(p_tokens TEXT[])
RETURNS SETOF public.investor_capabilities
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
BEGIN
    RETURN QUERY
    SELECT t.*
    FROM public.investor_capabilities t
    CROSS JOIN LATERAL (
        SELECT public.search_score(p_tokens, t.title, t.description) AS score
    ) s
    WHERE t.is_active
      AND s.score IS NOT NULL
    ORDER BY s.score DESC, t.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_investor_capabilities(TEXT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_investor_capabilities(TEXT[]) TO authenticated;
-- -----------------------------------------------------------------------------
-- public_browse(): signed-out search, same matching
-- Unchanged from 040 except: the term is also split into words, title and
-- category name are matched with search_score() (typo-tolerant, every word
-- must match) instead of a single ILIKE on the whole term, city keeps its
-- plain ILIKE, and results are ranked by match before recency. It stays
-- SECURITY DEFINER (owner runs search_score, so no extra grant to anon).
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.public_browse(
    p_kind  TEXT    DEFAULT NULL,
    p_term  TEXT    DEFAULT NULL,
    p_limit INTEGER DEFAULT 6
)
RETURNS TABLE (
    kind          TEXT,
    id            UUID,
    title         TEXT,
    city          TEXT,
    state         TEXT,
    category_name TEXT,
    condition     TEXT,
    price         NUMERIC,
    deal_type     TEXT,
    section       TEXT,
    created_at    TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    WITH params AS (
        SELECT
            LEAST(GREATEST(COALESCE(p_limit, 6), 1), 20) AS lim,
            CASE
                WHEN p_term IS NULL OR length(btrim(p_term)) = 0 THEN NULL
                ELSE '%' || replace(replace(replace(
                        left(btrim(p_term), 60), '\', '\\'), '%', '\%'), '_', '\_') || '%'
            END AS pattern,
            -- Same word split as the app (minus its plural/generic-word
            -- handling): lower-case words of 2+ letters, at most 5.
            CASE
                WHEN p_term IS NULL OR length(btrim(p_term)) = 0 THEN NULL
                ELSE ARRAY(
                    SELECT w
                    FROM regexp_split_to_table(lower(left(btrim(p_term), 60)), '[^[:alnum:]]+') AS w
                    WHERE length(w) >= 2
                    LIMIT 5
                )
            END AS tokens
    ),
    candidates AS (
        SELECT
            CASE WHEN l.intent = 'SELL' THEN 'SALE' ELSE 'WANTED' END AS kind,
            l.id, l.title, l.city, l.state, c.name AS category_name,
            l.condition::TEXT AS condition, l.price, l.deal_type::TEXT AS deal_type,
            l.section::TEXT AS section, l.created_at, l.profile_id
        FROM marketplace_listings l
        LEFT JOIN machine_categories c ON c.id = l.machine_category_id
        WHERE l.status = 'ACTIVE' AND l.intent IN ('SELL', 'REQUIREMENT')

        UNION ALL
        SELECT 'JOB_WORK', r.id, r.title, r.city, r.state, c.name,
               NULL, NULL, NULL, NULL, r.created_at, r.profile_id
        FROM jobwork_requirements r
        LEFT JOIN machine_categories c ON c.id = r.machine_category_id
        WHERE r.status = 'ACTIVE'

        UNION ALL
        SELECT 'JOB', j.id, j.title, j.city, j.state, COALESCE(j.job_category, c.name),
               NULL, NULL, NULL, NULL, j.created_at, j.profile_id
        FROM job_posts j
        LEFT JOIN machine_categories c ON c.id = j.machine_category_id
        WHERE j.status = 'ACTIVE'

        UNION ALL
        SELECT 'REPAIR', s.id, s.title, s.city, s.state, c.name,
               NULL, NULL, NULL, NULL, s.created_at, s.profile_id
        FROM service_requirements s
        LEFT JOIN machine_categories c ON c.id = s.machine_category_id
        WHERE s.status = 'ACTIVE'

        UNION ALL
        SELECT 'MOVERS', m.id, m.title, m.pickup_city, m.pickup_state, c.name,
               NULL, NULL, NULL, NULL, m.created_at, m.profile_id
        FROM packers_movers_requirements m
        LEFT JOIN machine_categories c ON c.id = m.machine_category_id
        WHERE m.status = 'ACTIVE'
    )
    SELECT r.kind, r.id, r.title, r.city, r.state, r.category_name,
           r.condition, r.price, r.deal_type, r.section, r.created_at
    FROM candidates r
    JOIN profiles p ON p.id = r.profile_id AND p.status = 'ACTIVE'
    CROSS JOIN params
    CROSS JOIN LATERAL (
        SELECT public.search_score(params.tokens, r.title, r.category_name) AS score
    ) s
    WHERE (p_kind IS NULL OR r.kind = p_kind)
      AND public.is_public_safe_text(r.title)
      AND (
          params.pattern IS NULL
          OR s.score IS NOT NULL
          OR r.city ILIKE params.pattern
      )
    ORDER BY s.score DESC NULLS LAST, r.created_at DESC
    LIMIT (SELECT lim FROM params);
$$;

COMMENT ON FUNCTION public.public_browse(TEXT, TEXT, INTEGER) IS
'Read-only previews for signed-out visitors (landing page and search). Returns only non-identifying fields; tables stay authenticated-only.';

REVOKE EXECUTE ON FUNCTION public.public_browse(TEXT, TEXT, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_browse(TEXT, TEXT, INTEGER) TO anon, authenticated;

COMMIT;
