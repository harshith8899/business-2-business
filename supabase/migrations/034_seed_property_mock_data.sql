-- =============================================================================
-- Migration: 034_seed_property_mock_data.sql
-- Description:
--   Seeds mock Property-section listings (issue #59's "Polish" checklist)
--   so the section isn't empty in dev/demo, following
--   027_seed_new_features_mock_data.sql's pattern: no new auth.users/profile
--   rows, just reuse 016_seed_mock_data.sql's existing mock profiles since
--   posting a Property listing/requirement doesn't need a dedicated persona.
--
--   Depends on 016_seed_mock_data.sql (profile ids) and
--   031_marketplace_property_fields.sql (section/deal_type/property_type
--   columns + chk_marketplace_property_fields_scoped).
-- =============================================================================

BEGIN;

INSERT INTO marketplace_listings (
    id, profile_id, machine_category_id, intent, section, title, description,
    condition, price, quantity, city, state, status, deal_type, property_type, area_sqft
)
VALUES
    ('134e4e33-0671-4f28-b02d-6ef0fc60aa14', '067559e3-7a50-40b7-b008-08989f5a59ca',
     NULL, 'SELL', 'PROPERTY', 'Industrial Shed for Rent – Peenya Industrial Area',
     '5,000 sq ft industrial shed with 3-phase power connection, 20 ft ceiling height, and loading dock. Suitable for light manufacturing or warehousing. Near Peenya Metro Station.',
     NULL, 65000.00, 1, 'Bangalore', 'Karnataka', 'ACTIVE', 'RENT', 'Industrial Shed', 5000),
    ('0a5c7fb3-ee89-4a26-bc67-1eeae8abe763', '7d9b22c7-7f18-4fcf-9fdf-cb2a45bd97af',
     NULL, 'SELL', 'PROPERTY', 'Warehouse for Sale – Yeshwanthpur',
     '12,000 sq ft warehouse with office space, compound wall, and 24x7 security. Clear title, ready to move in. Close to NH44 for easy logistics access.',
     NULL, 18500000.00, 1, 'Bangalore', 'Karnataka', 'ACTIVE', 'SALE', 'Warehouse', 12000),
    ('19bde6d5-87ef-475b-8cff-bd4164b20a26', '5919feae-818f-4502-8c4c-11e87145bc2f',
     NULL, 'REQUIREMENT', 'PROPERTY', 'Looking for Godown on Rent – Bommasandra',
     'Need a 3,000-4,000 sq ft godown for raw material and finished goods storage, preferably with easy truck access. Bommasandra or nearby industrial areas preferred.',
     NULL, 30000.00, 1, 'Bangalore', 'Karnataka', 'ACTIVE', 'RENT', 'Godown', 4000);

COMMIT;
