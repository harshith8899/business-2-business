import { describe, it, expect, vi } from 'vitest'

vi.mock('../../lib/supabase', () => ({ supabase: {} }))

const { pickForYouDomain } = await import('./HomeForYou')
const { rankDomains } = await import('../../lib/domains')

const pick = (interests, activity) => pickForYouDomain(rankDomains(interests, activity), interests, activity)

describe('pickForYouDomain', () => {
  it('returns null with no interests and no activity', () => {
    expect(pick([], {})).toBeNull()
  })

  it('never picks marketplace, even when it is the only signal', () => {
    expect(pick(['marketplace'], { marketplace: '2026-12-01T00:00:00Z' })).toBeNull()
  })

  it('falls through marketplace to the next signalled domain', () => {
    expect(pick(['marketplace', 'jobs'], {})).toBe('jobs')
  })

  it('prefers the most recent activity over declared interests', () => {
    const activity = { jobwork: '2026-11-01T00:00:00Z', services: '2026-12-01T00:00:00Z' }
    expect(pick(['jobs'], activity)).toBe('services')
  })

  it('uses activity in a browse-hub-only domain that is not an interest option', () => {
    expect(pick([], { investors: '2026-12-01T00:00:00Z' })).toBe('investors')
  })
})
