-- =============================================================================
-- Migration: 037_admin_dashboard.sql
-- Description:
--   Read-only, admin-only RPCs backing the /admin dashboard (Metrics, Users,
--   Needs attention tabs). No new tables or columns — everything is derived
--   from existing marketplace tables plus Supabase's own auth.users /
--   auth.sessions.
--
--   Why RPCs instead of client-side queries:
--   - Aggregates (counts, daily series, top-N) over every row would mean
--     pulling whole tables into the browser.
--   - auth.users (email, last_sign_in_at) and auth.sessions (recent session
--     refreshes, our "active users" signal) are not exposed to the client
--     at all, and must stay that way.
--   - enquiries, packers_movers_*, business_service_* and investor/funding
--     tables have no admin SELECT policy (021 predates them / deliberately
--     left enquiries private). Returning only aggregates here avoids
--     widening those tables' RLS.
--
--   Authorization: every public function is SECURITY DEFINER (same
--   convention as is_admin() in 021) and starts with assert_admin(), which
--   raises 42501 for any non-admin caller. EXECUTE is granted to
--   `authenticated` only; anon/PUBLIC are revoked. The internal
--   admin_user_last_seen() helper is not executable by any client role.
--
--   "Active users" caveat: Supabase only stores the latest sign-in per user
--   and the PWA keeps sessions alive via token refresh, so activity is
--   approximated as the most recent of last_sign_in_at and the user's latest
--   session refresh. This answers "active in the last N days" but cannot
--   reconstruct historical daily-active counts.
-- =============================================================================

BEGIN;

-- =============================================================================
-- assert_admin()
-- =============================================================================

CREATE OR REPLACE FUNCTION public.assert_admin()
RETURNS VOID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Admin access required'
            USING ERRCODE = '42501';
    END IF;
END;
$$;

COMMENT ON FUNCTION public.assert_admin() IS
'Raises insufficient_privilege (42501) unless the caller is an admin. First statement of every admin_* RPC.';

REVOKE EXECUTE ON FUNCTION public.assert_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.assert_admin() TO authenticated;

-- =============================================================================
-- admin_user_last_seen() — internal helper, not client-callable
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_user_last_seen()
RETURNS TABLE (user_id UUID, last_seen_at TIMESTAMPTZ)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT
        u.id,
        GREATEST(
            u.last_sign_in_at,
            MAX(GREATEST(s.updated_at, s.refreshed_at AT TIME ZONE 'UTC'))
        )
    FROM auth.users u
    LEFT JOIN auth.sessions s ON s.user_id = u.id
    WHERE u.deleted_at IS NULL
    GROUP BY u.id, u.last_sign_in_at;
$$;

COMMENT ON FUNCTION public.admin_user_last_seen() IS
'Latest of last_sign_in_at and most recent session refresh, per user. Internal to the admin_* RPCs.';

REVOKE EXECUTE ON FUNCTION public.admin_user_last_seen() FROM PUBLIC, anon, authenticated;

