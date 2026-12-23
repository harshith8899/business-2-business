# Release process: staging and production

How changes get from a pull request to staging and production: app, database and configuration together. This is the target process; **Roadmap** at the end lists what exists today and what still has to be built.

## Principles

1. **Git is the only way changes reach an environment.** Code, migrations, database functions, storage buckets and auth settings are applied from the repo by the pipeline. Nothing is applied by hand in the SQL editor, the dashboard or an AI session. If a hotfix ever has to be made by hand, a migration recording it lands in the same day.
2. **Each environment is a known commit.** Staging is `main`. Production is the latest release tag. "What's on staging but not production" is always a comparison between two commits.
3. **Releases are decisions, not a schedule.** Staging updates on every merge. Production updates only when someone decides staging is good and approves a release.
4. **Each release works with the one before it.** Database changes must work for both the running app and the new one. Unfinished features stay hidden until they're ready.

## Environments

| | Local | PR preview | Staging | Production |
|---|---|---|---|---|
| App | `npm run dev` | `pr-<n>` preview on the staging Worker | `staging.digitallyindustriesdevelopment.com` | `app.digitallyindustriesdevelopment.com` |
| Database | Local Supabase (`supabase start`), built from migrations and seed data | Staging database; the PR's migrations are tested in CI on a fresh database | `b2b-staging` (`tnyleodpvqjzxddbczya`, HimaTeju's org, Free) | `DID-production` (`emhkmstsiaawslficmtw`, DID org, Pro) |
| Updated when | You run it | Every push to the PR | Every merge to `main` | A release is approved |
| Data | Seed / demo data | Staging data | Test and demo data | Real users; no demo data |

Supabase Branching (a temporary database for each PR) needs a paid plan on the project it branches from. Staging is on the Free plan, so we test PR migrations on a temporary database in CI instead. That's free and catches the same problems.

## A change's path

```
PR ──► CI: unit tests · migrations on a fresh database · RLS tests · build · preview URL
 │
merge to main
 │
 ▼
Staging: apply new migrations ──► deploy app ──► e2e + RLS tests ──► status issue updated
 │
 │   (time passes; more PRs merge; someone checks staging)
 ▼
Decide to release ──► "Release" workflow on the chosen commit
 │
 ▼
Approval (HimaTeju or harshith8899)
 │
 ▼
Production: tag vYYYY.MM.DD ──► apply migrations ──► deploy app ──► smoke test ──► release notes published
```

## Database changes

- **One tool.** The Supabase CLI applies migrations in every environment: `supabase db push` in the pipeline, and `supabase start` / `supabase db reset` locally. `supabase/config.toml` holds the settings that can live in code, such as auth redirect URLs and storage buckets.
- **New migrations use timestamp names:** `supabase migration new <name>` creates `20261223104500_<name>.sql`. Two branches can't take the same number any more, which happened with 039. The existing `001`–`040` files stay as they are, because the CLI orders them correctly ahead of timestamps.
- **Every migration must work with the app that's already running.** Migrations run before the new app is deployed, and a release can be rolled back to the previous app. So:
  - add before you remove: new columns are nullable or have defaults, and new functions keep their old ones;
  - remove in a later release, once no deployed app uses the old thing;
  - renames are an add plus a later remove.
- **Labelled PRs.** A PR that adds a migration gets the `migration` label, so it shows up in release notes and needs a closer review.
- **No demo data in migrations.** Demo and test data lives in `supabase/seed/` and is never applied to production. Migrations 016, 027 and 034–036 broke this rule before it existed (see **Open issues**).
- **Undoing a migration means a new migration.** We don't edit or delete applied migrations. For production, the Pro plan keeps daily backups for 7 days. Point-in-time recovery is a paid add-on; decide whether it's worth it once there's real user data.
- **Drift check.** A scheduled job compares each database's schema with the migrations and opens an issue if they differ, for example after a dashboard change.

## Releases

