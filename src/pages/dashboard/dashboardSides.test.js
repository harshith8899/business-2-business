import { describe, it, expect } from 'vitest'
import { splitBySide, postActionFor } from './dashboardSides'

const sell = { id: 's1', intent: 'SELL', title: 'CNC lathe' }
const wanted = { id: 'w1', intent: 'REQUIREMENT', title: 'Surface grinder' }

describe('splitBySide', () => {
  it('puts marketplace SELL listings under offering and requirements under looking', () => {
    const { offering, looking } = splitBySide(
      { marketplace: { records: [sell, wanted], capability: null } },
      ['marketplace']
    )
    expect(offering).toEqual([{ domainKey: 'marketplace', records: [sell], capability: null }])
    expect(looking).toEqual([{ domainKey: 'marketplace', records: [wanted], capability: null }])
  })

  it('puts capability profiles under offering and requirements under looking', () => {
    const profile = { is_active: true }
    const req = { id: 'r1', title: 'Press repair' }
    const { offering, looking } = splitBySide(
      { services: { records: [req], capability: profile } },
      ['services']
    )
    expect(offering).toEqual([{ domainKey: 'services', records: [], capability: profile }])
    expect(looking).toEqual([{ domainKey: 'services', records: [req], capability: null }])
  })

  it('treats job posts as looking (for workers) and the seeker profile as offering', () => {
    const post = { id: 'j1', title: 'Hiring: CNC operator' }
    const seeker = { is_active: false }
    const { offering, looking } = splitBySide(
      { jobs: { records: [post], capability: seeker } },
      ['jobs']
    )
    expect(offering.map(e => e.domainKey)).toEqual(['jobs'])
    expect(offering[0].capability).toBe(seeker)
    expect(looking[0].records).toEqual([post])
  })

  it('leaves a side empty when the user has nothing there', () => {
    const { offering, looking } = splitBySide(
      { marketplace: { records: [sell], capability: null } },
      ['marketplace']
    )
    expect(offering).toHaveLength(1)
    expect(looking).toEqual([])
  })

  it('keeps the personalised domain order within each side', () => {
    const data = {
      marketplace: { records: [wanted], capability: null },
      jobwork: { records: [{ id: 'jw' }], capability: null },
      services: { records: [{ id: 'sv' }], capability: null }
    }
    const { looking } = splitBySide(data, ['jobwork', 'marketplace', 'services'])
    expect(looking.map(e => e.domainKey)).toEqual(['jobwork', 'marketplace', 'services'])
  })
})

describe('postActionFor', () => {
  it('opens the sell form on the offering side and the requirement form on the looking side', () => {
    expect(postActionFor('marketplace', 'offering').path).toBe('/marketplace/sell/new')
    expect(postActionFor('marketplace', 'looking').path).toBe('/marketplace/requirements/new')
  })

  it('has no post form on the offering side for profile-only domains', () => {
    expect(postActionFor('services', 'offering')).toBeNull()
    expect(postActionFor('services', 'looking').path).toBe('/services/requirements/new')
  })

  it('keeps the shop-shifting shortcut on the movers looking side', () => {
    expect(postActionFor('packersmovers', 'looking').secondaryAction.path).toBe('/packers-movers/requirements/shop-lifting/new')
  })
})
