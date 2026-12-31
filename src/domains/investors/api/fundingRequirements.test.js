import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../../test/mockSupabaseQuery'

vi.mock('../../../lib/supabase', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() }
}))

import { supabase } from '../../../lib/supabase'
import { getFundingRequirements, getFundingRequirement, createFundingRequirement } from './fundingRequirements'

// fundingRequirements.js is a thin createRequirementApi wrapper with no
// filters beyond the factory's search (see its own doc comment) — these
// tests exercise that wiring through the public functions this module
// actually exports, rather than re-testing the factory in isolation.
describe('getFundingRequirements', () => {
  beforeEach(() => {
    supabase.from.mockReset()
  })

  it('queries funding_requirements, filtered to ACTIVE and newest first', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getFundingRequirements()

    expect(supabase.from).toHaveBeenCalledWith('funding_requirements')
    expect(builder.__calls).toContainEqual(['eq', 'status', 'ACTIVE'])
    expect(builder.__calls).toContainEqual(['order', 'created_at', { ascending: false }])
  })

  it('searches through search_funding_requirements() with sanitised words and keeps its ranking', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.rpc.mockReturnValue(builder)

    await getFundingRequirements({ search: 'cnc,unit(expansion)' })

    expect(supabase.from).not.toHaveBeenCalled()
    expect(supabase.rpc).toHaveBeenCalledWith('search_funding_requirements', { p_tokens: ['cnc', 'unit', 'expansion'] }, undefined)
    // Best match first comes from the function; a created_at order would undo it.
    expect(builder.__calls.some(([method]) => method === 'order')).toBe(false)
  })

  it('excludes the caller\'s own profile when excludeProfileId is given', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getFundingRequirements({ excludeProfileId: 'profile-1' })

    expect(builder.__calls).toContainEqual(['neq', 'profile_id', 'profile-1'])
  })
})

describe('getFundingRequirement', () => {
  beforeEach(() => {
    supabase.from.mockReset()
  })

  it('fetches a single requirement by id with the poster profile embedded', async () => {
    const builder = createQueryBuilder({ data: { id: 'req-1' }, error: null })
    supabase.from.mockReturnValue(builder)

    const result = await getFundingRequirement('req-1')

    expect(builder.__calls).toContainEqual(['eq', 'id', 'req-1'])
    expect(builder.__calls.some(([method]) => method === 'single')).toBe(true)
    expect(result).toEqual({ id: 'req-1' })
  })
})

describe('createFundingRequirement', () => {
  beforeEach(() => {
    supabase.from.mockReset()
  })

  it('inserts the given data and returns the created row', async () => {
    const builder = createQueryBuilder({ data: { id: 'new-req' }, error: null })
    supabase.from.mockReturnValue(builder)

    const result = await createFundingRequirement({ title: 'CNC unit expansion', profile_id: 'profile-1' })

    expect(builder.__calls).toContainEqual(['insert', [{ title: 'CNC unit expansion', profile_id: 'profile-1' }]])
    expect(result).toEqual({ id: 'new-req' })
  })
})
