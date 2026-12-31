-- =============================================================================
-- Migration: 040_public_landing_previews.sql
-- Description:
--   Signed-out visitors see a landing page and a search screen before they
--   sign in. 020_require_auth_for_public_reads.sql made every table readable
--   by authenticated users only, and that stays as it is: anon still cannot
--   select from any table.
--
--   Instead, this adds one read-only SECURITY DEFINER function that anon can
--   call. It returns a narrow, fixed set of fields that are safe to show
--   before sign-in:
--     kind, id, title, city, state, category name, condition, price,
--     deal_type, created_at
--   It never returns profile_id, names, company names, phone numbers,
--   descriptions or images. Detail pages, contact and posting stay behind
--   sign-in (and behind the existing table RLS).
--
--   Rows are shown only when the row is ACTIVE and its owner profile is
--   ACTIVE. Rows whose title looks like it contains a phone number, an
--   email address or a link are left out (titles are free text).
--
--   Kinds:
--     SALE      marketplace_listings, intent SELL
--     WANTED    marketplace_listings, intent REQUIREMENT
--     JOB_WORK  jobwork_requirements
--     JOB       job_posts
--     REPAIR    service_requirements
--     MOVERS    packers_movers_requirements
-- =============================================================================

BEGIN;

-- True when free text has no phone number, email address or link.
CREATE OR REPLACE FUNCTION public.is_public_safe_text(p_text TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
    SELECT p_text IS NOT NULL
       AND p_text !~ '\d[\d\s().+-]{8,}\d'
       AND p_text !~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
       AND p_text !~* '(https?://|www\.)';
$$;

COMMENT ON FUNCTION public.is_public_safe_text(TEXT) IS
'Internal helper for public_browse(): rejects text with a phone number, email or link.';

REVOKE EXECUTE ON FUNCTION public.is_public_safe_text(TEXT) FROM PUBLIC, anon, authenticated;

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
            END AS pattern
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
    WHERE (p_kind IS NULL OR r.kind = p_kind)
      AND public.is_public_safe_text(r.title)
      AND (
          params.pattern IS NULL
          OR r.title ILIKE params.pattern
          OR r.city ILIKE params.pattern
          OR r.category_name ILIKE params.pattern
      )
    ORDER BY r.created_at DESC
    LIMIT (SELECT lim FROM params);
$$;

COMMENT ON FUNCTION public.public_browse(TEXT, TEXT, INTEGER) IS
'Read-only previews for signed-out visitors (landing page and search). Returns only non-identifying fields; tables stay authenticated-only.';

REVOKE EXECUTE ON FUNCTION public.public_browse(TEXT, TEXT, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_browse(TEXT, TEXT, INTEGER) TO anon, authenticated;

COMMIT;
