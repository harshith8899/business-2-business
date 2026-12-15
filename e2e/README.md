# End-to-end tests (Playwright)

Covers the critical flows from issue #17: login/register, post a listing, post a requirement,
send an enquiry, browse/filter.

These tests (and the RLS suite) run against the **staging** Supabase project
(`tnyleodpvqjzxddbczya`), never production. CI gets the staging URL/keys from the `staging`
GitHub environment (see CI below). Locally they use whatever `VITE_SUPABASE_URL` /
`VITE_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` are in your shell, falling back to the
app's `.env` (production) for the dev server — so **export the staging values before running
locally**. There is no local/dockerized Supabase stack in this repo. Test-created data (listings, requirements,
enquiries) is prefixed with `e2e-test-` (see `e2e/helpers/testData.js`) and deleted again in
each spec's `afterEach` via `e2e/helpers/cleanup.js`, which needs `SUPABASE_SERVICE_ROLE_KEY`
(see `.env.e2e.example`) — the same key the RLS suite uses, never bundled into the client.
Without that key set, cleanup silently no-ops (consistent with this suite's skip-not-fail
pattern for missing credentials) and rows accumulate — identifiable by the `e2e-test-` prefix
if a manual sweep from the Supabase dashboard is ever needed.

## One-time setup: test accounts

Auth-dependent tests (post listing, post requirement, enquiry, browse/filter) need one or two
**pre-confirmed** user accounts, since this repo has no way to bypass Supabase's email
confirmation setting from the test run itself:

1. In the Supabase dashboard for the staging project, create two users (Authentication → Users →
   Add user), or sign up via the app's `/register` page and manually confirm them.
2. Copy `.env.e2e.example` to `.env.e2e` and fill in both accounts' credentials.
3. Load `.env.e2e` into your shell before running the suite.

Tests that need auth are automatically **skipped** (not failed) when these env vars aren't set,
so `npm run test:e2e` still runs the auth-independent tests without any setup.

## Running

```
npm run test:e2e       # headless
npm run test:e2e:ui    # interactive UI mode
```

The Playwright config starts `npm run dev` automatically if nothing is already listening on
`http://localhost:3000/`.

## CI

This suite and the RLS suite run on every pull request as two sequential steps of the
`live-db` job in `.github/workflows/ci.yml`, against the **staging** Supabase project. The job
runs in the `staging` GitHub environment, and environment secrets override repo secrets with
the same name, so these names resolve to staging values there:

| Secret | Where | Value |
|---|---|---|
| `VITE_SUPABASE_URL` | `staging` environment | `https://tnyleodpvqjzxddbczya.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `staging` environment | staging anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | `staging` environment | staging service-role key (cleanup + RLS fixtures) |
| `E2E_USER1_*` / `E2E_USER2_*` | repo | the two pre-confirmed `e2e-test-user*@example.com` accounts (they exist in staging) |

The job's first step fails if `VITE_SUPABASE_URL` isn't the staging project. If a staging
environment secret ever goes missing, the job stops rather than falling back to the
repo-level (production) value.

Why one job and not separate `e2e`/`rls` jobs: `e2e/helpers/cleanup.js` deletes every
`e2e-test-%` row in a table, so the two suites must never overlap. Also, a concurrency group
only keeps one pending job, so two jobs in one group could cancel each other within a single
run. One job, in the `live-supabase-tests` concurrency group, queues runs from different PRs
against the shared staging DB. RLS still runs when e2e fails, so a PR reports both suites. On
an e2e failure, the Playwright HTML report is uploaded as a build artifact.

Migrations are not applied by CI. Push a new migration to staging (`supabase db push` with
the CLI linked to `tnyleodpvqjzxddbczya`) before its RLS tests can pass.

## Related suites

- `npm run test:pwa` (`e2e-pwa/`, `playwright.pwa.config.js`) — service worker/manifest/offline
  behavior, run against a production build+preview (service workers don't register under `vite dev`).
- `npm run test:rls` (`rls/`, `vitest.rls.config.js`) — Supabase RLS integration tests against
  the staging project, using `@supabase/supabase-js` directly (no mocking, no browser) to
  assert row-level security actually enforces authorization: cross-user listing/capability
  writes are blocked, enquiry visibility is restricted to sender/recipient, unauthenticated reads
  are blocked (`020_require_auth_for_public_reads.sql`), and admin-only moderation plus the
  is_admin escalation guard behave as `021_admin_role.sql`/`022_fix_admin_escalation_guard.sql`
  intend. In addition to `E2E_USER1_EMAIL`/`E2E_USER1_PASSWORD`/`E2E_USER2_EMAIL`/
  `E2E_USER2_PASSWORD`, this suite needs `SUPABASE_SERVICE_ROLE_KEY` (see `.env.e2e.example`) to
  set up/tear down cross-user fixtures and grant/revoke the test admin role — keep this key out
  of `.env` (the client-bundled file) and only ever load it for this suite. Skips (not fails)
  when any of these env vars are missing.
- `npm run test:load` (`load/`) — k6 load test of browse/search/listing-detail/sign-in/enquiry
  flows against the same live project, manual/on-demand only. See `load/README.md` for the
  required opt-in and concurrency guardrails before running it.
