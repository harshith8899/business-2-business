# Database Schema

This document reflects the schema defined by the migrations in [`supabase/migrations/`](supabase/migrations/). It is the source of truth for the database — if the UI or any other documentation disagrees with this file, the migrations win and the UI should be updated to match.

Migrations, in apply order:

| # | File | Purpose |
|---|------|---------|
| 001 | `001_extensions.sql` | Extensions + shared trigger function |
| 002 | `002_enums.sql` | Enum types |
| 003 | `003_profiles.sql` | `profiles` |
| 004 | `004_machine_categories.sql` | `machine_categories` |
| 005 | `005_capabilities.sql` | Capability/profile-role tables + category mappings |
| 006 | `006_marketplace.sql` | `marketplace_listings`, `listing_images` |
| 007 | `007_service_jobwork_jobs.sql` | `service_requirements`, `jobwork_requirements`, `job_posts` |
| 008 | `008_enquiries.sql` | `enquiries` |
| 009 | `009_seed_machine_categories.sql` | Seed data for `machine_categories` |
| 010 | `010_auth_triggers.sql` | Auto-create a profile on signup |
| 011 | `011_capability_category_write_rls.sql` | Owner-write RLS on the 3 capability-category join tables |
| 012 | `012_enquiries_capability_references.sql` | Direct-contact enquiry references to service/jobwork capability profiles |
| 013 | `013_enquiries_job_seeker_reference.sql` | Direct-contact enquiry reference to job seeker profiles |
| 014 | `014_profile_onboarding.sql` | `profiles.interests` + `profiles.onboarded_at` for the onboarding wizard |
| 023 | `023_marketplace_advertising.sql` | `marketplace_listings.is_advertised` / `.advertised_at` — one-click boost/advertise flag |
| 024 | `024_job_posts_category.sql` | `job_posts.job_category` — role type (Technician/Mechanic/…), free text |
| 025 | `025_packers_movers.sql` | `packers_movers_capabilities`, `packers_movers_capability_categories`, `packers_movers_requirements` |
| 026 | `026_enquiries_packers_movers_references.sql` | Direct-contact + requirement-contact enquiry references for Packers & Movers |
| 030 | `030_marketplace_property_section_enum.sql` | Adds `PROPERTY` to `marketplace_section` (separate file: a new enum value can't be used in the transaction that adds it) |
| 031 | `031_marketplace_property_fields.sql` | `marketplace_listings.deal_type` / `.property_type` / `.area_sqft` — Property section attributes |
| 032 | `032_business_services.sql` | `business_service_capabilities`, `business_service_requirements`, and their two enquiry reference columns (import-export / audit & tax services) |
| 033 | `033_investors.sql` | `investor_capabilities`, `funding_requirements`, and their two enquiry reference columns (investors and projects seeking funding) |
| 037 | `037_admin_dashboard.sql` | Admin-only, read-only RPCs for the `/admin` dashboard (metrics, user lookup, review queues) — no new tables or columns |
| 039 | `039_favorites.sql` | `favorites`: per-user saved marketplace listings (Dashboard "Saved" section, heart on cards/detail) |

---

## Conceptual model

There is **one account type**: an authenticated user has exactly one `profiles` row. A profile can optionally hold any combination of role-specific capability rows (`service_capabilities`, `jobwork_capabilities`, `job_seeker_profiles`) and can create listings/requirements/posts across any marketplace module. There are no separate buyer/seller/service-provider account types — role is expressed through which rows exist for a profile, not through account type.

```
auth.users (Supabase Auth)
      │ 1:1 (id, trigger-created)
      ▼
   profiles ──────────────────────────────────────────────────────────────┐
      │ 1:N                                                                │
      ├── marketplace_listings ──1:N── listing_images                     │
      │        │ N:1                                                      │
      │        └── machine_categories (self-referencing tree)             │
      │                                                                    │
      ├── service_capabilities (1:1, profile_id is PK) ──N:M── machine_categories
      │        (via service_capability_categories)                        │
      ├── jobwork_capabilities (1:1, profile_id is PK) ──N:M── machine_categories
      │        (via jobwork_capability_categories)                        │
      ├── job_seeker_profiles (1:1, profile_id is PK) ──N:M── machine_categories
      │        (via job_seeker_categories)                                │
      ├── packers_movers_capabilities (1:1, profile_id is PK) ──N:M── machine_categories
      │        (via packers_movers_capability_categories)                 │
      ├── business_service_capabilities (1:1, profile_id is PK)            │
      │        (service_types TEXT[] — no category join table)            │
      ├── investor_capabilities (1:1, profile_id is PK)                    │
      │        (sectors TEXT[] — no category join table)                  │
      │                                                                    │
      ├── service_requirements ──N:1── machine_categories                 │
      ├── jobwork_requirements ──N:1── machine_categories                 │
      ├── job_posts ──N:1(nullable)── machine_categories                  │
      ├── packers_movers_requirements ──N:1(nullable)── machine_categories│
      ├── business_service_requirements (service_type TEXT)               │
      ├── funding_requirements (free text only)                           │
      │        (nullable: only set when request_type = MACHINE_LIFTING)   │
      │                                                                    │
      └── enquiries (from_profile_id / to_profile_id) ────────────────────┘
               └── references exactly ONE of:
                   marketplace_listing_id | service_requirement_id |
                   jobwork_requirement_id | job_post_id |
                   service_capability_profile_id | jobwork_capability_profile_id |
                   job_seeker_profile_id | packers_movers_requirement_id |
                   packers_movers_capability_profile_id |
                   business_service_requirement_id |
                   business_service_capability_profile_id |
                   funding_requirement_id | investor_capability_profile_id
```

---

## Extensions & shared infrastructure (`001_extensions.sql`)

- **`pgcrypto`** — provides `gen_random_uuid()` used for all primary keys.
- **`public.update_updated_at_column()`** — trigger function that sets `updated_at = NOW()` on `UPDATE`. Attached via a `BEFORE UPDATE` trigger to every table that has an `updated_at` column.
- **`pg_trgm`** (in the `extensions` schema, added by `041_fuzzy_search.sql`) — trigram `word_similarity()`, used by the search functions below.

## Enum types (`002_enums.sql`)

| Type | Values | Used by |
|------|--------|---------|
| `listing_intent` | `BUY`, `SELL`, `REQUIREMENT` | `marketplace_listings.intent` |
| `listing_status` | `ACTIVE`, `INACTIVE` | `marketplace_listings`, `service_requirements`, `jobwork_requirements`, `job_posts`, `packers_movers_requirements` |
| `condition_type` | `NEW`, `USED` | `marketplace_listings.condition` |
| `profile_status` | `ACTIVE`, `SUSPENDED` | `profiles.status` |
| `interest_domain` | `marketplace`, `services`, `jobs`, `jobwork` | `profiles.interests` (added in `014_profile_onboarding.sql`) |
| `marketplace_section` | `MACHINERY`, `TOOLS_ACCESSORIES`, `SCRAP`, `PROPERTY` | `marketplace_listings.section` (added in `019_marketplace_sections.sql`; `PROPERTY` in `030`) |
| `property_deal_type` | `RENT`, `SALE` | `marketplace_listings.deal_type` (added in `031_marketplace_property_fields.sql`) |
| `weight_unit_type` | `GM`, `KG` | `marketplace_listings.weight_unit` (added in `017_marketplace_sections.sql`) |
| `packers_movers_request_type` | `MACHINE_LIFTING`, `SHOP_LIFTING` | `packers_movers_requirements.request_type` (added in `025_packers_movers.sql`) |

---

## Tables

### `profiles`

One row per authenticated user (`id` = `auth.users.id`, `ON DELETE CASCADE`). Auto-created by the `on_auth_user_created` trigger (see [Triggers & functions](#triggers--functions)) — the app should never need to manually insert a profile.

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` PK | FK → `auth.users(id)` |
| `company_name` | `TEXT` | nullable; if present, must be non-blank |
| `city` | `TEXT` | nullable, indexed |
| `state` | `TEXT` | nullable, indexed |
| `about` | `TEXT` | nullable |
| `website` | `TEXT` | nullable; if present, must be non-blank |
| `status` | `profile_status` | default `ACTIVE`, indexed |
| `interests` | `interest_domain[]` | default `{}`; soft "what are you here for" signal from the onboarding wizard (`marketplace`/`services`/`jobs`/`jobwork`, mirrors `src/lib/domains.jsx`) — added in `014_profile_onboarding.sql`. Not a capability grant; distinct from `service_capabilities`/`jobwork_capabilities`/`job_seeker_profiles` |
| `onboarded_at` | `TIMESTAMPTZ` | nullable; set when the onboarding wizard is completed *or skipped* — `NULL` means not yet shown, added in `014_profile_onboarding.sql` |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `updated_at` auto-maintained |

**RLS:** any *authenticated* user can `SELECT` where `status = 'ACTIVE'` (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql` — previously readable by the anon/unauthenticated role too). Only the owning user (`id = auth.uid()`) can `INSERT`/`UPDATE`/`DELETE` their own row — `interests`/`onboarded_at` ride along on the existing owner-write policy, no new RLS needed.

### `machine_categories`

Self-referencing hierarchical category tree (top-level categories have `parent_id IS NULL`). Shared across marketplace listings, service/job-work capabilities & requirements, job seeker skills, and job posts.

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` PK | |
| `parent_id` | `UUID` | FK → `machine_categories(id)`, `ON DELETE RESTRICT`, nullable |
| `name` | `TEXT` | required |
| `display_order` | `INTEGER` | default `0`, indexed |
| `is_active` | `BOOLEAN` | default `TRUE`, indexed |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

Unique constraint: `(parent_id, name)` — sibling categories must have distinct names.

**RLS:** any *authenticated* user can `SELECT` where `is_active = TRUE` (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql` — previously readable by the anon/unauthenticated role too). No public insert/update/delete policy (management is expected to happen outside the app / via migrations or an admin path).

Seeded with a two-level taxonomy in `009_seed_machine_categories.sql` (24 top-level categories, ~140 subcategories — e.g. Metal Working Machines → Lathe, CNC Milling, etc.).

### `marketplace_listings`

Buy / Sell / Requirement listings, split into 4 browse sections: Machinery, Tools & Accessories, Scrap, Property (`section`, added in `019_marketplace_sections.sql`; Property in `030`/`031`).

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` PK | |
| `profile_id` | `UUID` | FK → `profiles(id)`, `ON DELETE CASCADE` |
| `machine_category_id` | `UUID` | FK → `machine_categories(id)`, `ON DELETE RESTRICT`, nullable — required only when `section = 'MACHINERY'` (`chk_marketplace_machinery_requires_category`); optional "related category" link for Tools & Accessories; unused for Scrap and Property |
| `intent` | `listing_intent` | `BUY` / `SELL` / `REQUIREMENT` |
| `section` | `marketplace_section` | `MACHINERY` / `TOOLS_ACCESSORIES` / `SCRAP`, default `MACHINERY`, indexed |
| `title` | `TEXT` | required |
| `description` | `TEXT` | nullable |
| `condition` | `condition_type` | nullable (`NEW` / `USED`) |
| `price` | `NUMERIC(12,2)` | nullable, must be `>= 0` |
| `quantity` | `INTEGER` | default `1`, must be `> 0` |
| `city` / `state` | `TEXT` | nullable, indexed |
| `status` | `listing_status` | default `ACTIVE`, indexed |
| `material_type` | `TEXT` | nullable, free text — Scrap only (`chk_marketplace_scrap_fields_scoped`) |
| `shape` | `TEXT` | nullable, free text — Scrap only |
| `weight` | `NUMERIC(12,2)` | nullable, must be `>= 0` — Scrap only |
| `weight_unit` | `weight_unit_type` | nullable, `GM` / `KG` — Scrap only |
| `deal_type` | `property_deal_type` | nullable, `RENT` / `SALE` — Property only and required there (`chk_marketplace_property_fields_scoped`). Independent of `intent`: SELL + RENT = available for rent, REQUIREMENT + SALE = looking to buy. For `RENT`, `price` is the monthly rent / monthly budget |
| `property_type` | `TEXT` | nullable, free text — Property only, validated against `PROPERTY_TYPES` in `src/lib/constants.js` (Industrial Shed, Warehouse, Godown, Factory Building, Shop, Showroom, Office Space, Cold Storage, Industrial Plot / Land, Other) |
| `area_sqft` | `NUMERIC(12,2)` | nullable, must be `> 0` — Property only |
| `is_advertised` | `BOOLEAN` | default `FALSE` — owner-toggled "boost this post" flag, added in `023_marketplace_advertising.sql`; shows the listing in the Home page Sponsored section |
| `advertised_at` | `TIMESTAMPTZ` | nullable — set when boosted, orders the Sponsored section most-recent first |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

Indexed on `profile_id`, `machine_category_id`, `intent`, `section`, `status`, `city`, `state`, and a partial index on `advertised_at DESC WHERE is_advertised = TRUE`.

**RLS:** any *authenticated* user can `SELECT` where `status = 'ACTIVE'` (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql`). Owner (`profile_id = auth.uid()`) can insert/update/delete their own listings.

