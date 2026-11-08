-- =============================================================================
-- Migration: 029_packers_movers_requirement_details.sql
-- Description:
--   Adds quantity, approximate weight (+ unit), and urgency to
--   packers_movers_requirements, driven by a UI redesign of the Machine
--   Lifting / Shop Lifting post forms. approximate_weight/weight_unit only
--   make sense for a specific machine, so they're scoped to MACHINE_LIFTING;
--   quantity ("number of machines") and urgency apply to both request types.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- Weight Unit (Machine Lifting only — distinct from marketplace's
-- weight_unit_type, which is GM/KG for Scrap listings and doesn't fit
-- machinery-scale weights)
-- -----------------------------------------------------------------------------

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_type
        WHERE typname = 'packers_movers_weight_unit'
    ) THEN
        CREATE TYPE packers_movers_weight_unit AS ENUM (
            'KG',
            'TONNE'
        );
    END IF;
END $$;

COMMENT ON TYPE packers_movers_weight_unit IS
'Unit for packers_movers_requirements.approximate_weight. MACHINE_LIFTING only.';

-- -----------------------------------------------------------------------------
-- Urgency
-- -----------------------------------------------------------------------------

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_type
        WHERE typname = 'packers_movers_urgency'
    ) THEN
        CREATE TYPE packers_movers_urgency AS ENUM (
            'THIS_WEEK',
            'NEXT_2_WEEKS',
            'FLEXIBLE'
        );
    END IF;
END $$;

COMMENT ON TYPE packers_movers_urgency IS
'How soon the requester needs the lift/move done.';

-- =============================================================================
-- packers_movers_requirements changes
-- =============================================================================

ALTER TABLE packers_movers_requirements
ADD COLUMN quantity INTEGER NOT NULL DEFAULT 1
    CHECK (quantity > 0),
ADD COLUMN approximate_weight NUMERIC(10,2)
    CHECK (approximate_weight IS NULL OR approximate_weight > 0),
ADD COLUMN weight_unit packers_movers_weight_unit,
ADD COLUMN urgency packers_movers_urgency;

COMMENT ON COLUMN packers_movers_requirements.quantity IS
'Number of machines covered by this requirement (also used by SHOP_LIFTING, e.g. machines inside the shop being relocated).';

-- Weight only applies when there's an actual machine to weigh.
ALTER TABLE packers_movers_requirements
ADD CONSTRAINT chk_packers_movers_weight_scoped
CHECK (
    request_type = 'MACHINE_LIFTING'
    OR (approximate_weight IS NULL AND weight_unit IS NULL)
);

-- approximate_weight and weight_unit are set together, or not at all.
ALTER TABLE packers_movers_requirements
ADD CONSTRAINT chk_packers_movers_weight_unit_pair
CHECK ((approximate_weight IS NULL) = (weight_unit IS NULL));

COMMIT;
