# Demo seed data

Realistic demo content for every domain — Machinery, Tools & Accessories, Scrap,
Property, Repair & Services, Job Work, Jobs (posts + seekers with PDF resumes),
Packers & Movers, Business Services, Investors/Funding — plus enquiries between
the accounts. Everything is set in Bangalore.

**This is not a migration.** It lives outside `supabase/migrations/`, so
`supabase db push` never applies it. Nothing here has been pushed to any
database. You review it, then push it by hand (steps below).

## What's here

| Path | What |
|---|---|
| `data/*.mjs` | **The source of truth** — users, listings, providers, requirements, jobs, seekers, business/investor data, enquiries. Edit these. |
| `out/REVIEW.md` | Readable list of every account/post/enquiry that will be created. **Start here.** |
| `out/demo_seed.sql` | Generated SQL (one transaction, idempotent). |
| `out/demo_cleanup.sql` | Generated SQL that removes all demo data again. |
| `out/manifest.json` | Generated list of storage files (photos → `listing-images`, resumes → `resumes`). |
| `assets/photos/` | Listing photos (Wikimedia Commons, free licences — see `CREDITS.md` there). **Not in git** (ignored); they're already in staging/prod storage. To get them locally: `python -I supabase/seed/demo/tools/fetch_photos.py download supabase/seed/demo/tools/photo-picks.json supabase/seed/demo/assets/photos`. |
| `assets/resumes/` | One PDF resume per job seeker. |
| `build.mjs` | Validates `data/` against the schema rules and regenerates `out/`. |
| `make-resumes.mjs` | Regenerates the resume PDFs from `data/jobs.mjs`. |
| `upload-assets.mjs` | Uploads/removes the storage files (needs the service-role key — run it yourself). |
| `tools/fetch_photos.py` | How the photos were found and downloaded (`tools/photo-picks.json` records the picks). |

## Accounts

40 accounts, all `demo+<key>@example.com`, **no password** (nobody can log in
as them). Business names and people are fictional. Listing/post content is
written to read like genuine Bangalore SME posts, with real industrial areas and
real machine makes.

To log in as one for a demo, set a password yourself in the SQL editor:

```sql
UPDATE auth.users SET encrypted_password = crypt('<choose-a-password>', gen_salt('bf'))
WHERE email = 'demo+shree-ganesh-precision@example.com';
```

Good demo logins: `shree-ganesh-precision` (buyer + employer, lots of incoming
enquiries), `kaveri-auto-components`, `ecoleaf-biopack` (startup seeking funding),
`ravi-kumar-h` (job seeker).

## Editing

```bash
# after changing data/*.mjs
node supabase/seed/demo/make-resumes.mjs   # only if seekers/resumes changed
node supabase/seed/demo/build.mjs          # validates + regenerates out/
```

`build.mjs` fails with a list of problems if anything breaks a DB constraint or a
frontend validation list (job categories, property types, scrap materials,
business service types, investment sectors, packers & movers rules, the
enquiries "exactly one reference" rule, enquiry dated before its target, …).

Ids are deterministic (hashed from each item's key), so the SQL is idempotent and
storage paths line up with rows. Timestamps are relative to `NOW()` at push time
(spread over the last ~3 months) so the data always looks recent.

## Pushing to production (when you decide to)

1. **Apply migration `038_resumes_storage.sql`** (creates the `resumes` bucket):
   `supabase db push` — or paste the file into the SQL editor.
2. **Run `out/demo_seed.sql`** in the Supabase SQL editor (or
   `psql "$DATABASE_URL" -f supabase/seed/demo/out/demo_seed.sql`). It runs as one
   transaction: either everything is inserted or nothing is.
3. **Upload the files** from a shell where you've set the service-role key
   (never commit it, never put it in a `VITE_` variable):
   ```powershell
   $env:SUPABASE_SERVICE_ROLE_KEY = '<service role key>'
   node supabase/seed/demo/upload-assets.mjs --dry-run   # check
   node supabase/seed/demo/upload-assets.mjs
   Remove-Item Env:SUPABASE_SERVICE_ROLE_KEY
   ```
4. Open the app — Explore/Marketplace, Services, Job Work, Jobs, Packers & Movers,
   Business Services and Investors should all be populated, and a few listings
   (★ in REVIEW.md) appear under Sponsored.

### Removing it again

```powershell
node supabase/seed/demo/upload-assets.mjs --remove   # storage files (needs the key)
```
then run `out/demo_cleanup.sql`. It deletes only the 40 demo accounts (by exact
id *and* `demo+%@example.com`), and every demo row cascades away with them.

## Verified locally

All migrations (001–038), the existing 016/027/034–036 seeds and
`demo_seed.sql` were applied to an in-memory Postgres (PGlite, with stubbed
`auth`/`storage` schemas). All of it applied cleanly. A second run of the seed
inserted 0 rows, and the cleanup returned every table to its pre-seed counts.
That run didn't cover Supabase-specific behaviour such as real Storage or GoTrue
logins.
