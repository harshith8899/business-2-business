-- =============================================================================
-- Migration: 039_favorites.sql
-- Description:
--   Favorites / "Saved" (issue #73). A user can save marketplace listings and
--   see them again in a Saved section on Dashboard.
--
--   Scope is deliberately listings-only for now. The table follows the same
--   typed-FK shape as enquiries (008/012/026): one nullable reference column
--   per favoritable entity type plus chk_exactly_one_reference. Adding
--   providers/requirements later means adding a column, widening the check,
--   and adding a matching partial unique index. A generic
--   (entity_type, entity_id) pair was not used because it has no FK, so
--   deleting a listing would leave orphaned favorites behind.
--
--   Favorites are private: a user can only see, add or remove their own.
--   No UPDATE policy, since a favorite is either there or not.
-- =============================================================================

BEGIN;

CREATE TABLE favorites (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    profile_id UUID NOT NULL
        REFERENCES profiles(id)
        ON DELETE CASCADE,

    marketplace_listing_id UUID
        REFERENCES marketplace_listings(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_exactly_one_reference
    CHECK (
        (
            (marketplace_listing_id IS NOT NULL)::int
        ) = 1
    )

);

COMMENT ON TABLE favorites IS
'Per-user saved items (currently marketplace listings only).';

-- One favorite per user per listing. Partial so future reference columns
-- each get their own unique index without NULLs colliding.
CREATE UNIQUE INDEX uq_favorites_profile_marketplace_listing
ON favorites(profile_id, marketplace_listing_id)
WHERE marketplace_listing_id IS NOT NULL;

-- Dashboard "Saved" list: a user's favorites, newest first.
CREATE INDEX idx_favorites_profile_created_at
ON favorites(profile_id, created_at DESC);

-- FK side of the ON DELETE CASCADE from marketplace_listings.
CREATE INDEX idx_favorites_marketplace_listing
ON favorites(marketplace_listing_id);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favorites"
ON favorites
FOR SELECT
USING (
    profile_id = auth.uid()
);

-- The EXISTS subquery runs under marketplace_listings' own RLS, so a user
-- can only save a listing they are allowed to see (an ACTIVE one, or their
-- own). The FK check alone would accept any listing id, because FK checks
-- skip RLS.
CREATE POLICY "Users can create own favorites"
ON favorites
FOR INSERT
WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM marketplace_listings ml
        WHERE ml.id = marketplace_listing_id
    )
);

CREATE POLICY "Users can delete own favorites"
ON favorites
FOR DELETE
USING (
    profile_id = auth.uid()
);

COMMIT;
