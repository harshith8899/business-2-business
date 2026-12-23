import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createQueryBuilder } from '../../test/mockSupabaseQuery'

vi.mock('../supabase', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() }
}))

import { supabase } from '../supabase'
import { runSearch } from './searchSource'

const OK = { data: [{ id: 1 }], error: null }
const MISSING = { data: null, error: { code: 'PGRST202', message: 'Could not find the function' } }

// What callers do: add a filter, order only when not ranked, run it.
const finish = (query, ranked) => {
  let q = query.eq('status', 'ACTIVE')
  if (!ranked) q = q.order('created_at', { ascending: false })
  return q
}

describe('runSearch', () => {
  beforeEach(() => {
    supabase.from.mockReset()
    supabase.rpc.mockReset()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it('reads the table, newest first, when there is no search', async () => {
    const builder = createQueryBuilder(OK)
    supabase.from.mockReturnValue(builder)

    const result = await runSearch({ table: 'job_posts', select: 'id' }, finish)

    expect(result).toEqual(OK)
    expect(supabase.rpc).not.toHaveBeenCalled()
    expect(builder.__calls).toContainEqual(['order', 'created_at', { ascending: false }])
  })

  it('treats a search with no usable words like no search', async () => {
    supabase.from.mockReturnValue(createQueryBuilder(OK))
    await runSearch({ table: 'job_posts', select: 'id', search: 'a ,' }, finish)
    expect(supabase.rpc).not.toHaveBeenCalled()
  })

  it('searches through search_<table>() with normalised words, unordered, passing count and categories', async () => {
    const builder = createQueryBuilder(OK)
    supabase.rpc.mockReturnValue(builder)

    const result = await runSearch({ table: 'marketplace_listings', select: 'id', search: 'Used CNC Lathes', count: 'exact', categoryIds: ['c1'] }, finish)

    expect(result).toEqual(OK)
    expect(supabase.rpc).toHaveBeenCalledWith('search_marketplace_listings', { p_tokens: ['cnc', 'lathe'], p_category_ids: ['c1'] }, { count: 'exact' })
    expect(builder.__calls).toEqual([['select', 'id'], ['eq', 'status', 'ACTIVE']])
    expect(supabase.from).not.toHaveBeenCalled()
  })

  it('returns other errors from the search function as they are', async () => {
    const failure = { data: null, error: { code: '42501', message: 'permission denied' } }
    supabase.rpc.mockReturnValue(createQueryBuilder(failure))

    const result = await runSearch({ table: 'job_posts', select: 'id', search: 'welder' }, finish)

    expect(result).toEqual(failure)
    expect(supabase.from).not.toHaveBeenCalled()
  })

  it('falls back to plain word-by-word search when the function is not deployed yet', async () => {
    supabase.rpc.mockReturnValue(createQueryBuilder(MISSING))
    const plain = createQueryBuilder(OK)
    supabase.from.mockReturnValue(plain)

    const result = await runSearch({ table: 'job_seeker_profiles', select: 'id', search: 'cnc operator' }, finish)

    expect(result).toEqual(OK)
    expect(plain.__calls).toContainEqual(['or', 'headline.ilike.%cnc%,about.ilike.%cnc%'])
    expect(plain.__calls).toContainEqual(['or', 'headline.ilike.%operator%,about.ilike.%operator%'])
    expect(plain.__calls).toContainEqual(['order', 'created_at', { ascending: false }])
  })

  it('keeps the category match in the fallback', async () => {
    supabase.rpc.mockReturnValue(createQueryBuilder(MISSING))
    const plain = createQueryBuilder(OK)
    supabase.from.mockReturnValue(plain)

    await runSearch({ table: 'marketplace_listings', select: 'id', search: 'cnc lathe', categoryIds: ['c1', 'c2'] }, finish)

    expect(plain.__calls).toContainEqual(['or',
      'and(or(title.ilike.%cnc%,description.ilike.%cnc%),or(title.ilike.%lathe%,description.ilike.%lathe%)),machine_category_id.in.(c1,c2)'])
  })

  it('drops the category match in the fallback for join-table providers (no direct column to filter)', async () => {
    supabase.rpc.mockReturnValue(createQueryBuilder(MISSING))
    const plain = createQueryBuilder(OK)
    supabase.from.mockReturnValue(plain)

    await runSearch({ table: 'service_capabilities', select: 'profile_id', search: 'cnc', categoryIds: ['c1'] }, finish)

    expect(plain.__calls).toContainEqual(['or', 'title.ilike.%cnc%,description.ilike.%cnc%'])
    expect(plain.__calls.some(([, arg]) => typeof arg === 'string' && arg.includes('machine_category_id'))).toBe(false)
  })
})
