import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../../test/mockSupabaseQuery'

vi.mock('../../../lib/supabase', () => ({
  supabase: { from: vi.fn() }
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

  it('sanitizes the search term before building the or-filter', async () => {
    const builder = createQueryBuilder({ data: [], error: null })
    supabase.from.mockReturnValue(builder)

    await getBusinessServiceProviders({ search: 'audit,tax(gst)' })

    // Each word must match on its own (successive or-filters AND together).
    expect(builder.__calls).toContainEqual(['or', 'title.ilike.%audit%,description.ilike.%audit%'])
    expect(builder.__calls).toContainEqual(['or', 'title.ilike.%tax%,description.ilike.%tax%'])
    expect(builder.__calls).toContainEqual(['or', 'title.ilike.%gst%,description.ilike.%gst%'])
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