-- =============================================================================
-- admin_dashboard_metrics(from, to, tz)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_dashboard_metrics(
    p_from TIMESTAMPTZ,
    p_to TIMESTAMPTZ DEFAULT NOW(),
    p_tz TEXT DEFAULT 'UTC'
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_users JSONB;
    v_posts JSONB;
    v_enquiries JSONB;
    v_breakdowns JSONB;
    v_daily JSONB;
BEGIN
    PERFORM public.assert_admin();

    IF p_from IS NULL OR p_to IS NULL OR p_from >= p_to THEN
        RAISE EXCEPTION 'Invalid date range' USING ERRCODE = '22023';
    END IF;

    IF p_to - p_from > INTERVAL '366 days' THEN
        RAISE EXCEPTION 'Date range cannot exceed one year' USING ERRCODE = '22023';
    END IF;

    -- -------------------------------------------------------------------------
    -- Users
    -- -------------------------------------------------------------------------
    WITH seen AS (
        SELECT * FROM public.admin_user_last_seen()
    )
    SELECT jsonb_build_object(
        'total', (SELECT COUNT(*) FROM profiles),
        'new', (SELECT COUNT(*) FROM profiles WHERE created_at >= p_from AND created_at < p_to),
        'onboarded', (SELECT COUNT(*) FROM profiles WHERE onboarded_at IS NOT NULL),
        'suspended', (SELECT COUNT(*) FROM profiles WHERE status = 'SUSPENDED'),
        'unconfirmed', (
            SELECT COUNT(*) FROM auth.users
            WHERE email_confirmed_at IS NULL AND deleted_at IS NULL
        ),
        'signed_in', (
            SELECT COUNT(*) FROM auth.users
            WHERE last_sign_in_at >= p_from AND last_sign_in_at < p_to AND deleted_at IS NULL
        ),
        'active_1d', (SELECT COUNT(*) FROM seen WHERE last_seen_at >= NOW() - INTERVAL '1 day'),
        'active_7d', (SELECT COUNT(*) FROM seen WHERE last_seen_at >= NOW() - INTERVAL '7 days'),
        'active_30d', (SELECT COUNT(*) FROM seen WHERE last_seen_at >= NOW() - INTERVAL '30 days'),
        'dormant_30d', (
            SELECT COUNT(*) FROM seen
            WHERE last_seen_at IS NULL OR last_seen_at < NOW() - INTERVAL '30 days'
        )
    )
    INTO v_users;

    -- -------------------------------------------------------------------------
    -- Posts: marketplace listings, capabilities, requirements
    -- -------------------------------------------------------------------------
    WITH posters AS (
        SELECT profile_id FROM marketplace_listings
        UNION SELECT profile_id FROM service_requirements
        UNION SELECT profile_id FROM jobwork_requirements
        UNION SELECT profile_id FROM job_posts
        UNION SELECT profile_id FROM packers_movers_requirements
        UNION SELECT profile_id FROM business_service_requirements
        UNION SELECT profile_id FROM funding_requirements
    )
    SELECT jsonb_build_object(
        'marketplace', COALESCE((
            SELECT jsonb_agg(row_to_json(m) ORDER BY m.section, m.intent)
            FROM (
                SELECT
                    section,
                    intent,
                    COUNT(*) AS total,
                    COUNT(*) FILTER (WHERE status = 'ACTIVE') AS active,
                    COUNT(*) FILTER (WHERE created_at >= p_from AND created_at < p_to) AS new
                FROM marketplace_listings
                GROUP BY section, intent
            ) m
        ), '[]'::jsonb),
        'boosted', (
            SELECT COUNT(*) FROM marketplace_listings
            WHERE is_advertised AND status = 'ACTIVE'
        ),
        'capabilities', jsonb_build_object(
            'services', (SELECT COUNT(*) FROM service_capabilities WHERE is_active),
            'jobwork', (SELECT COUNT(*) FROM jobwork_capabilities WHERE is_active),
            'jobs', (SELECT COUNT(*) FROM job_seeker_profiles WHERE is_active),
            'packersmovers', (SELECT COUNT(*) FROM packers_movers_capabilities WHERE is_active),
            'businessservices', (SELECT COUNT(*) FROM business_service_capabilities WHERE is_active),
            'investors', (SELECT COUNT(*) FROM investor_capabilities WHERE is_active)
        ),
        'requirements', jsonb_build_object(
            'services', jsonb_build_object(
                'active', (SELECT COUNT(*) FROM service_requirements WHERE status = 'ACTIVE'),
                'new', (SELECT COUNT(*) FROM service_requirements WHERE created_at >= p_from AND created_at < p_to)
            ),
            'jobwork', jsonb_build_object(
                'active', (SELECT COUNT(*) FROM jobwork_requirements WHERE status = 'ACTIVE'),
                'new', (SELECT COUNT(*) FROM jobwork_requirements WHERE created_at >= p_from AND created_at < p_to)
            ),
            'jobs', jsonb_build_object(
                'active', (SELECT COUNT(*) FROM job_posts WHERE status = 'ACTIVE'),
                'new', (SELECT COUNT(*) FROM job_posts WHERE created_at >= p_from AND created_at < p_to)
            ),
            'packersmovers', jsonb_build_object(
                'active', (SELECT COUNT(*) FROM packers_movers_requirements WHERE status = 'ACTIVE'),
                'new', (SELECT COUNT(*) FROM packers_movers_requirements WHERE created_at >= p_from AND created_at < p_to)
            ),
            'businessservices', jsonb_build_object(
                'active', (SELECT COUNT(*) FROM business_service_requirements WHERE status = 'ACTIVE'),
                'new', (SELECT COUNT(*) FROM business_service_requirements WHERE created_at >= p_from AND created_at < p_to)
            ),
            'investors', jsonb_build_object(
                'active', (SELECT COUNT(*) FROM funding_requirements WHERE status = 'ACTIVE'),
                'new', (SELECT COUNT(*) FROM funding_requirements WHERE created_at >= p_from AND created_at < p_to)
            )
        ),
        'users_who_posted', (SELECT COUNT(*) FROM posters)
    )
    INTO v_posts;

    -- -------------------------------------------------------------------------
    -- Enquiries (range-scoped)
    -- -------------------------------------------------------------------------
    WITH e AS (
        SELECT
            is_read,
            CASE
                WHEN marketplace_listing_id IS NOT NULL THEN 'marketplace'
                WHEN service_requirement_id IS NOT NULL
                  OR service_capability_profile_id IS NOT NULL THEN 'services'
                WHEN jobwork_requirement_id IS NOT NULL
                  OR jobwork_capability_profile_id IS NOT NULL THEN 'jobwork'
                WHEN job_post_id IS NOT NULL
                  OR job_seeker_profile_id IS NOT NULL THEN 'jobs'
                WHEN packers_movers_requirement_id IS NOT NULL
                  OR packers_movers_capability_profile_id IS NOT NULL THEN 'packersmovers'
                WHEN business_service_requirement_id IS NOT NULL
                  OR business_service_capability_profile_id IS NOT NULL THEN 'businessservices'
                ELSE 'investors'
            END AS domain
        FROM enquiries
        WHERE created_at >= p_from AND created_at < p_to
    )
    SELECT jsonb_build_object(
        'total', (SELECT COUNT(*) FROM e),
        'read', (SELECT COUNT(*) FROM e WHERE is_read),
        'by_domain', COALESCE((
            SELECT jsonb_object_agg(domain, n)
            FROM (SELECT domain, COUNT(*) AS n FROM e GROUP BY domain) d
        ), '{}'::jsonb),
        'stale_listings', (
            SELECT COUNT(*)
            FROM marketplace_listings l
            WHERE l.status = 'ACTIVE'
              AND l.created_at < NOW() - INTERVAL '30 days'
              AND NOT EXISTS (
                  SELECT 1 FROM enquiries q WHERE q.marketplace_listing_id = l.id
              )
        ),
        'top_listings', COALESCE((
            SELECT jsonb_agg(row_to_json(t) ORDER BY t.enquiries DESC, t.title)
            FROM (
                SELECT l.id, l.title, p.company_name, COUNT(*) AS enquiries
                FROM enquiries q
                JOIN marketplace_listings l ON l.id = q.marketplace_listing_id
                JOIN profiles p ON p.id = l.profile_id
                WHERE q.created_at >= p_from AND q.created_at < p_to
                GROUP BY l.id, l.title, p.company_name
                ORDER BY COUNT(*) DESC, l.title
                LIMIT 5
            ) t
        ), '[]'::jsonb)
    )
    INTO v_enquiries;

    -- -------------------------------------------------------------------------
    -- Breakdowns
    -- -------------------------------------------------------------------------
    SELECT jsonb_build_object(
        'categories', COALESCE((
            SELECT jsonb_agg(row_to_json(c) ORDER BY c.count DESC, c.label)
            FROM (
                SELECT mc.name AS label, COUNT(*) AS count
                FROM marketplace_listings l
                JOIN machine_categories mc ON mc.id = l.machine_category_id
                WHERE l.status = 'ACTIVE'
                GROUP BY mc.name
                ORDER BY COUNT(*) DESC, mc.name
                LIMIT 8
            ) c
        ), '[]'::jsonb),
        'cities', COALESCE((
            SELECT jsonb_agg(row_to_json(c) ORDER BY c.count DESC, c.label)
            FROM (
                SELECT INITCAP(TRIM(city)) AS label, COUNT(*) AS count
                FROM profiles
                WHERE city IS NOT NULL AND TRIM(city) <> ''
                GROUP BY INITCAP(TRIM(city))
                ORDER BY COUNT(*) DESC, INITCAP(TRIM(city))
                LIMIT 8
            ) c
        ), '[]'::jsonb),
        'interests', COALESCE((
            SELECT jsonb_agg(row_to_json(i) ORDER BY i.count DESC, i.label)
            FROM (
                SELECT interest::TEXT AS label, COUNT(*) AS count
                FROM profiles, UNNEST(interests) AS interest
                GROUP BY interest
            ) i
        ), '[]'::jsonb)
    )
    INTO v_breakdowns;

    -- -------------------------------------------------------------------------
    -- Daily series, bucketed in the viewer's time zone
    -- -------------------------------------------------------------------------
    WITH days AS (
        SELECT generate_series(
            (p_from AT TIME ZONE p_tz)::DATE,
            ((p_to - INTERVAL '1 microsecond') AT TIME ZONE p_tz)::DATE,
            INTERVAL '1 day'
        )::DATE AS day
    ),
    signups AS (
        SELECT (created_at AT TIME ZONE p_tz)::DATE AS day, COUNT(*) AS n
        FROM profiles
        WHERE created_at >= p_from AND created_at < p_to
        GROUP BY 1
    ),
    posts AS (
        SELECT (created_at AT TIME ZONE p_tz)::DATE AS day, COUNT(*) AS n
        FROM (
            SELECT created_at FROM marketplace_listings WHERE created_at >= p_from AND created_at < p_to
            UNION ALL SELECT created_at FROM service_requirements WHERE created_at >= p_from AND created_at < p_to
            UNION ALL SELECT created_at FROM jobwork_requirements WHERE created_at >= p_from AND created_at < p_to
            UNION ALL SELECT created_at FROM job_posts WHERE created_at >= p_from AND created_at < p_to
            UNION ALL SELECT created_at FROM packers_movers_requirements WHERE created_at >= p_from AND created_at < p_to
            UNION ALL SELECT created_at FROM business_service_requirements WHERE created_at >= p_from AND created_at < p_to
            UNION ALL SELECT created_at FROM funding_requirements WHERE created_at >= p_from AND created_at < p_to
        ) all_posts
        GROUP BY 1
    ),
    enq AS (
        SELECT (created_at AT TIME ZONE p_tz)::DATE AS day, COUNT(*) AS n
        FROM enquiries
        WHERE created_at >= p_from AND created_at < p_to
        GROUP BY 1
    )
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'day', d.day,
        'signups', COALESCE(s.n, 0),
        'posts', COALESCE(p.n, 0),
        'enquiries', COALESCE(e.n, 0)
    ) ORDER BY d.day), '[]'::jsonb)
    INTO v_daily
    FROM days d
    LEFT JOIN signups s ON s.day = d.day
    LEFT JOIN posts p ON p.day = d.day
    LEFT JOIN enq e ON e.day = d.day;

    RETURN jsonb_build_object(
        'generated_at', NOW(),
        'users', v_users,
        'posts', v_posts,
        'enquiries', v_enquiries,
        'breakdowns', v_breakdowns,
        'daily', v_daily
    );