### `listing_images`

Images for a `marketplace_listings` row, stored in Supabase Storage (this table holds only the storage path, not binary data).

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` PK | |
| `listing_id` | `UUID` | FK → `marketplace_listings(id)`, `ON DELETE CASCADE` |
| `storage_path` | `TEXT` | required |
| `display_order` | `INTEGER` | default `0`, must be `>= 0` |
| `is_primary` | `BOOLEAN` | default `FALSE`, indexed |
| `created_at` | `TIMESTAMPTZ` | |

**RLS:** any *authenticated* user can `SELECT` (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql` — previously readable by the anon/unauthenticated role too). Insert/delete only permitted when the caller owns the parent listing (checked via `EXISTS` against `marketplace_listings`). No update policy — images are added/removed, not edited.

**Storage:** `storage_path` values live in the public `listing-images` Storage bucket (`017_listing_images_storage.sql`), under `{profile_id}/{listing_id}/{filename}`. Storage RLS mirrors the table's write rules — only the owning profile can insert/update/delete, checked from the path prefix (`storage.foldername(name)[1] = auth.uid()::text`) since `storage.objects` can't join to `marketplace_listings`. Unlike the table, the bucket itself is provisioned with `public = TRUE`, so Supabase serves objects via unsigned public URLs regardless of the `storage.objects` SELECT policy — the actual image files stay reachable without a session even after `020_require_auth_for_public_reads.sql` locked down the `listing_images` table row data. Locking that down too would mean switching to signed URLs, a separate frontend-visible decision not made as part of that migration. Uploads are capped at 5MB and restricted to `image/jpeg`, `image/png`, `image/webp` (enforced both by the bucket's `file_size_limit`/`allowed_mime_types` and client-side in `src/lib/api/listingImages.js`). Frontend access goes through that module — `getListingImageUrl()`, `uploadListingImage(s)()`, `deleteListingImages()` — never `storage_path` used directly as a URL.

### `service_capabilities`

One-to-one "I offer repair/service" business profile. `profile_id` is the primary key (not a surrogate `id`), enforcing at most one capability row per profile.

| Column | Type | Notes |
|---|---|---|
| `profile_id` | `UUID` PK | FK → `profiles(id)`, `ON DELETE CASCADE` |
| `title` | `TEXT` | required |
| `description` | `TEXT` | nullable |
| `city` / `state` | `TEXT` | nullable, indexed |
| `is_active` | `BOOLEAN` | default `TRUE`, indexed |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

**RLS:** any *authenticated* user can `SELECT` where `is_active = TRUE` (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql`). Owner has full (`FOR ALL`) access via `profile_id = auth.uid()`.

### `jobwork_capabilities`

Same shape and policies as `service_capabilities`, for "I offer manufacturing/job work" profiles.

### `job_seeker_profiles`

One-to-one professional profile for users seeking employment.

| Column | Type | Notes |
|---|---|---|
| `profile_id` | `UUID` PK | FK → `profiles(id)`, `ON DELETE CASCADE` |
| `headline` | `TEXT` | nullable |
| `about` | `TEXT` | nullable |
| `experience_years` | `INTEGER` | default `0`, must be `>= 0` |
| `resume_url` | `TEXT` | nullable |
| `city` / `state` | `TEXT` | nullable, indexed |
| `is_active` | `BOOLEAN` | default `TRUE`, indexed |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

**RLS:** same pattern — read requires an authenticated session (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql`) plus `is_active = TRUE`; owner has full access.

### `packers_movers_capabilities`

Business profile for users offering machine/shop shifting and shifting services, added in `025_packers_movers.sql`. Same shape as `service_capabilities`/`jobwork_capabilities` (`profile_id` PK, `title`, `description`, `city`, `state`, `is_active`) — a mover's category tags (see below) describe what kinds of machinery they're equipped to lift, used for the same category-filtered browse UX as Services/Job Work.

**RLS:** same pattern as `service_capabilities` — read requires an authenticated session plus `is_active = TRUE`; owner has full access.

### Capability ↔ category mapping tables

Four parallel many-to-many join tables link a capability profile to the `machine_categories` it covers (a service/job-work/packers-movers provider or job seeker can list multiple categories of expertise):

- **`service_capability_categories`** — `(profile_id, machine_category_id)` PK. `profile_id` FK → `service_capabilities(profile_id)`, `ON DELETE CASCADE`.
- **`jobwork_capability_categories`** — same shape, FK → `jobwork_capabilities(profile_id)`.
- **`job_seeker_categories`** — same shape, FK → `job_seeker_profiles(profile_id)`.
- **`packers_movers_capability_categories`** — same shape, FK → `packers_movers_capabilities(profile_id)`, added in `025_packers_movers.sql`.

All four: `machine_category_id` FK → `machine_categories(id)`, `ON DELETE RESTRICT`. **RLS:** any *authenticated* user can `SELECT` (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql` — previously `USING (TRUE)`, readable by the anon/unauthenticated role too) plus an owner-scoped `FOR ALL` policy (`profile_id = auth.uid()`, added in `011_capability_category_write_rls.sql` for the first three, and directly in `025_packers_movers.sql` for the fourth) — users can tag/untag categories on their own capability profile.

### `service_requirements`

"I need a repair/service" requirement posts (the demand side of the services module).

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` PK | |
| `profile_id` | `UUID` | FK → `profiles(id)`, `ON DELETE CASCADE` |
| `machine_category_id` | `UUID` | FK → `machine_categories(id)`, `ON DELETE RESTRICT` |
| `title` | `TEXT` | required |
| `description` | `TEXT` | nullable |
| `city` / `state` | `TEXT` | nullable, indexed |
| `status` | `listing_status` | default `ACTIVE`, indexed |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

**RLS:** any *authenticated* user can `SELECT` when `ACTIVE` (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql` — previously readable by the anon/unauthenticated role too); owner has full access.

### `jobwork_requirements`

Same shape and policies as `service_requirements`, for "I need a job-work vendor" posts.

### `packers_movers_requirements`

Requirements posted by users needing a machine or shop lifted/moved, added in `025_packers_movers.sql`. Unlike every other requirement-shaped table, a move needs a from-location and a to-location, not one city/state pair — and one of its two request types has no machine category at all, so `machine_category_id` is nullable and conditional rather than required.

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` PK | |
| `profile_id` | `UUID` | FK → `profiles(id)`, `ON DELETE CASCADE` |
| `request_type` | `packers_movers_request_type` | `MACHINE_LIFTING` / `SHOP_LIFTING` |
| `machine_category_id` | `UUID` | FK → `machine_categories(id)`, `ON DELETE SET NULL` — required when `request_type = 'MACHINE_LIFTING'`, must be `NULL` when `SHOP_LIFTING` (`chk_packers_movers_machine_lifting_requires_category` / `chk_packers_movers_shop_lifting_has_no_category`) |
| `title` | `TEXT` | required |
| `description` | `TEXT` | nullable |
| `pickup_city` / `pickup_state` | `TEXT` | nullable — from-location |
| `drop_city` / `drop_state` | `TEXT` | nullable — to-location |
| `status` | `listing_status` | default `ACTIVE`, indexed |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

Indexed on `profile_id`, `machine_category_id`, `status`, `request_type`.

**RLS:** any *authenticated* user can `SELECT` when `ACTIVE`; owner has full access.

### `business_service_capabilities`

Business profile for users offering business services (import-export advice/services, audit, tax), added in `032_business_services.sql`. Shaped like `service_capabilities` (`profile_id` PK, `title`, `description`, `city`, `state`, `is_active`) but with no machine categories — the services here aren't about machines. Instead `service_types TEXT[] NOT NULL` (at least one, `CHECK (cardinality(service_types) >= 1)`, GIN-indexed) lists what the provider offers, free text validated against `BUSINESS_SERVICE_TYPES` in `src/lib/constants.js` so new professions can be added without a migration. No verification/registration fields — providers describe themselves in free text, and the UI states that credentials are not verified.

**RLS:** same pattern as `service_capabilities` — read requires an authenticated session plus `is_active = TRUE`; owner has full access.

### `business_service_requirements`

"I need an import-export / audit / tax service" posts, added in `032_business_services.sql`. Same shape as `service_requirements` except `service_type TEXT NOT NULL` (validated against `BUSINESS_SERVICE_TYPES`) replaces `machine_category_id`.

**RLS:** any *authenticated* user can `SELECT` when `ACTIVE`; owner has full access.

### `investor_capabilities`

Profile for users who invest in new projects, added in `033_investors.sql`. Same shape as `business_service_capabilities` (`profile_id` PK, `title`, `description`, `city`, `state`, `is_active`) with `sectors TEXT[] NOT NULL` (at least one, GIN-indexed) in place of `service_types` — free text validated against `INVESTMENT_SECTORS` in `src/lib/constants.js`. No verification fields; the UI states that DID doesn't verify projects or investors or give investment advice.

**RLS:** read requires an authenticated session plus `is_active = TRUE`; owner has full access.

### `funding_requirements`

Projects seeking funding, added in `033_investors.sql`. Deliberately unstructured: `title` and `description` (free text, where the seeker enters the amount, stage, purpose and so on themselves), plus `city`/`state`, `status` and timestamps. No sector/stage/amount columns, and no `machine_category_id`.

**RLS:** any *authenticated* user can `SELECT` when `ACTIVE`; owner has full access.

### `job_posts`

Job vacancies posted by employers.

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` PK | |
| `profile_id` | `UUID` | FK → `profiles(id)`, `ON DELETE CASCADE` |
| `machine_category_id` | `UUID` | FK → `machine_categories(id)`, **`ON DELETE SET NULL`**, nullable (a job post doesn't strictly need a category) |
| `title` | `TEXT` | required |
| `description` | `TEXT` | nullable |
| `job_category` | `TEXT` | nullable, indexed — role type (Technician/Mechanic/Designer/Programmer/…), free text validated against a static frontend list (`JOB_CATEGORIES` in `src/lib/constants.js`), added in `024_job_posts_category.sql` |
| `city` / `state` | `TEXT` | nullable, indexed |
| `status` | `listing_status` | default `ACTIVE`, indexed |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

**RLS:** any *authenticated* user can `SELECT` when `ACTIVE` (`auth.role() = 'authenticated'`, added in `020_require_auth_for_public_reads.sql` — previously readable by the anon/unauthenticated role too); owner has full access.

### `enquiries`

Cross-module enquiry/contact messages. A single table backs enquiries for all marketplace-like modules **and** direct contact with a service/job-work provider or job-seeker profile; exactly one of thirteen reference columns must be set.

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` PK | |
| `from_profile_id` | `UUID` | FK → `profiles(id)`, `ON DELETE CASCADE` |
| `to_profile_id` | `UUID` | FK → `profiles(id)`, `ON DELETE CASCADE` |
| `marketplace_listing_id` | `UUID` | FK → `marketplace_listings(id)`, `ON DELETE CASCADE`, nullable |
| `service_requirement_id` | `UUID` | FK → `service_requirements(id)`, `ON DELETE CASCADE`, nullable |
| `jobwork_requirement_id` | `UUID` | FK → `jobwork_requirements(id)`, `ON DELETE CASCADE`, nullable |
| `job_post_id` | `UUID` | FK → `job_posts(id)`, `ON DELETE CASCADE`, nullable |
| `service_capability_profile_id` | `UUID` | FK → `service_capabilities(profile_id)`, `ON DELETE CASCADE`, nullable — direct contact with a service provider's profile, added in `012_enquiries_capability_references.sql` |
| `jobwork_capability_profile_id` | `UUID` | FK → `jobwork_capabilities(profile_id)`, `ON DELETE CASCADE`, nullable — direct contact with a job-work vendor's profile, added in `012_enquiries_capability_references.sql` |
| `job_seeker_profile_id` | `UUID` | FK → `job_seeker_profiles(profile_id)`, `ON DELETE CASCADE`, nullable — direct contact with a job seeker's profile, added in `013_enquiries_job_seeker_reference.sql` |
| `packers_movers_requirement_id` | `UUID` | FK → `packers_movers_requirements(id)`, `ON DELETE CASCADE`, nullable — contacting a posted lifting requirement, added in `026_enquiries_packers_movers_references.sql` |
| `packers_movers_capability_profile_id` | `UUID` | FK → `packers_movers_capabilities(profile_id)`, `ON DELETE CASCADE`, nullable — direct contact with a mover's profile, added in `026_enquiries_packers_movers_references.sql` |
| `business_service_requirement_id` | `UUID` | FK → `business_service_requirements(id)`, `ON DELETE CASCADE`, nullable — contacting a posted business-service requirement, added in `032_business_services.sql` |
| `business_service_capability_profile_id` | `UUID` | FK → `business_service_capabilities(profile_id)`, `ON DELETE CASCADE`, nullable — direct contact with a business-service provider's profile, added in `032_business_services.sql` |
| `funding_requirement_id` | `UUID` | FK → `funding_requirements(id)`, `ON DELETE CASCADE`, nullable — contacting a project seeking funding, added in `033_investors.sql` |
| `investor_capability_profile_id` | `UUID` | FK → `investor_capabilities(profile_id)`, `ON DELETE CASCADE`, nullable — direct contact with an investor's profile, added in `033_investors.sql` |
| `message` | `TEXT` | required |
| `is_read` | `BOOLEAN` | default `FALSE` |
| `created_at` | `TIMESTAMPTZ` | indexed `DESC` |

`CHECK` constraint `chk_exactly_one_reference` enforces that **exactly one** of the thirteen reference columns is non-null — an enquiry always targets exactly one listing/requirement/post/capability-profile/seeker-profile, never zero or multiple.

**RLS:** participants only. `SELECT` where the caller is sender or recipient. `INSERT` only as sender (`from_profile_id = auth.uid()`). `UPDATE` only by the recipient (`to_profile_id = auth.uid()`) — e.g. for marking `is_read`. No delete policy.

Note: there is no dedicated messages/conversation-thread table — `enquiries` is the only messaging primitive currently in the schema (single message + read flag, not a thread).

### `favorites`

Per-user saved items ("Saved" on Dashboard, the heart on listing cards and listing detail). Added in `039_favorites.sql` (issue #73). Listings only for now. Uses the same typed-reference shape as `enquiries`, so adding another favoritable type means adding a nullable FK column, widening the check, and adding a matching partial unique index.

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `profile_id` | `UUID` | FK → `profiles(id)`, `ON DELETE CASCADE`: who saved it |
| `marketplace_listing_id` | `UUID` | FK → `marketplace_listings(id)`, `ON DELETE CASCADE`, nullable |
| `created_at` | `TIMESTAMPTZ` | Saved list is ordered by this, newest first (`idx_favorites_profile_created_at`) |

`chk_exactly_one_reference` requires exactly one reference column to be set (currently just `marketplace_listing_id`). The partial unique index `uq_favorites_profile_marketplace_listing` allows one favorite per user per listing, and the client treats a duplicate insert (`23505`) as success.

**RLS:** private to the owner. `SELECT`/`DELETE` where `profile_id = auth.uid()`. `INSERT` requires `profile_id = auth.uid()` and the listing to be visible to the caller under `marketplace_listings` RLS, so a user can't save an inactive listing they don't own. No update policy. A saved listing that later goes inactive disappears from the Saved list, because the embedded listing comes back null.

---

## Triggers & functions

| Trigger | Table | Fires | Function |
|---|---|---|---|
| `trg_profiles_updated_at` | `profiles` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_machine_categories_updated_at` | `machine_categories` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_service_capabilities_updated_at` | `service_capabilities` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_jobwork_capabilities_updated_at` | `jobwork_capabilities` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_job_seeker_profiles_updated_at` | `job_seeker_profiles` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_packers_movers_capabilities_updated_at` | `packers_movers_capabilities` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_business_service_capabilities_updated_at` | `business_service_capabilities` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_business_service_requirements_updated_at` | `business_service_requirements` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_investor_capabilities_updated_at` | `investor_capabilities` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_funding_requirements_updated_at` | `funding_requirements` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_marketplace_updated_at` | `marketplace_listings` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_service_requirements_updated_at` | `service_requirements` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_jobwork_requirements_updated_at` | `jobwork_requirements` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_job_posts_updated_at` | `job_posts` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `trg_packers_movers_requirements_updated_at` | `packers_movers_requirements` | `BEFORE UPDATE` | `update_updated_at_column()` |
| `on_auth_user_created` | `auth.users` | `AFTER INSERT` | `public.handle_new_user()` — inserts a matching `profiles` row (`SECURITY DEFINER`) |

`listing_images` and `enquiries` have no `updated_at` column and no update trigger (rows are effectively append-only / delete-only).

### Admin dashboard RPCs (`037_admin_dashboard.sql`)

All are `SECURITY DEFINER`, read-only, and call `assert_admin()` first, which raises `42501` unless `is_admin()` is true. `EXECUTE` is granted to `authenticated` only. They read `auth.users` / `auth.sessions` server-side; neither table is exposed to the client.

| Function | Returns | Used by |
|---|---|---|
| `admin_dashboard_metrics(p_from, p_to, p_tz)` | `JSONB`: user counts (total/new/active 1d·7d·30d/inactive/unconfirmed/suspended), posts per section and domain, enquiry totals/read rate/by domain/top listings, top categories/cities/interests, and a daily signups/posts/enquiries series bucketed in `p_tz`. Range is capped at one year. | Admin → Metrics |
| `admin_search_users(p_query, p_status, p_limit, p_offset)` | Rows: profile + email, full name, email-confirmed, last-seen, `total_count`. Matches email, name, company, city or phone; LIKE wildcards in the query are escaped. | Admin → Users |
| `admin_user_detail(p_user_id)` | `JSONB`: account info, which capability profiles exist (and whether active), listing/post/enquiry counts, 10 most recent marketplace listings | Admin → Users → user |
| `admin_needs_attention(p_limit)` | `JSONB` review queues, each `{count, items}`: active SELL listings without images, active listings with < 40 chars of description, listings from the last 24h, users over a day old who never reached onboarding | Admin → Needs attention |
| `admin_user_last_seen()` | Internal helper: latest of `last_sign_in_at` and the user's most recent session refresh. Not executable by any client role. | the RPCs above |

"Active users" is an approximation: Supabase keeps only each user's latest sign-in and session refresh, so these functions can say who was active in the last N days but cannot reconstruct historical daily-active counts. Moderation writes (deactivate listing, suspend user, remove boost) go through the admin `UPDATE` policies from `021_admin_role.sql`, not these RPCs.

### Search functions (`041_fuzzy_search.sql`)

Typo-tolerant, ranked text search behind every browse page's search and the global search. The app splits the search into words (`searchTokens` in `src/lib/api/searchUtil.js`) and starts the list query from the table's function instead of the table (`fromWithSearch` in `src/lib/api/searchSource.js`), keeping its usual select, embeds and filters.

| Function | Notes |
|---|---|
| `search_<table>(p_tokens TEXT[])` | One per searched table: `marketplace_listings`, `service_requirements`, `jobwork_requirements`, `job_posts`, `packers_movers_requirements`, `business_service_requirements`, `funding_requirements`, `service_capabilities`, `jobwork_capabilities`, `packers_movers_capabilities`, `job_seeker_profiles` (headline/about), `business_service_capabilities`, `investor_capabilities`. Returns `SETOF` that table: active rows (`status = 'ACTIVE'` / `is_active`) where every word matches the title or description, best match first, then newest. `SECURITY INVOKER`, so the table's RLS applies; `EXECUTE` granted to `authenticated` only. |
| `p_category_ids UUID[]` (optional 2nd arg) | On every table with machine categories: the five with a `machine_category_id` column (the first five above), and the four providers whose categories are in a join table (`service_capabilities`, `jobwork_capabilities`, `packers_movers_capabilities`, `job_seeker_profiles`, checked via `EXISTS`). Rows in those categories also match, ranked like an exact title match. Used by global search when the term names a category. Business Services and Investors have no machine categories, so their functions take `p_tokens` only. |
| `search_score(p_tokens, p_main, p_extra)` | Rank for a row, or `NULL` when any word scores below 0.6 against both texts. Sum of each word's best score; description matches weighted 0.8. |
| `search_token_score(p_token, p_text)` | 1 for an exact case-insensitive substring; else `word_similarity()`; 0 for words under 4 letters (they must match exactly). |

`public_browse()` (signed-out search, `040`) uses the same `search_score()` on title and category name since `041`, and ranks by it.

---

## Row Level Security summary

RLS is enabled on every table. General pattern:

- **Read requires an authenticated session** (`auth.role() = 'authenticated'`, added repo-wide in `020_require_auth_for_public_reads.sql`) and, on top of that, is scoped to "active" rows only where the table has a status concept (`status = 'ACTIVE'` or `is_active = TRUE`), never to all rows — inactive/suspended data is invisible to other users. Before `020`, these SELECT policies had no auth check and were readable by the anon/unauthenticated role too; see that migration's header comment for the full table list and for the one exception it doesn't cover (the public `listing-images` Storage bucket, still reachable via unsigned URL regardless of table RLS).
- **Writes are owner-scoped** via `profile_id = auth.uid()` (or `id = auth.uid()` for `profiles` itself). The exception is admins: `021_admin_role.sql` adds `is_admin()`-gated SELECT-all/UPDATE-all policies on `profiles`, `marketplace_listings`, and the service/jobwork/jobs capability and requirement tables, used by the `/admin` panel.
- **`favorites`** is private to the owner. Nobody else, including the listing owner, can see who saved a listing.
- **`enquiries`** is the exception to "owner-scoped": visibility and mutation are scoped to *participant* (`from_profile_id` or `to_profile_id`), not a single owner.
- **Category tables** (`machine_categories` and all three capability-category join tables) are read-only for authenticated users with no self-service write policy — inserts/updates currently require elevated privileges (service role) rather than a logged-in user's own RLS grant.

---

## Notes for UI implementation

- Do not surface raw identifiers/enum values (`listing_intent`, `profile_id`, `machine_category_id`, etc.) in user-facing copy — see `CLAUDE.md` UX guidelines. Map them to plain-language labels (e.g. `intent = 'SELL'` → "For Sale").
- A single `profiles` row can simultaneously have `marketplace_listings`, a `service_capabilities` row, a `jobwork_capabilities` row, and a `job_seeker_profiles` row — the UI should present these as activities/roles a user has enabled, not as separate account types.
- The "Messages" UI concept (conversation list, threads) does not have a matching table today — the schema only has flat `enquiries` rows (one message + `is_read`, tied to exactly one listing/requirement/post). Any conversation-thread UI needs to be derived by grouping `enquiries` by `(from_profile_id, to_profile_id)` and/or the referenced item, or the schema needs a new migration to support real threads — confirm which before building it.
