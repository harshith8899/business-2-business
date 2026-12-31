import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../../test/mockSupabaseQuery'

vi.mock('../../../lib/supabase', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() }
}))

import { supabase } from '../../../lib/supabase'
import { getInvestors } from './investorCapabilities'

describe('getInvestors', () => {
  beforeEach(() => {
    supabase.from.mockReset()
  })

  it('always filters to active investors ordered newest first', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getInvestors()

    expect(supabase.from).toHaveBeenCalledWith('investor_capabilities')
    expect(builder.__calls).toContainEqual(['eq', 'is_active', true])
    expect(builder.__calls).toContainEqual(['order', 'created_at', { ascending: false }])
    expect(builder.__calls.some(([method]) => method === 'contains')).toBe(false)
  })

  it('narrows to investors covering the given sector via contains', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getInvestors({ sector: 'Manufacturing' })

    expect(builder.__calls).toContainEqual(['contains', 'sectors', ['Manufacturing']])
  })

  it('applies a city filter only when provided', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getInvestors({ city: 'Pune' })

    expect(builder.__calls).toContainEqual(['ilike', 'city', '%Pune%'])
  })

  it('excludes the caller\'s own profile when excludeProfileId is given', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getInvestors({ excludeProfileId: 'profile-1' })

    expect(builder.__calls).toContainEqual(['neq', 'profile_id', 'profile-1'])
  })

  it('searches through search_investor_capabilities() with sanitised words and keeps its ranking', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.rpc.mockReturnValue(builder)

    await getInvestors({ search: 'manufacturing,export(trade)' })

    expect(supabase.from).not.toHaveBeenCalled()
    expect(supabase.rpc).toHaveBeenCalledWith('search_investor_capabilities', { p_tokens: ['manufacturing', 'export', 'trade'] }, undefined)
    // Best match first comes from the function; a created_at order would undo it.
    expect(builder.__calls.some(([method]) => method === 'order')).toBe(false)
  })

  it('applies the requested page via range()', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getInvestors({ limit: 20, offset: 40 })

    expect(builder.__calls).toContainEqual(['range', 40, 59])
  })

  it('throws the Supabase error instead of returning it', async () => {
    supabase.from.mockReturnValue(createQueryBuilder({ data: null, error: new Error('query failed') }))

    await expect(getInvestors()).rejects.toThrow('query failed')
  })
})
