import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../test/mockSupabaseQuery'

vi.mock('../supabase', () => ({
  supabase: { from: vi.fn() }
}))

import { supabase } from '../supabase'
import {
  getFavoriteListingIds,
  getFavoriteListings,
  addFavoriteListing,
  removeFavoriteListing
} from './favorites'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('getFavoriteListingIds', () => {
  it("returns the user's saved listing ids", async () => {
    const builder = createQueryBuilder({
      data: [{ marketplace_listing_id: 'l1' }, { marketplace_listing_id: 'l2' }],
      error: null
    })
    supabase.from.mockReturnValue(builder)

    await expect(getFavoriteListingIds('user-1')).resolves.toEqual(['l1', 'l2'])
    expect(supabase.from).toHaveBeenCalledWith('favorites')
    expect(builder.__calls).toContainEqual(['eq', 'profile_id', 'user-1'])
  })

  it('throws on error', async () => {
    supabase.from.mockReturnValue(createQueryBuilder({ data: null, error: new Error('boom') }))
    await expect(getFavoriteListingIds('user-1')).rejects.toThrow('boom')
  })
})

describe('getFavoriteListings', () => {
  it('unwraps listings newest-first and drops hidden or inactive ones', async () => {
    const builder = createQueryBuilder({
      data: [
        { id: 'f1', marketplace_listing: { id: 'l1', status: 'ACTIVE' } },
        { id: 'f2', marketplace_listing: null },
        { id: 'f3', marketplace_listing: { id: 'l3', status: 'INACTIVE' } }
      ],
      error: null
    })
    supabase.from.mockReturnValue(builder)

    await expect(getFavoriteListings('user-1')).resolves.toEqual([{ id: 'l1', status: 'ACTIVE' }])
    expect(builder.__calls).toContainEqual(['order', 'created_at', { ascending: false }])
  })
})

describe('addFavoriteListing', () => {
  it('inserts a favorite for the user', async () => {
    const builder = createQueryBuilder({ data: null, error: null })
    supabase.from.mockReturnValue(builder)

    await addFavoriteListing('user-1', 'l1')
    expect(builder.insert).toHaveBeenCalledWith({ profile_id: 'user-1', marketplace_listing_id: 'l1' })
  })

  it('treats an already-saved listing (unique violation) as success', async () => {
    supabase.from.mockReturnValue(createQueryBuilder({ data: null, error: { code: '23505', message: 'duplicate' } }))
    await expect(addFavoriteListing('user-1', 'l1')).resolves.toBeUndefined()
  })

  it('throws on any other error', async () => {
    supabase.from.mockReturnValue(createQueryBuilder({ data: null, error: { code: '42501', message: 'rls' } }))
    await expect(addFavoriteListing('user-1', 'l1')).rejects.toEqual({ code: '42501', message: 'rls' })
  })
})

describe('removeFavoriteListing', () => {
  it("deletes only that user's favorite for the listing", async () => {
    const builder = createQueryBuilder({ data: null, error: null })
    supabase.from.mockReturnValue(builder)

    await removeFavoriteListing('user-1', 'l1')
    expect(builder.delete).toHaveBeenCalled()
    expect(builder.__calls).toContainEqual(['eq', 'profile_id', 'user-1'])
    expect(builder.__calls).toContainEqual(['eq', 'marketplace_listing_id', 'l1'])
  })
})