END;
$$;

COMMENT ON FUNCTION public.admin_dashboard_metrics(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) IS
'Admin-only aggregate metrics (users, posts, enquiries, breakdowns, daily series) for the /admin Metrics tab.';

REVOKE EXECUTE ON FUNCTION public.admin_dashboard_metrics(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_dashboard_metrics(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO authenticated;

-- =============================================================================
-- admin_search_users(query, status, limit, offset)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_search_users(
    p_query TEXT DEFAULT '',
    p_status profile_status DEFAULT NULL,
    p_limit INTEGER DEFAULT 50,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    email TEXT,
    full_name TEXT,
    company_name TEXT,
    city TEXT,
    state TEXT,
    status profile_status,
    is_admin BOOLEAN,
    created_at TIMESTAMPTZ,
    email_confirmed_at TIMESTAMPTZ,
    last_seen_at TIMESTAMPTZ,
    total_count BIGINT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_pattern TEXT;
BEGIN
    PERFORM public.assert_admin();

    -- Escape LIKE wildcards so the query is matched literally.
    v_pattern := '%' || REPLACE(REPLACE(REPLACE(
        COALESCE(TRIM(p_query), ''), '\', '\\'), '%', '\%'), '_', '\_') || '%';

    RETURN QUERY
    SELECT
        p.id,
        u.email::TEXT,
        (u.raw_user_meta_data ->> 'full_name')::TEXT,
        p.company_name,
        p.city,
        p.state,
        p.status,
        p.is_admin,
        p.created_at,
        u.email_confirmed_at,
        seen.last_seen_at,
        COUNT(*) OVER ()
    FROM profiles p
    JOIN auth.users u ON u.id = p.id
    LEFT JOIN public.admin_user_last_seen() seen ON seen.user_id = p.id
    WHERE (p_status IS NULL OR p.status = p_status)
      AND (
          v_pattern = '%%'
          OR u.email ILIKE v_pattern
          OR p.company_name ILIKE v_pattern
          OR (u.raw_user_meta_data ->> 'full_name') ILIKE v_pattern
          OR p.city ILIKE v_pattern
          OR u.phone ILIKE v_pattern
      )
    ORDER BY p.created_at DESC
    LIMIT LEAST(GREATEST(COALESCE(p_limit, 50), 1), 200)
    OFFSET GREATEST(COALESCE(p_offset, 0), 0);
END;
$$;

COMMENT ON FUNCTION public.admin_search_users(TEXT, profile_status, INTEGER, INTEGER) IS
'Admin-only user lookup by email, name, company, city or phone, newest first.';

REVOKE EXECUTE ON FUNCTION public.admin_search_users(TEXT, profile_status, INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_search_users(TEXT, profile_status, INTEGER, INTEGER) TO authenticated;

-- =============================================================================
-- admin_user_detail(user_id)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_user_detail(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_result JSONB;
BEGIN
    PERFORM public.assert_admin();

    SELECT jsonb_build_object(
        'id', p.id,
        'email', u.email,
        'phone', u.phone,
        'full_name', u.raw_user_meta_data ->> 'full_name',
        'company_name', p.company_name,
        'city', p.city,
        'state', p.state,
        'about', p.about,
        'website', p.website,
        'status', p.status,
        'is_admin', p.is_admin,
        'interests', to_jsonb(p.interests),
        'created_at', p.created_at,
        'onboarded_at', p.onboarded_at,
        'email_confirmed_at', u.email_confirmed_at,
        'last_sign_in_at', u.last_sign_in_at,
        'last_seen_at', (SELECT s.last_seen_at FROM public.admin_user_last_seen() s WHERE s.user_id = p.id),
        'capabilities', jsonb_build_object(
            'services', (SELECT is_active FROM service_capabilities WHERE profile_id = p.id),
            'jobwork', (SELECT is_active FROM jobwork_capabilities WHERE profile_id = p.id),
            'jobs', (SELECT is_active FROM job_seeker_profiles WHERE profile_id = p.id),
            'packersmovers', (SELECT is_active FROM packers_movers_capabilities WHERE profile_id = p.id),
            'businessservices', (SELECT is_active FROM business_service_capabilities WHERE profile_id = p.id),
            'investors', (SELECT is_active FROM investor_capabilities WHERE profile_id = p.id)
        ),
        'counts', jsonb_build_object(
            'listings', (SELECT COUNT(*) FROM marketplace_listings WHERE profile_id = p.id),
            'listings_active', (SELECT COUNT(*) FROM marketplace_listings WHERE profile_id = p.id AND status = 'ACTIVE'),
            'requirements', (
                (SELECT COUNT(*) FROM service_requirements WHERE profile_id = p.id)
              + (SELECT COUNT(*) FROM jobwork_requirements WHERE profile_id = p.id)
              + (SELECT COUNT(*) FROM job_posts WHERE profile_id = p.id)
              + (SELECT COUNT(*) FROM packers_movers_requirements WHERE profile_id = p.id)
              + (SELECT COUNT(*) FROM business_service_requirements WHERE profile_id = p.id)
              + (SELECT COUNT(*) FROM funding_requirements WHERE profile_id = p.id)
            ),
            'enquiries_sent', (SELECT COUNT(*) FROM enquiries WHERE from_profile_id = p.id),
            'enquiries_received', (SELECT COUNT(*) FROM enquiries WHERE to_profile_id = p.id),
            'enquiries_unread', (SELECT COUNT(*) FROM enquiries WHERE to_profile_id = p.id AND NOT is_read)
        ),
        'recent_listings', COALESCE((
            SELECT jsonb_agg(row_to_json(l) ORDER BY l.created_at DESC)
            FROM (
                SELECT id, title, section, intent, status, is_advertised, created_at
                FROM marketplace_listings
                WHERE profile_id = p.id
                ORDER BY created_at DESC
                LIMIT 10
            ) l
        ), '[]'::jsonb)
    )
    INTO v_result
    FROM profiles p
    JOIN auth.users u ON u.id = p.id
    WHERE p.id = p_user_id;

    RETURN v_result;
END;
$$;

COMMENT ON FUNCTION public.admin_user_detail(UUID) IS
'Admin-only single-user view: account info, capabilities, activity counts and recent listings.';

REVOKE EXECUTE ON FUNCTION public.admin_user_detail(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_user_detail(UUID) TO authenticated;

-- =============================================================================
-- admin_needs_attention(limit)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_needs_attention(p_limit INTEGER DEFAULT 20)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_limit INTEGER := LEAST(GREATEST(COALESCE(p_limit, 20), 1), 100);
    v_result JSONB;
BEGIN
    PERFORM public.assert_admin();

    WITH
    no_images AS (
        SELECT l.id, l.title, l.section, l.status, l.city, l.state, l.created_at, p.company_name
        FROM marketplace_listings l
        JOIN profiles p ON p.id = l.profile_id
        WHERE l.status = 'ACTIVE'
          AND l.intent = 'SELL'
          AND NOT EXISTS (SELECT 1 FROM listing_images i WHERE i.listing_id = l.id)
    ),
    thin AS (
        SELECT l.id, l.title, l.section, l.status, l.city, l.state, l.created_at, p.company_name
        FROM marketplace_listings l
        JOIN profiles p ON p.id = l.profile_id
        WHERE l.status = 'ACTIVE'
          AND LENGTH(TRIM(COALESCE(l.description, ''))) < 40
    ),
    fresh AS (
        SELECT l.id, l.title, l.section, l.status, l.city, l.state, l.created_at, p.company_name
        FROM marketplace_listings l
        JOIN profiles p ON p.id = l.profile_id
        WHERE l.created_at >= NOW() - INTERVAL '1 day'
    ),
    not_started AS (
        SELECT p.id, u.email::TEXT AS email, p.company_name, p.status, p.created_at,
               u.email_confirmed_at
        FROM profiles p
        JOIN auth.users u ON u.id = p.id
        WHERE p.onboarded_at IS NULL
          AND p.created_at < NOW() - INTERVAL '1 day'
    )
    SELECT jsonb_build_object(
        'listings_without_images', jsonb_build_object(
            'count', (SELECT COUNT(*) FROM no_images),
            'items', COALESCE((SELECT jsonb_agg(row_to_json(x) ORDER BY x.created_at DESC)
                               FROM (SELECT * FROM no_images ORDER BY created_at DESC LIMIT v_limit) x), '[]'::jsonb)
        ),
        'thin_descriptions', jsonb_build_object(
            'count', (SELECT COUNT(*) FROM thin),
            'items', COALESCE((SELECT jsonb_agg(row_to_json(x) ORDER BY x.created_at DESC)
                               FROM (SELECT * FROM thin ORDER BY created_at DESC LIMIT v_limit) x), '[]'::jsonb)
        ),
        'new_listings', jsonb_build_object(
            'count', (SELECT COUNT(*) FROM fresh),
            'items', COALESCE((SELECT jsonb_agg(row_to_json(x) ORDER BY x.created_at DESC)
                               FROM (SELECT * FROM fresh ORDER BY created_at DESC LIMIT v_limit) x), '[]'::jsonb)
        ),
        'users_not_started', jsonb_build_object(
            'count', (SELECT COUNT(*) FROM not_started),
            'items', COALESCE((SELECT jsonb_agg(row_to_json(x) ORDER BY x.created_at DESC)
                               FROM (SELECT * FROM not_started ORDER BY created_at DESC LIMIT v_limit) x), '[]'::jsonb)
        )
    )
    INTO v_result;

    RETURN v_result;
END;
$$;

COMMENT ON FUNCTION public.admin_needs_attention(INTEGER) IS
'Admin-only review queues: SELL listings without photos, listings with thin descriptions, listings from the last 24h, and users who signed up over a day ago but never got started.';

REVOKE EXECUTE ON FUNCTION public.admin_needs_attention(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_needs_attention(INTEGER) TO authenticated;

COMMIT;
