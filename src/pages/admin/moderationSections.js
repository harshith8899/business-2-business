import {
  getAllListings, setListingActive,
  getAllServiceProviders, setServiceProviderActive,
  getAllServiceRequirements, setServiceRequirementActive,
  getAllJobPosts, setJobPostActive,
  getAllJobSeekers, setJobSeekerActive,
  getAllJobWorkVendors, setJobWorkVendorActive,
  getAllJobWorkRequirements, setJobWorkRequirementActive
} from '../../lib/api/admin'

const companyMeta = row => {
  const location = [row.city, row.state].filter(Boolean).join(', ') || '—'
  const company = row.profiles?.company_name || 'Unknown business'
  return `${company} · ${location}`
}

const statusActive = row => row.status === 'ACTIVE'
const flagActive = row => row.is_active

// Grounded in the moderation actions the schema actually supports — the
// ACTIVE/INACTIVE or is_active flag every listing/requirement/capability
// table has. Wired to Supabase via lib/api/admin.js, gated by the admin-only
// RLS policies in 021_admin_role.sql. (User suspension lives in the Users tab.)
export const MODERATION_SECTIONS = [
  {
    id: 'listings',
    tab: 'marketplace',
    title: 'Listings',
    description: 'Deactivate or reactivate a listing across Machinery, Tools & Accessories, Scrap, and Property.',
    emptyLabel: 'No listings to review yet.',
    searchPlaceholder: 'Search listing titles',
    idField: 'id',
    getAll: getAllListings,
    setActive: setListingActive,
    isActive: statusActive,
    getRowTitle: row => row.title,
    getRowMeta: companyMeta,
    getRowLink: row => `/marketplace/${row.id}`
  },
  {
    id: 'service-providers',
    tab: 'services',
    title: 'Service providers',
    description: 'Deactivate or reactivate a service provider profile.',
    emptyLabel: 'No service providers to review yet.',
    searchPlaceholder: 'Search provider titles',
    idField: 'profile_id',
    getAll: getAllServiceProviders,
    setActive: setServiceProviderActive,
    isActive: flagActive,
    getRowTitle: row => row.title,
    getRowMeta: companyMeta,
    getRowLink: row => `/services/providers/${row.profile_id}`
  },
  {
    id: 'service-requirements',
    tab: 'services',
    title: 'Service requirements',
    description: 'Deactivate or reactivate a posted service requirement.',
    emptyLabel: 'No service requirements to review yet.',
    searchPlaceholder: 'Search requirement titles',
    idField: 'id',
    getAll: getAllServiceRequirements,
    setActive: setServiceRequirementActive,
    isActive: statusActive,
    getRowTitle: row => row.title,
    getRowMeta: companyMeta,
    getRowLink: row => `/services/requirements/${row.id}`
  },
  {
    id: 'job-posts',
    tab: 'jobs',
    title: 'Job posts',
    description: 'Deactivate or reactivate a job vacancy.',
    emptyLabel: 'No job posts to review yet.',
    searchPlaceholder: 'Search job titles',
    idField: 'id',
    getAll: getAllJobPosts,
    setActive: setJobPostActive,
    isActive: statusActive,
    getRowTitle: row => row.title,
    getRowMeta: companyMeta,
    getRowLink: row => `/jobs/${row.id}`
  },
  {
    id: 'job-seekers',
    tab: 'jobs',
    title: 'Job seekers',
    description: 'Deactivate or reactivate a job seeker profile.',
    emptyLabel: 'No job seekers to review yet.',
    searchPlaceholder: 'Search headlines',
    idField: 'profile_id',
    getAll: getAllJobSeekers,
    setActive: setJobSeekerActive,
    isActive: flagActive,
    getRowTitle: row => row.headline || 'Job seeker',
    getRowMeta: companyMeta,
    getRowLink: row => `/jobs/seekers/${row.profile_id}`
  },
  {
    id: 'jobwork-vendors',
    tab: 'jobwork',
    title: 'Job work vendors',
    description: 'Deactivate or reactivate a job work vendor profile.',
    emptyLabel: 'No job work vendors to review yet.',
    searchPlaceholder: 'Search vendor titles',
    idField: 'profile_id',
    getAll: getAllJobWorkVendors,
    setActive: setJobWorkVendorActive,
    isActive: flagActive,
    getRowTitle: row => row.title,
    getRowMeta: companyMeta,
    getRowLink: row => `/job-work/vendors/${row.profile_id}`
  },
  {
    id: 'jobwork-requirements',
    tab: 'jobwork',
    title: 'Job work requirements',
    description: 'Deactivate or reactivate a posted job work requirement.',
    emptyLabel: 'No job work requirements to review yet.',
    searchPlaceholder: 'Search requirement titles',
    idField: 'id',
    getAll: getAllJobWorkRequirements,
    setActive: setJobWorkRequirementActive,
    isActive: statusActive,
    getRowTitle: row => row.title,
    getRowMeta: companyMeta,
    getRowLink: row => `/job-work/requirements/${row.id}`
  }
]
