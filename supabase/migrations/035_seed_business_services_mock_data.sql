-- =============================================================================
-- Migration: 035_seed_business_services_mock_data.sql
-- Description:
--   Seeds mock Business Services data (issue #61's "Polish" checklist) so
--   the section isn't empty in dev/demo, following
--   027_seed_new_features_mock_data.sql's pattern: one new mock auth.user +
--   profile for the provider persona, and a requirement posted by an
--   existing mock profile from 016_seed_mock_data.sql.
--
--   Depends on 016_seed_mock_data.sql (reused profile id) and
--   032_business_services.sql (business_service_capabilities /
--   business_service_requirements tables).
-- =============================================================================

BEGIN;

-- =============================================================================
-- Mock auth.user + profile stub for 1 Business Services provider
-- =============================================================================

INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
VALUES
    ('00000000-0000-0000-0000-000000000000', 'b46f7619-16d8-4a5c-9fe7-3d7169790534', 'authenticated', 'authenticated',
     'mock+chennaiexportconsultants@example.com', NULL, NOW(),
     '', '', '', '', '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Chennai Export Consultants"}'::jsonb, NOW(), NOW());

UPDATE profiles SET company_name = 'Chennai Export Consultants', city = 'Chennai', state = 'Tamil Nadu',
    about = 'Import-export documentation, customs liaison, and GST/tax advisory for manufacturing SMEs. 12+ years helping units across Tamil Nadu start exporting.',
    website = NULL, interests = '{}', onboarded_at = NOW()
    WHERE id = 'b46f7619-16d8-4a5c-9fe7-3d7169790534';

-- =============================================================================
-- Business Services capability (provider)
-- =============================================================================

INSERT INTO business_service_capabilities (profile_id, title, description, service_types, city, state, is_active)
VALUES
    ('b46f7619-16d8-4a5c-9fe7-3d7169790534', 'Chennai Export Consultants',
     'End-to-end import-export documentation, customs clearance liaison, and tax advisory for manufacturing SMEs looking to start or scale exports.',
     ARRAY['Import-Export Advice', 'Import-Export Services', 'Tax Services'], 'Chennai', 'Tamil Nadu', TRUE);

-- =============================================================================
-- Business Services requirement (posted by an existing mock profile)
-- =============================================================================

INSERT INTO business_service_requirements (id, profile_id, service_type, title, description, city, state, status)
VALUES
    ('25a8e781-f448-4618-899e-4c83659cd909', '7d9b22c7-7f18-4fcf-9fdf-cb2a45bd97af', 'Audit',
     'Need a Statutory Auditor for Annual Compliance',
     'Looking for a chartered accountant to handle our annual statutory audit and ROC filings for a mid-sized manufacturing unit in Bangalore. Prefer someone with experience auditing manufacturing SMEs.',
     'Bangalore', 'Karnataka', 'ACTIVE');

COMMIT;
