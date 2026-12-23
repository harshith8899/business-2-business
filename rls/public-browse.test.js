import { describe, it, expect } from 'vitest'
import { anonClient } from './helpers/clients.js'
import { ready } from './helpers/ready.js'

// 040_public_landing_previews.sql: anon may call public_browse() for the
// landing page and search, and gets back only non-identifying fields.
// The tables themselves stay authenticated-only (see public-reads.test.js).
const ALLOWED_FIELDS = [
  'kind', 'id', 'title', 'city', 'state', 'category_name',
  'condition', 'price', 'deal_type', 'section', 'created_at'
]

describe.skipIf(!ready)('public_browse() for signed-out visitors (040)', () => {
  it('anon can call it and receives only the allowed fields', async () => {
    const anon = anonClient()
    const { data, error } = await anon.rpc('public_browse', { p_kind: null, p_term: null, p_limit: 20 })
    expect(error).toBeNull()
    expect(Array.isArray(data)).toBe(true)
    for (const row of data) {
      expect(Object.keys(row).sort()).toEqual([...ALLOWED_FIELDS].sort())
    }
  })

  it('caps the number of rows at 20', async () => {
    const anon = anonClient()
    const { data, error } = await anon.rpc('public_browse', { p_kind: null, p_term: null, p_limit: 500 })
    expect(error).toBeNull()
    expect(data.length).toBeLessThanOrEqual(20)
  })

  it('never returns titles that contain a phone number, email or link', async () => {
    const anon = anonClient()
    const { data } = await anon.rpc('public_browse', { p_kind: null, p_term: null, p_limit: 20 })
    for (const row of data) {
      expect(row.title).not.toMatch(/\d[\d\s().+-]{8,}\d/)
      expect(row.title).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)
      expect(row.title).not.toMatch(/(https?:\/\/|www\.)/i)
    }
  })

  it('anon cannot call the internal text helper', async () => {
    const anon = anonClient()
    const { error } = await anon.rpc('is_public_safe_text', { p_text: 'x' })
    expect(error).not.toBeNull()
  })

  it('tables stay closed to anon', async () => {
    const anon = anonClient()
    for (const table of ['jobwork_requirements', 'job_posts', 'service_requirements', 'packers_movers_requirements']) {
      const { data, error } = await anon.from(table).select('id').limit(1)
      expect(error).toBeNull()
      expect(data).toEqual([])
    }
  })
})
