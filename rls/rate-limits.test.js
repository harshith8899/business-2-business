import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { serviceRoleClient, signInClient } from './helpers/clients.js'
import { testUsers } from './helpers/testUsers.js'
import { ready } from './helpers/ready.js'
import { testTitle } from '../e2e/helpers/testData.js'

// Per-user write rate limits (supabase/migrations/20261224023206_rate_limit_user_writes.sql):
// enquiries 20/hour, marketplace_listings (and the other post tables) 10/day.
//
// The limit counts rows that already exist in the window, and the test users
// are shared with other suites, so each test first counts what the user
// already has and fills exactly up to the limit. Everything this file creates
// hangs off listings it creates, so deleting those listings at the end also
// deletes the enquiries (ON DELETE CASCADE).
const ENQUIRY_LIMIT = 20
const LISTING_LIMIT = 10
const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

describe.skipIf(!ready)('per-user write rate limits', () => {
  let user1, user2, admin, categoryId
  const createdListingIds = []

  const since = ms => new Date(Date.now() - ms).toISOString()

  const insertListing = (client, profileId, label, extra = {}) => client
    .from('marketplace_listings')
    .insert({
      profile_id: profileId,
      machine_category_id: categoryId,
      intent: 'SELL',
      title: testTitle(label),
      status: 'ACTIVE',
      ...extra
    })
    .select('id, created_at')
    .single()

  const track = result => {
    if (result.data?.id) createdListingIds.push(result.data.id)
    return result
  }

  const countRows = async (table, ownerColumn, ownerId, windowMs) => {
    const { count, error } = await admin
      .from(table)
      .select('id', { count: 'exact', head: true })
      .eq(ownerColumn, ownerId)
      .gt('created_at', since(windowMs))
    if (error) throw error
    return count
  }

  const expectRateLimited = (result, messagePattern) => {
    expect(result.data).toBeNull()
    expect(result.status).toBe(429)
    expect(result.error?.code).toBe('PT429')
    expect(result.error?.message).toMatch(messagePattern)
  }

  beforeAll(async () => {
    user1 = await signInClient(testUsers.primary.email, testUsers.primary.password)
    user2 = await signInClient(testUsers.secondary.email, testUsers.secondary.password)
    admin = serviceRoleClient()

    const { data: categories, error } = await user1.client.from('machine_categories').select('id').limit(1)
    if (error || !categories?.length) throw new Error('rate-limit test setup: no machine_categories row found')
    categoryId = categories[0].id
  })

  afterAll(async () => {
    // Make sure user1 never stays an admin, then remove everything created here.
    if (admin && user1) await admin.from('profiles').update({ is_admin: false }).eq('id', user1.userId)
    if (createdListingIds.length) {
      await admin.from('marketplace_listings').delete().in('id', createdListingIds)
    }
  })

  it('stamps created_at with the server time, so a row can\'t be backdated out of the window', async () => {
    const result = track(await insertListing(user1.client, user1.userId, 'rate-limit-backdate', {
      created_at: '2000-01-01T00:00:00Z'
    }))
    expect(result.error).toBeNull()
    expect(Date.now() - new Date(result.data.created_at).getTime()).toBeLessThan(10 * 60 * 1000)
  })

  it(`blocks the ${LISTING_LIMIT + 1}th listing a user creates in a day with HTTP 429`, async () => {
    const existing = await countRows('marketplace_listings', 'profile_id', user1.userId, DAY_MS)
    for (let i = existing; i < LISTING_LIMIT; i++) {
      const ok = track(await insertListing(user1.client, user1.userId, `rate-limit-listing-${i}`))
      expect(ok.error).toBeNull()
    }

    const blocked = track(await insertListing(user1.client, user1.userId, 'rate-limit-listing-over'))
    expectRateLimited(blocked, /posted a lot today/)
  })

  it('does not limit admins', async () => {
    const { error: promoteError } = await admin.from('profiles').update({ is_admin: true }).eq('id', user1.userId)
    expect(promoteError).toBeNull()
    try {
      const result = track(await insertListing(user1.client, user1.userId, 'rate-limit-admin'))
      expect(result.error).toBeNull()
    } finally {
      await admin.from('profiles').update({ is_admin: false }).eq('id', user1.userId)
    }
  })

  it(`blocks the ${ENQUIRY_LIMIT + 1}th enquiry a user sends in an hour, but not service-role writes`, async () => {
    // A target listing for user2's enquiries. Created by the service role,
    // because user1 is at its own listing limit after the test above.
    const target = track(await insertListing(admin, user1.userId, 'rate-limit-enquiry-target'))
    expect(target.error).toBeNull()

    const sendEnquiry = (client, i) => client
      .from('enquiries')
      .insert({
        from_profile_id: user2.userId,
        to_profile_id: user1.userId,
        marketplace_listing_id: target.data.id,
        message: testTitle(`rate-limit-enquiry-${i}`)
      })
      .select('id')
      .single()

    const existing = await countRows('enquiries', 'from_profile_id', user2.userId, HOUR_MS)
    for (let i = existing; i < ENQUIRY_LIMIT; i++) {
      const ok = await sendEnquiry(user2.client, i)
      expect(ok.error).toBeNull()
    }

    expectRateLimited(await sendEnquiry(user2.client, 'over'), /lot of enquiries/)

    // Writes without a user JWT (migrations, seeds, fixtures) are exempt.
    const serviceWrite = await sendEnquiry(admin, 'service-role')
    expect(serviceWrite.error).toBeNull()
  })
})
