-- =============================================================================
-- Migration: 038_resumes_storage.sql
-- Description:
--   Adds a `resumes` Storage bucket for job seeker resume PDFs, so
--   job_seeker_profiles.resume_url can point at a file hosted by this project
--   instead of only an external link. Mirrors the `listing-images` bucket set
--   up in 017/018:
--
--   - Public bucket: resume_url is rendered as a plain link on
--     JobSeekerDetail, so objects are served via unsigned public URLs. Paths
--     are {profile_id}/{filename}, and the profile id is a UUID, so the URLs
--     can't be guessed. The job_seeker_profiles row data stays behind the
--     authenticated-read RLS from 020_require_auth_for_public_reads.sql.
--   - Owner-only reads (listing) and writes, checked from the path prefix
--     (storage.foldername(name))[1] = auth.uid()::text — the same convention
--     as listing-images, since storage.objects can't join to
--     job_seeker_profiles.
--   - PDF only, 5 MB cap.
--
--   No frontend upload flow is wired to this bucket yet. JobSeekerProfileForm
--   still takes a resume link. The bucket is first used by the local demo seed
--   (supabase/seed/demo/).
--   Idempotent (ON CONFLICT / DROP POLICY IF EXISTS), like 018.
-- =============================================================================

BEGIN;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'resumes',
    'resumes',
    TRUE,
    5242880, -- 5 MB
    ARRAY['application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- Storage objects RLS
-- ---------------------------------------------------------------------------

-- Deliberately NOT "anyone can view" like listing-images: on a public bucket
-- the public URL serves the file without any SELECT policy, while a broad
-- SELECT policy would also let any client *list* the bucket and enumerate
-- every seeker's resume. Owners can still list/replace their own files.
DROP POLICY IF EXISTS "Owners can view own resumes in storage" ON storage.objects;
CREATE POLICY "Owners can view own resumes in storage"
ON storage.objects
FOR SELECT
USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Owners can upload resumes" ON storage.objects;
CREATE POLICY "Owners can upload resumes"
ON storage.objects
FOR INSERT
WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Owners can update own resumes in storage" ON storage.objects;
CREATE POLICY "Owners can update own resumes in storage"
ON storage.objects
FOR UPDATE
USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Owners can delete own resumes from storage" ON storage.objects;
CREATE POLICY "Owners can delete own resumes from storage"
ON storage.objects
FOR DELETE
USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

COMMIT;
