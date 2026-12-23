import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../test/mockSupabaseQuery'

vi.mock('../supabase', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() }
}))

import { supabase } from '../supabase'
import { fromWithSearch } from './searchSource'

describe('fromWithSearch', () => {
  beforeEach(() => {
    supabase.from.mockReset()
    supabase.rpc.mockReset()
  })

  it('reads the table directly when there is no search', () => {
    const builder = createQueryBuilder()
    supabase.from.mockReturnValue(builder)

    const { ranked } = fromWithSearch('job_posts', 'id, title', undefined)

    expect(ranked).toBe(false)
    expect(supabase.from).toHaveBeenCalledWith('job_posts')
    expect(builder.__calls).toEqual([['select', 'id, title', undefined]])
  })

  it('treats a search with no usable words like no search', () => {
    supabase.from.mockReturnValue(createQueryBuilder())
    expect(fromWithSearch('job_posts', 'id', 'a ,').ranked).toBe(false)
    expect(supabase.rpc).not.toHaveBeenCalled()
  })

  it('starts from search_<table>() with the normalised words, and passes count and categories', () => {
    const builder = createQueryBuilder()
    supabase.rpc.mockReturnValue(builder)

    const { ranked } = fromWithSearch('marketplace_listings', 'id', 'Used CNC Lathes', { count: 'exact', categoryIds: ['c1'] })

    expect(ranked).toBe(true)
    expect(supabase.rpc).toHaveBeenCalledWith('search_marketplace_listings', { p_tokens: ['cnc', 'lathe'], p_category_ids: ['c1'] }, { count: 'exact' })
    expect(builder.__calls).toEqual([['select', 'id']])
  })

  it('leaves out an empty category list', () => {
    supabase.rpc.mockReturnValue(createQueryBuilder())
    fromWithSearch('service_requirements', 'id', 'spindle', { categoryIds: [] })
    expect(supabase.rpc).toHaveBeenCalledWith('search_service_requirements', { p_tokens: ['spindle'] }, undefined)
  })
})
