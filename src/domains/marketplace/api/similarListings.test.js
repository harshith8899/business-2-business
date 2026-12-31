import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../../test/mockSupabaseQuery'

vi.mock('../../../lib/supabase', () => ({
  supabase: { from: vi.fn() }
}))

vi.mock('../../../lib/api/categories', async (importOriginal) => ({
  ...(await importOriginal()),
  getMachineCategories: vi.fn()
}))

import { supabase } from '../../../lib/supabase'
import { getMachineCategories } from '../../../lib/api/categories'
import { getSimilarListings } from './listings'

const CATEGORIES = [
  { id: 'cnc', parent_id: null },
  { id: 'cnc-lathe', parent_id: 'cnc' },
  { id: 'cnc-mill', parent_id: 'cnc' },
  { id: 'welding', parent_id: null }
]

const LATHE = { id: 'L1', intent: 'SELL', section: 'MACHINERY', machine_category_id: 'cnc-lathe' }

describe('getSimilarListings', () => {
  beforeEach(() => {
    supabase.from.mockReset()
    getMachineCategories.mockReset().mockResolvedValue(CATEGORIES)
  })

  it('matches the whole category family, same intent and section, without the listing itself or the viewer', async () => {
    const family = createQueryBuilder({ data: [], error: null })
    const section = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValueOnce(family).mockReturnValueOnce(section)

    await getSimilarListings(LATHE, { excludeProfileId: 'me' })

    expect(family.__calls).toContainEqual(['in', 'machine_category_id', ['cnc', 'cnc-lathe', 'cnc-mill']])
    expect(family.__calls).toContainEqual(['eq', 'status', 'ACTIVE'])
    expect(family.__calls).toContainEqual(['eq', 'intent', 'SELL'])
    expect(family.__calls).toContainEqual(['eq', 'section', 'MACHINERY'])
    expect(family.__calls).toContainEqual(['neq', 'id', 'L1'])
    expect(family.__calls).toContainEqual(['neq', 'profile_id', 'me'])
  })

  it('puts the same sub-category first, then tops up from the section without duplicates', async () => {
    const family = createQueryBuilder({ data: [{ id: 'm1', machine_category_id: 'cnc-mill' }, { id: 'l2', machine_category_id: 'cnc-lathe' }], error: null })
    const section = createQueryBuilder({ data: [{ id: 'l2', machine_category_id: 'cnc-lathe' }, { id: 'w1', machine_category_id: 'welding' }], error: null })
    supabase.from.mockReturnValueOnce(family).mockReturnValueOnce(section)

    const result = await getSimilarListings(LATHE)

    expect(result.map(r => r.id)).toEqual(['l2', 'm1', 'w1'])
  })

  it('skips the top-up query when the family already fills the strip', async () => {
    const family = createQueryBuilder({ data: [{ id: 'a' }, { id: 'b' }], error: null })
    supabase.from.mockReturnValueOnce(family)

    const result = await getSimilarListings(LATHE, { limit: 2 })

    expect(result).toHaveLength(2)
    expect(supabase.from).toHaveBeenCalledTimes(1)
  })

  it('narrows scrap by material and property by property type', async () => {
    const scrap = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(scrap)
    await getSimilarListings({ id: 'S1', intent: 'SELL', section: 'SCRAP', material_type: 'Copper' })
    expect(scrap.__calls).toContainEqual(['eq', 'material_type', 'Copper'])

    const property = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(property)
    await getSimilarListings({ id: 'P1', intent: 'REQUIREMENT', section: 'PROPERTY', property_type: 'Shed' })
    expect(property.__calls).toContainEqual(['eq', 'property_type', 'Shed'])
  })

  it('falls back to the section alone when there is nothing to narrow by', async () => {
    const section = createQueryBuilder({ data: [{ id: 'x' }], error: null })
    supabase.from.mockReturnValue(section)

    const result = await getSimilarListings({ id: 'S2', intent: 'SELL', section: 'SCRAP' })

    expect(result.map(r => r.id)).toEqual(['x'])
    expect(supabase.from).toHaveBeenCalledTimes(1)
    expect(getMachineCategories).not.toHaveBeenCalled()
  })

  it('throws when the query fails so the caller can hide the strip', async () => {
    supabase.from.mockReturnValue(createQueryBuilder({ data: null, error: new Error('boom') }))
    await expect(getSimilarListings(LATHE)).rejects.toThrow('boom')
  })
})
