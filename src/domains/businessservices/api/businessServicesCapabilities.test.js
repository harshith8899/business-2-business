import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../../test/mockSupabaseQuery'

vi.mock('../../../lib/supabase', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() }
}))

import { supabase } from '../../../lib/supabase'
import { getBusinessServiceProviders } from './businessServicesCapabilities'

describe('getBusinessServiceProviders', () => {
  beforeEach(() => {
    supabase.from.mockReset()
  })

  it('always filters to active providers ordered newest first', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getBusinessServiceProviders()

    expect(supabase.from).toHaveBeenCalledWith('business_service_capabilities')
    expect(builder.__calls).toContainEqual(['eq', 'is_active', true])
    expect(builder.__calls).toContainEqual(['order', 'created_at', { ascending: false }])
    expect(builder.__calls.some(([method]) => method === 'contains')).toBe(false)
  })

  it('narrows to providers offering the given service type via contains', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getBusinessServiceProviders({ serviceType: 'Audit' })

    expect(builder.__calls).toContainEqual(['contains', 'service_types', ['Audit']])
  })

  it('applies a city filter only when provided', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getBusinessServiceProviders({ city: 'Chennai' })

    expect(builder.__calls).toContainEqual(['ilike', 'city', '%Chennai%'])
  })

  it('excludes the caller\'s own profile when excludeProfileId is given', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getBusinessServiceProviders({ excludeProfileId: 'profile-1' })

    expect(builder.__calls).toContainEqual(['neq', 'profile_id', 'profile-1'])
  })

  it('searches through search_business_service_capabilities() with sanitised words and keeps its ranking', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.rpc.mockReturnValue(builder)

    await getBusinessServiceProviders({ search: 'audit,tax(gst)' })

    expect(supabase.from).not.toHaveBeenCalled()
    expect(supabase.rpc).toHaveBeenCalledWith('search_business_service_capabilities', { p_tokens: ['audit', 'tax', 'gst'] }, undefined)
    // Best match first comes from the function; a created_at order would undo it.
    expect(builder.__calls.some(([method]) => method === 'order')).toBe(false)
  })

  it('applies the requested page via range()', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getBusinessServiceProviders({ limit: 20, offset: 40 })

    expect(builder.__calls).toContainEqual(['range', 40, 59])
  })

  it('throws the Supabase error instead of returning it', async () => {
    supabase.from.mockReturnValue(createQueryBuilder({ data: null, error: new Error('query failed') }))

    await expect(getBusinessServiceProviders()).rejects.toThrow('query failed')
  })
})
