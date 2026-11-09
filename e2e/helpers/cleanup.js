import { createClient } from '@supabase/supabase-js'
import { TEST_PREFIX } from './testData.js'

// Node-only helper — never imported by app/browser code, so a service-role
// key here never risks reaching the client bundle. Mirrors rls/helpers/clients.js.
const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

export function hasServiceRole() {
  return Boolean(SUPABASE_URL && SERVICE_ROLE_KEY)
}

function serviceRoleClient() {
  return createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false }
  })
}

/**
 * Deletes every row in `table` whose `column` starts with the e2e test
 * prefix — call from a spec's afterEach/afterAll so runs stop accumulating
 * rows in the live Supabase project this suite runs against. No-ops when
 * the service-role key isn't configured (same skip-not-fail pattern as the
 * rest of this suite's auth-dependent tests), so it's always safe to call.
 */
export async function cleanupTestRows(table, column = 'title') {
  if (!hasServiceRole()) return
  await serviceRoleClient().from(table).delete().like(column, `${TEST_PREFIX}%`)
}
