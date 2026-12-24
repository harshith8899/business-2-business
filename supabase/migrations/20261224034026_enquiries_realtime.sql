-- =============================================================================
-- Migration: 20261224034026_enquiries_realtime.sql
-- Description:
--   Publishes enquiries to Supabase Realtime, so the app can show a live
--   unread badge on the Enquiries tab and a "New enquiry" toast
--   (src/context/EnquiryNotificationsContext.jsx).
--
--   Realtime applies the table's RLS to every change it delivers: a user only
--   receives enquiries they sent or received ("Users can view own
--   enquiries", 008_enquiries.sql). The client also filters on
--   to_profile_id. No policy changes.
--
--   Idempotent: only adds the table if it isn't published yet. Works with the
--   app version already running, which simply doesn't subscribe.
-- =============================================================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'enquiries'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.enquiries;
    END IF;
END;
$$;
