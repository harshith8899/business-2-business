import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'

// Everything Dashboard loads is mocked: these tests are about how a user's
// own posts are grouped into "What you're offering" / "What you're looking
// for", not about the data layer.
const api = vi.hoisted(() => ({
  listings: [],
  serviceRequirements: [],
  serviceCapability: null,
  jobPosts: [],
  jobSeekerProfile: null
}))

// Stable objects, like the real AuthContext: a new profile each render
// would re-run Dashboard's load effect forever.
const auth = vi.hoisted(() => ({ user: { id: 'u1' }, profile: { interests: [] } }))
vi.mock('../context/AuthContext', () => ({ useAuth: () => auth }))
vi.mock('../domains/marketplace/api/listings', () => ({
  getMyListings: async () => api.listings,
  deleteListing: vi.fn(),
  toggleListingAdvertise: vi.fn()
}))
vi.mock('../domains/services/api/serviceRequirements', () => ({
  getMyServiceRequirements: async () => api.serviceRequirements,
  deleteServiceRequirement: vi.fn()
}))
vi.mock('../domains/services/api/serviceCapabilities', () => ({
  getMyServiceCapability: async () => api.serviceCapability
}))
vi.mock('../domains/jobwork/api/jobworkRequirements', () => ({
  getMyJobWorkRequirements: async () => [],
  deleteJobWorkRequirement: vi.fn()
}))
vi.mock('../domains/jobwork/api/jobworkCapabilities', () => ({ getMyJobWorkCapability: async () => null }))
vi.mock('../domains/jobs/api/jobPosts', () => ({
  getMyJobPosts: async () => api.jobPosts,
  deleteJobPost: vi.fn()
}))
vi.mock('../domains/jobs/api/jobSeekerProfiles', () => ({
  getMyJobSeekerProfile: async () => api.jobSeekerProfile
}))
vi.mock('../domains/packersmovers/api/packersMoversRequirements', () => ({
  getMyPackersMoversRequirements: async () => [],
  deletePackersMoversRequirement: vi.fn()
}))
vi.mock('../domains/packersmovers/api/packersMoversCapabilities', () => ({ getMyPackersMoversCapability: async () => null }))
vi.mock('../domains/businessservices/api/businessServicesRequirements', () => ({
  getMyBusinessServiceRequirements: async () => [],
  deleteBusinessServiceRequirement: vi.fn()
}))
vi.mock('../domains/businessservices/api/businessServicesCapabilities', () => ({ getMyBusinessServiceCapability: async () => null }))
vi.mock('../domains/investors/api/fundingRequirements', () => ({
  getMyFundingRequirements: async () => [],
  deleteFundingRequirement: vi.fn()
}))
vi.mock('../domains/investors/api/investorCapabilities', () => ({ getMyInvestorCapability: async () => null }))
vi.mock('../lib/api/enquiries', () => ({ getEnquiryCounts: async () => ({ sent: 0, received: 0, unread: 0 }) }))
vi.mock('../lib/api/activity', () => ({ getDomainActivity: async () => ({}) }))
vi.mock('./dashboard/SavedListingsSection', () => ({ default: () => null }))

const { default: Dashboard } = await import('./Dashboard')

function CurrentPath() {
  return <div data-testid="path">{useLocation().pathname}</div>
}

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Dashboard />
      <CurrentPath />
    </MemoryRouter>
  )
}

const group = async name => screen.findByRole('region', { name })

beforeEach(() => {
  api.listings = []
  api.serviceRequirements = []
  api.serviceCapability = null
  api.jobPosts = []
  api.jobSeekerProfile = null
})

describe('Dashboard offering / looking split', () => {
  it('shows both groups on one page, offering first, each post in its group', async () => {
    api.listings = [
      { id: 'l1', intent: 'SELL', status: 'ACTIVE', title: 'CNC lathe for sale', section: 'MACHINERY' },
      { id: 'l2', intent: 'REQUIREMENT', status: 'ACTIVE', title: 'Wanted: surface grinder', section: 'MACHINERY' }
    ]
    api.serviceCapability = { is_active: true }
    api.serviceRequirements = [{ id: 's1', status: 'ACTIVE', title: 'Hydraulic press repair' }]
    api.jobPosts = [{ id: 'j1', status: 'ACTIVE', title: 'Hiring: CNC operator' }]
    renderDashboard()

    const offering = await group('What you’re offering')
    const looking = await group('What you’re looking for')
    expect(offering.compareDocumentPosition(looking) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    expect(within(offering).getByText('CNC lathe for sale')).toBeInTheDocument()
    expect(within(offering).getByText('Service provider profile')).toBeInTheDocument()
    expect(within(offering).queryByText('Wanted: surface grinder')).toBeNull()
    expect(within(offering).queryByText('Hiring: CNC operator')).toBeNull()

    expect(within(looking).getByText('Wanted: surface grinder')).toBeInTheDocument()
    expect(within(looking).getByText('Hydraulic press repair')).toBeInTheDocument()
    expect(within(looking).getByText('Hiring: CNC operator')).toBeInTheDocument()
    expect(within(looking).queryByText('Service provider profile')).toBeNull()

    // No in-card intent picker any more: the group decides the form.
    expect(screen.queryByText(/Looking to buy instead/)).toBeNull()
  })

  it('opens the sell form from offering and the requirement form from looking', async () => {
    api.listings = [
      { id: 'l1', intent: 'SELL', status: 'ACTIVE', title: 'CNC lathe for sale', section: 'MACHINERY' },
      { id: 'l2', intent: 'REQUIREMENT', status: 'ACTIVE', title: 'Wanted: surface grinder', section: 'MACHINERY' }
    ]
    const user = userEvent.setup()
    renderDashboard()

    await user.click(within(await group('What you’re offering')).getByRole('button', { name: /Post a new .* listing/ }))
    expect(screen.getByTestId('path')).toHaveTextContent('/marketplace/sell/new')

    await user.click(within(await group('What you’re looking for')).getByRole('button', { name: /Post a new .* requirement/ }))
    expect(screen.getByTestId('path')).toHaveTextContent('/marketplace/requirements/new')
  })

  it('shows only the offering group for a user who only sells', async () => {
    api.listings = [{ id: 'l1', intent: 'SELL', status: 'ACTIVE', title: 'CNC lathe for sale', section: 'MACHINERY' }]
    renderDashboard()

    await group('What you’re offering')
    expect(screen.queryByRole('region', { name: 'What you’re looking for' })).toBeNull()
  })

  it('puts the job seeker profile under offering, with no post button for it', async () => {
    api.jobSeekerProfile = { is_active: false }
    renderDashboard()

    const offering = await group('What you’re offering')
    expect(within(offering).getByText('Job seeker profile')).toBeInTheDocument()
    expect(within(offering).queryByRole('button', { name: /Post a new/ })).toBeNull()
  })
})
