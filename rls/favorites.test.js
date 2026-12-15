import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { anonClient, serviceRoleClient, signInClient } from './helpers/clients.js'
import { testUsers } from './helpers/testUsers.js'
import { ready } from './helpers/ready.js'
import { testTitle } from '../e2e/helpers/testData.js'

describe.skipIf(!ready)('favorites RLS', () => {
  let user1, user2, admin, categoryId, activeListingId, inactiveListingId, favoriteId

  beforeAll(async () => {
    user1 = await signInClient(testUsers.primary.email, testUsers.primary.password)
    user2 = await signInClient(testUsers.secondary.email, testUsers.secondary.password)
    admin = serviceRoleClient()

    const { data: categories, error } = await user1.client
      .from('machine_categories')
      .select('id')
      .limit(1)
    if (error || !categories?.length) {
      throw new Error('RLS test setup: no machine_categories row found to reference')
    }
    categoryId = categories[0].id

    // The INACTIVE fixture goes in via the service role. No SELECT policy lets
    // even the owner read back an inactive listing, so a user-client
    // insert().select() of one is rejected by RLS.
    const insertListing = async (suffix, status) => {
      const client = status === 'ACTIVE' ? user1.client : admin
      const { data, error: listingError } = await client
        .from('marketplace_listings')
        .insert({
          profile_id: user1.userId,
          machine_category_id: categoryId,
          intent: 'SELL',
          title: testTitle(`rls-favorite-${suffix}`),
          status,
        })
        .select()
        .single()
      if (listingError) throw listingError
      return data.id
    }

    activeListingId = await insertListing('active', 'ACTIVE')
    inactiveListingId = await insertListing('inactive', 'INACTIVE')

    const { data: favorite, error: favoriteError } = await user2.client
      .from('favorites')
      .insert({ profile_id: user2.userId, marketplace_listing_id: activeListingId })
      .select()
      .single()
    if (favoriteError) throw favoriteError
    favoriteId = favorite.id
  })

  afterAll(async () => {
    if (favoriteId) await admin.from('favorites').delete().eq('id', favoriteId)
    if (activeListingId) await admin.from('marketplace_listings').delete().eq('id', activeListingId)
    if (inactiveListingId) await admin.from('marketplace_listings').delete().eq('id', inactiveListingId)
  })

  it('lets the owner see their favorite', async () => {
    const { data } = await user2.client.from('favorites').select('id').eq('id', favoriteId)
    expect(data).toHaveLength(1)
  })

  it("hides a user's favorites from other users, including the listing owner", async () => {
    const { data, error } = await user1.client.from('favorites').select('id').eq('id', favoriteId)
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('blocks anonymous reads', async () => {
    const { data, error } = await anonClient().from('favorites').select('id').eq('id', favoriteId)
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('blocks saving a favorite on behalf of another user', async () => {
    const { error } = await user1.client
      .from('favorites')
      .insert({ profile_id: user2.userId, marketplace_listing_id: activeListingId })
    expect(error).not.toBeNull()
  })

  it("blocks saving a listing the user can't see (inactive, not theirs)", async () => {
    const { error } = await user2.client
      .from('favorites')
      .insert({ profile_id: user2.userId, marketplace_listing_id: inactiveListingId })
    expect(error).not.toBeNull()
  })

  it('rejects a duplicate favorite for the same listing', async () => {
    const { error } = await user2.client
      .from('favorites')
      .insert({ profile_id: user2.userId, marketplace_listing_id: activeListingId })
    expect(error).not.toBeNull()
    expect(error.code).toBe('23505')
  })

  it('rejects a favorite with no reference set', async () => {
    const { error } = await user2.client.from('favorites').insert({ profile_id: user2.userId })
    expect(error).not.toBeNull()
  })

  it("blocks another user from deleting someone else's favorite", async () => {
    const { data, error } = await user1.client.from('favorites').delete().eq('id', favoriteId).select()
    expect(error).toBeNull()
    expect(data).toEqual([])

    const { data: check } = await admin.from('favorites').select('id').eq('id', favoriteId)
    expect(check).toHaveLength(1)
  })

  it('cascades the favorite away when the listing is deleted', async () => {
    const tempListingId = await (async () => {
      const { data, error } = await user1.client
        .from('marketplace_listings')
        .insert({
          profile_id: user1.userId,
          machine_category_id: categoryId,
          intent: 'SELL',
          title: testTitle('rls-favorite-cascade'),
          status: 'ACTIVE',
        })
        .select()
        .single()
      if (error) throw error
      return data.id
    })()

    const { data: fav, error } = await user2.client
      .from('favorites')
      .insert({ profile_id: user2.userId, marketplace_listing_id: tempListingId })
      .select()
      .single()
    expect(error).toBeNull()

    await admin.from('marketplace_listings').delete().eq('id', tempListingId)

    const { data: check } = await admin.from('favorites').select('id').eq('id', fav.id)
    expect(check).toEqual([])
  })

  it('lets the owner remove their own favorite', async () => {
    const { error } = await user2.client.from('favorites').delete().eq('id', favoriteId)
    expect(error).toBeNull()

    const { data: check } = await admin.from('favorites').select('id').eq('id', favoriteId)
    expect(check).toEqual([])
    favoriteId = null
  })
})
