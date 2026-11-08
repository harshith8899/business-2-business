-- =============================================================================
-- Migration: 036_seed_investors_mock_data.sql
-- Description:
--   Seeds mock Investors data (issue #64's "Polish" checklist) so the
--   section isn't empty in dev/demo, following
--   027_seed_new_features_mock_data.sql's pattern: one new mock auth.user +
--   profile for the investor persona, and a funding requirement posted by
--   an existing mock profile from 016_seed_mock_data.sql.
--
--   Depends on 016_seed_mock_data.sql (reused profile id) and
--   033_investors.sql (investor_capabilities / funding_requirements tables).
-- =============================================================================

BEGIN;

-- =============================================================================
-- Mock auth.user + profile stub for 1 investor
-- =============================================================================

INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
VALUES
    ('00000000-0000-0000-0000-000000000000', '4dd97579-9dc8-4f7e-b320-bc838b279b25', 'authenticated', 'authenticated',
     'mock+southindiagrowthpartners@example.com', NULL, NOW(),
     '', '', '', '', '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"South India Growth Partners"}'::jsonb, NOW(), NOW());

UPDATE profiles SET company_name = 'South India Growth Partners', city = 'Bangalore', state = 'Karnataka',
    about = 'Early-stage investor backing manufacturing and engineering businesses across South India. Typically invest in running units looking to expand capacity.',
    website = NULL, interests = '{}', onboarded_at = NOW()
    WHERE id = '4dd97579-9dc8-4f7e-b320-bc838b279b25';

-- =============================================================================
-- Investor capability (profile)
-- =============================================================================

INSERT INTO investor_capabilities (profile_id, title, description, sectors, city, state, is_active)
VALUES
    ('4dd97579-9dc8-4f7e-b320-bc838b279b25', 'South India Growth Partners',
     'We back manufacturing and engineering businesses across South India, usually at the expansion stage. Open to equity or structured debt depending on the project.',
     ARRAY['Manufacturing', 'Engineering & Machinery'], 'Bangalore', 'Karnataka', TRUE);

-- =============================================================================
-- Funding requirement (posted by an existing mock profile)
-- =============================================================================

INSERT INTO funding_requirements (id, profile_id, title, description, city, state, status)
VALUES
    ('7d44e8e2-ba77-46ce-b5e4-84e50e4aff9f', '067559e3-7a50-40b7-b008-08989f5a59ca',
     'Seeking Funding to Expand CNC Machining Capacity',
     'Running a profitable CNC machining unit in Peenya for 8 years, looking to add 2 more machines and a second shift to meet growing order volume. Need around ₹40 lakh in growth capital. Happy to share financials with serious investors.',
     'Bangalore', 'Karnataka', 'ACTIVE');

COMMIT;
