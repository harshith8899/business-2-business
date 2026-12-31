import { describe, it, expect } from 'vitest'
import { postRequirementTarget } from './searchHints'

describe('postRequirementTarget', () => {
  it('sends Home and other non-section screens to a machinery requirement', () => {
    expect(postRequirementTarget('/').to).toBe('/marketplace/requirements/new')
    expect(postRequirementTarget('/explore').to).toBe('/marketplace/requirements/new')
    expect(postRequirementTarget('/marketplace').to).toBe('/marketplace/requirements/new')
  })

  it('keeps the marketplace section the user searched from', () => {
    expect(postRequirementTarget('/marketplace/scrap').to).toBe('/marketplace/scrap/requirements/new')
    expect(postRequirementTarget('/marketplace/tools-accessories/requirements').to).toBe('/marketplace/tools-accessories/requirements/new')
    expect(postRequirementTarget('/marketplace/property').to).toBe('/marketplace/property/requirements/new')
  })

  it('maps each domain to its own post form', () => {
    expect(postRequirementTarget('/services/providers/abc').to).toBe('/services/requirements/new')
    expect(postRequirementTarget('/job-work').to).toBe('/job-work/requirements/new')
    expect(postRequirementTarget('/jobs/seekers').to).toBe('/jobs/new')
    expect(postRequirementTarget('/packers-movers').to).toBe('/packers-movers/requirements/machine-lifting/new')
    expect(postRequirementTarget('/business-services').to).toBe('/business-services/requirements/new')
    expect(postRequirementTarget('/investors').to).toBe('/investors/requirements/new')
  })

  it('offers both Packers & Movers forms', () => {
    const target = postRequirementTarget('/packers-movers/vendors')
    expect(target.to).toBe('/packers-movers/requirements/machine-lifting/new')
    expect(target.secondary.to).toBe('/packers-movers/requirements/shop-lifting/new')
  })

  it('does not confuse /job-work with /jobs', () => {
    expect(postRequirementTarget('/job-work/vendors/1').label).toBe('Post a requirement')
    expect(postRequirementTarget('/jobs').label).toBe('Post a job')
  })
})
