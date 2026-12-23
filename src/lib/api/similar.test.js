import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../test/mockSupabaseQuery'

vi.mock('../supabase', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() }
}))

vi.mock('./categories', async (importOriginal) => ({
  ...(await importOriginal()),
  getMachineCategories: vi.fn()
}))

import { supabase } from '../supabase'
import { getMachineCategories } from './categories'
import { createRequirementApi } from './createRequirementApi'
import { createCapabilityApi } from './createCapabilityApi'
import { getSimilarInvestors } from '../../domains/investors/api/investorCapabilities'
import { getSimilarBusinessServiceRequirements } from '../../domains/businessservices/api/businessServicesRequirements'

const CATEGORIES = [
  { id: 'cnc', parent_id: null },
  { id: 'cnc-lathe', parent_id: 'cnc' },
  { id: 'cnc-mill', parent_id: 'cnc' },
  { id: 'welding', parent_id: null }
]

const requirements = createRequirementApi({ table: 'service_requirements', summarySelect: 'id', detailSelect: 'id' })
const providers = createCapabilityApi({ table: 'service_capabilities', categoryTable: 'service_capability_categories', fkConstraint: 'fk', fields: 'profile_id', toRow: x => x })

beforeEach(() => {
  supabase.from.mockReset()
  getMachineCategories.mockReset().mockResolvedValue(CATEGORIES)
})

describe('requirement getSimilar', () => {
  it('narrows to the category family, excludes the item and the viewer, then tops up without duplicates', async () => {
    const family = createQueryBuilder({ data: [{ id: 'r2' }], error: null })
    const recent = createQueryBuilder({ data: [{ id: 'r2' }, { id: 'r3' }, { id: 'r4' }], error: null })
    supabase.from.mockReturnValueOnce(family).mockReturnValueOnce(recent)

    const result = await requirements.getSimilar({ id: 'r1', machine_category_id: 'cnc-lathe' }, { excludeProfileId: 'me' })

    expect(result.map(r => r.id)).toEqual(['r2', 'r3', 'r4'])
    expect(family.__calls).toContainEqual(['in', 'machine_category_id', ['cnc', 'cnc-lathe', 'cnc-mill']])
    expect(family.__calls).toContainEqual(['eq', 'status', 'ACTIVE'])
    expect(family.__calls).toContainEqual(['neq', 'id', 'r1'])
    expect(family.__calls).toContainEqual(['neq', 'profile_id', 'me'])
  })

  it('shows the newest others when the item has no category', async () => {
    supabase.from.mockReturnValue(createQueryBuilder({ data: [{ id: 'x' }], error: null }))

    const result = await requirements.getSimilar({ id: 'r1' })

    expect(result.map(r => r.id)).toEqual(['x'])
    expect(supabase.from).toHaveBeenCalledTimes(1)
    expect(getMachineCategories).not.toHaveBeenCalled()
  })

  it('uses similarBy instead of categories where the table has none (business: same service type)', async () => {
    const narrowed = createQueryBuilder({ data: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], error: null })
    supabase.from.mockReturnValue(narrowed)

    await getSimilarBusinessServiceRequirements({ id: 'r1', service_type: 'GST' })

    expect(narrowed.__calls).toContainEqual(['eq', 'service_type', 'GST'])
    expect(getMachineCategories).not.toHaveBeenCalled()
  })
})

describe('capability getSimilar', () => {
  it('matches profiles in any of the item\'s category families through the join table, never the profile itself', async () => {
    const family = createQueryBuilder({ data: [{ profile_id: 'p2' }, { profile_id: 'p3' }, { profile_id: 'p4' }], error: null })
    supabase.from.mockReturnValue(family)

    const result = await providers.getSimilar({
      profile_id: 'p1',
      service_capability_categories: [{ machine_category_id: 'cnc-mill' }, { machine_category_id: 'welding' }]
    })

    expect(result.map(r => r.profile_id)).toEqual(['p2', 'p3', 'p4'])
    expect(family.__calls).toContainEqual(['in', 'service_capability_categories.machine_category_id', ['cnc', 'cnc-lathe', 'cnc-mill', 'welding']])
    expect(family.__calls).toContainEqual(['neq', 'profile_id', 'p1'])
    expect(family.__calls[0][1]).toContain('service_capability_categories!inner')
  })

  it('tops up from all providers (no inner join) when the family is thin', async () => {
    const family = createQueryBuilder({ data: [], error: null })
    const recent = createQueryBuilder({ data: [{ profile_id: 'p9' }], error: null })
    supabase.from.mockReturnValueOnce(family).mockReturnValueOnce(recent)

    const result = await providers.getSimilar({ profile_id: 'p1', service_capability_categories: [{ machine_category_id: 'welding' }] })

    expect(result.map(r => r.profile_id)).toEqual(['p9'])
    expect(recent.__calls[0][1]).not.toContain('!inner')
  })
})

describe('getSimilarInvestors', () => {
  it('prefers investors sharing a sector', async () => {
    const narrowed = createQueryBuilder({ data: [{ profile_id: 'a' }, { profile_id: 'b' }, { profile_id: 'c' }], error: null })
    supabase.from.mockReturnValue(narrowed)

    await getSimilarInvestors({ profile_id: 'me-not', sectors: ['Manufacturing'] })

    expect(narrowed.__calls).toContainEqual(['overlaps', 'sectors', ['Manufacturing']])
    expect(narrowed.__calls).toContainEqual(['neq', 'profile_id', 'me-not'])
  })
})