- **Who releases:** HimaTeju or harshith8899. Either one decides, and either one approves.
- **When:** whenever staging is in a state you'd ship. There's no schedule.
- **How:**
  1. Open the release status issue to see what's waiting and any manual steps.
  2. Check those changes on staging.
  3. Run **Actions → Release** with the commit to ship (default: staging's current commit).
  4. Approve the production step when GitHub asks.
- **Name:** a date tag, `vYYYY.MM.DD`, with `.2`, `.3` and so on for a second release the same day.
- **Release notes:** generated from the PRs merged since the last tag, in sections:
  - features;
  - fixes;
  - migrations included;
  - manual steps (PRs labelled `manual-step`, e.g. DNS records, Google branding, SMTP).

  Manual steps become a checklist to finish before or after the release.
- **Rollback:**
  - **App:** re-run Release with the previous tag's commit.
  - **Database:** a new migration that undoes the change. Because each migration is backward compatible, the previous app still works.

## Knowing what's where

- **Release status issue (pinned).** Updated automatically after every staging deploy and every release. It shows:
  - the staging and production commits;
  - the PRs on staging that production doesn't have yet;
  - the migrations each database is missing;
  - the manual steps still to do;
  - the last drift-check result.
- **`npm run release:status`.** The same report in your terminal.
- **The app shows its version** (release tag or commit, build date) in Settings, so a screenshot shows which version it is.
- **GitHub Deployments.** The `staging` and `production` environments record every deploy and its commit. The status issue is built from these records and the tags.

## Configuration and secrets

| Where | What |
|---|---|
| `supabase/config.toml` (repo) | Auth settings and redirect URLs, storage buckets: anything the CLI can apply |
| GitHub environment `staging` / `production` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, test-account secrets (staging only) |
| GitHub repo secrets | Cloudflare token and account ID (shared by both environments) |
| Supabase / Google / Resend dashboards | Things only a dashboard can set (OAuth branding, SMTP). Each one is listed in `docs/ENVIRONMENTS.md` with its value per environment, so staging and production stay in step. |

Secrets never go in the repo or in a `VITE_` variable unless they're meant to be public (the anon key).

## Roadmap

| Phase | Work | Status |
|---|---|---|
| **1. Foundation** | Fix staging's migration history (040 recorded under a timestamp ID); add `supabase/config.toml`; create the `production` GitHub environment with its own secrets and both approvers; the pipeline applies migrations (staging on merge, production on release); start using timestamp names for new migrations | To do |
| **2. Visibility** | `Release` workflow with date tags and generated notes; `migration` / `manual-step` labels; pinned release status issue; `npm run release:status`; version shown in the app; `docs/ENVIRONMENTS.md` | To do |
| **3. Safety** | CI applies migrations to a fresh database and runs RLS tests on it; production smoke test after release; scheduled drift check | To do |
| **4. Later** | Feature switches for unfinished work; Supabase Branching or point-in-time recovery if the plans allow | When needed |

## Open issues found while writing this (2026-12-23)

- **Staging migration history:** `040_public_landing_previews` is recorded as version `20261223110008` because it was applied by hand. Fix it with `supabase migration repair` before the pipeline runs `db push` on staging.
- **Production is behind:** it has 001–038 and is missing `039_favorites` and `040_public_landing_previews`. The app on `main` needs both, so they ship with the first release.
- **No `production` GitHub environment:** `deploy.yml` refers to it, but it doesn't exist, and the production release workflow has never been run. Production builds would fall back to the repo-level Supabase secrets. Create the environment, with its own secrets, before the first release.
- **Demo data in production:** migrations 016, 027 and 034–036 insert mock data and are recorded as applied in production. Check whether production has those rows and remove them.
- **Approvals on a private repo:** GitHub's "required reviewers" for environments needs a paid GitHub plan on private repositories. If it isn't available, the Release workflow checks who started it instead (HimaTeju or harshith8899).
