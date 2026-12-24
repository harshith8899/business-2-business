-- =============================================================================
-- Migration: 20261224023206_rate_limit_user_writes.sql
-- Description:
--   Caps how fast one signed-in user can create enquiries and posts, so a
--   single account (or a script using its token) can't spam every seller or
--   flood the browse screens. Nothing changes for normal use.
--
--   Limits (per user, per table, over a rolling window):
--     enquiries                        20 per hour   (owner: from_profile_id)
--     marketplace_listings             10 per day    (sell + requirement)
--     service_requirements             10 per day
--     jobwork_requirements             10 per day
--     job_posts                        10 per day
--     packers_movers_requirements      10 per day
--     business_service_requirements    10 per day
--     funding_requirements             10 per day
--
--   How:
--   - One BEFORE INSERT trigger function, enforce_user_write_rate_limit(),
--     attached to each table with (owner column, max rows, window) as
--     trigger arguments.
--   - It counts the caller's existing rows in the window. Deleted rows don't
--     count; that's acceptable for a spam cap.
--   - It sets NEW.created_at := now(), so a client can't backdate a row to
--     slip outside the window. The app never sets created_at itself.
--   - pg_advisory_xact_lock per (table, user) serialises one user's parallel
--     inserts, so concurrent requests can't all pass the count at once.
--   - Over the limit it raises SQLSTATE 'PT429'. PostgREST turns PT<status>
--     codes into that HTTP status, so the client gets a real 429 with a
--     readable message (shown by the forms; see src/lib/writeError.js).
--   - Exempt: callers without a user JWT (auth.uid() IS NULL: migrations,
--     seeds, SQL editor, service-role scripts and test fixtures) and admins
--     (is_admin(), from 021_admin_role.sql).
--   - SECURITY DEFINER with a pinned search_path (same convention as
--     is_admin()), so the count sees all of the caller's rows regardless of
--     the SELECT policies. It only ever counts rows owned by auth.uid().
--
--   Existing owner indexes (e.g. idx_enquiries_from_profile) keep the count
--   cheap: it scans one user's rows.
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.enforce_user_write_rate_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_uid        UUID := (SELECT auth.uid());
    v_owner_col  TEXT := TG_ARGV[0];
    v_max        INTEGER := TG_ARGV[1]::INTEGER;
    v_window     INTERVAL := TG_ARGV[2]::INTERVAL;
    v_count      INTEGER;
BEGIN
    -- Server-side writes and admins are not limited.
    IF v_uid IS NULL OR public.is_admin() THEN
        RETURN NEW;
    END IF;

    NEW.created_at := now();

    PERFORM pg_advisory_xact_lock(hashtextextended(TG_TABLE_NAME || ':' || v_uid::TEXT, 0));

    EXECUTE format(
        'SELECT count(*) FROM %I.%I WHERE %I = $1 AND created_at > now() - $2',
        TG_TABLE_SCHEMA, TG_TABLE_NAME, v_owner_col
    )
    INTO v_count
    USING v_uid, v_window;

    IF v_count >= v_max THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT429',
            MESSAGE = CASE TG_TABLE_NAME
                WHEN 'enquiries' THEN
                    'You''ve sent a lot of enquiries in the last hour. Please wait a while and try again.'
                ELSE
                    'You''ve posted a lot today. Please try again tomorrow, or contact support if you need to post more.'
            END,
            DETAIL = format('rate_limit: %s, max %s per %s', TG_TABLE_NAME, v_max, v_window);
    END IF;

    RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.enforce_user_write_rate_limit() IS
'BEFORE INSERT trigger: caps rows one signed-in user can create per window. Args: owner column, max rows, window interval. Raises PT429 (HTTP 429 via PostgREST). Exempts auth.uid() IS NULL and admins.';

-- Trigger functions are only called by their triggers; nobody needs EXECUTE.
REVOKE EXECUTE ON FUNCTION public.enforce_user_write_rate_limit() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_rate_limit_enquiries ON enquiries;
CREATE TRIGGER trg_rate_limit_enquiries
BEFORE INSERT ON enquiries
FOR EACH ROW EXECUTE FUNCTION public.enforce_user_write_rate_limit('from_profile_id', '20', '1 hour');

DROP TRIGGER IF EXISTS trg_rate_limit_marketplace_listings ON marketplace_listings;
CREATE TRIGGER trg_rate_limit_marketplace_listings
BEFORE INSERT ON marketplace_listings
FOR EACH ROW EXECUTE FUNCTION public.enforce_user_write_rate_limit('profile_id', '10', '1 day');

DROP TRIGGER IF EXISTS trg_rate_limit_service_requirements ON service_requirements;
CREATE TRIGGER trg_rate_limit_service_requirements
BEFORE INSERT ON service_requirements
FOR EACH ROW EXECUTE FUNCTION public.enforce_user_write_rate_limit('profile_id', '10', '1 day');

DROP TRIGGER IF EXISTS trg_rate_limit_jobwork_requirements ON jobwork_requirements;
CREATE TRIGGER trg_rate_limit_jobwork_requirements
BEFORE INSERT ON jobwork_requirements
FOR EACH ROW EXECUTE FUNCTION public.enforce_user_write_rate_limit('profile_id', '10', '1 day');

DROP TRIGGER IF EXISTS trg_rate_limit_job_posts ON job_posts;
CREATE TRIGGER trg_rate_limit_job_posts
BEFORE INSERT ON job_posts
FOR EACH ROW EXECUTE FUNCTION public.enforce_user_write_rate_limit('profile_id', '10', '1 day');

DROP TRIGGER IF EXISTS trg_rate_limit_packers_movers_requirements ON packers_movers_requirements;
CREATE TRIGGER trg_rate_limit_packers_movers_requirements
BEFORE INSERT ON packers_movers_requirements
FOR EACH ROW EXECUTE FUNCTION public.enforce_user_write_rate_limit('profile_id', '10', '1 day');

DROP TRIGGER IF EXISTS trg_rate_limit_business_service_requirements ON business_service_requirements;
CREATE TRIGGER trg_rate_limit_business_service_requirements
BEFORE INSERT ON business_service_requirements
FOR EACH ROW EXECUTE FUNCTION public.enforce_user_write_rate_limit('profile_id', '10', '1 day');

DROP TRIGGER IF EXISTS trg_rate_limit_funding_requirements ON funding_requirements;
CREATE TRIGGER trg_rate_limit_funding_requirements
BEFORE INSERT ON funding_requirements
FOR EACH ROW EXECUTE FUNCTION public.enforce_user_write_rate_limit('profile_id', '10', '1 day');

COMMIT;
