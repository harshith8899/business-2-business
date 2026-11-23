import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../supabase', () => ({
  supabase: { rpc: vi.fn() }
}))

import { supabase } from '../supabase'
import { escapeLikePattern, searchUsers } from './admin'
import { rangeStart, getDashboardMetrics } from './adminMetrics'

describe('escapeLikePattern', () => {
  it('escapes LIKE wildcards so search text matches literally', () => {
    expect(escapeLikePattern('50%_off*')).toBe('50\\%\\_off\\*')
  })

  it('escapes backslashes', () => {
    expect(escapeLikePattern('a\\b')).toBe('a\\\\b')
  })

  it('leaves ordinary text alone', () => {
    expect(escapeLikePattern('CNC Lathe')).toBe('CNC Lathe')
  })
})

describe('rangeStart', () => {
  it('starts a 7-day range at local midnight six days before today', () => {
    const start = rangeStart(7, new Date(2026, 10, 23, 15, 30))
    expect(start).toEqual(new Date(2026, 10, 17, 0, 0, 0, 0))
  })

  it('starts a 1-day range at the start of today', () => {
    expect(rangeStart(1, new Date(2026, 10, 23, 9))).toEqual(new Date(2026, 10, 23))
  })
})

describe('searchUsers', () => {
  beforeEach(() => supabase.rpc.mockReset())

  it('calls admin_search_users with trimmed input and returns the total', async () => {
    supabase.rpc.mockResolvedValue({ data: [{ id: 'u1', total_count: 12 }], error: null })

    const result = await searchUsers({ search: '  acme ', status: 'ACTIVE', limit: 10, offset: 20 })

    expect(supabase.rpc).toHaveBeenCalledWith('admin_search_users', {
      p_query: 'acme', p_status: 'ACTIVE', p_limit: 10, p_offset: 20
    })
    expect(result).toEqual({ users: [{ id: 'u1', total_count: 12 }], total: 12 })
  })

  it('returns an empty result when nothing matches', async () => {
    supabase.rpc.mockResolvedValue({ data: [], error: null })
    expect(await searchUsers()).toEqual({ users: [], total: 0 })
  })

  it('throws the RPC error (e.g. non-admin caller)', async () => {
    const error = { code: '42501', message: 'Admin access required' }
    supabase.rpc.mockResolvedValue({ data: null, error })
    await expect(searchUsers()).rejects.toBe(error)
  })
})

describe('getDashboardMetrics', () => {
  beforeEach(() => supabase.rpc.mockReset())

  it('sends the range start, now, and the viewer time zone', async () => {
    supabase.rpc.mockResolvedValue({ data: { users: {} }, error: null })

    await getDashboardMetrics({ days: 30 })

    const [name, args] = supabase.rpc.mock.calls[0]
    expect(name).toBe('admin_dashboard_metrics')
    expect(new Date(args.p_to) - new Date(args.p_from)).toBeGreaterThan(29 * 24 * 36e5)
    expect(typeof args.p_tz).toBe('string')
  })
})
