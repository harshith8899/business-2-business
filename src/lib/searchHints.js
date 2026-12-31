// Decides what the global TopBar search bar looks like on each screen.
//
// Three modes:
//  - 'hidden'    → no search, back button only. Forms/setup flows (a search
//                  bar invites abandoning a half-filled form), focused
//                  screens (an enquiry thread, admin with its own scoped
//                  search, help).
//  - 'scoped'    → not decided here: a page claims the bar for its own list
//                  via usePageSearch() (see context/PageSearchContext.jsx).
//  - 'global'    → everything else: tapping opens the universal
//                  SearchOverlay, with a placeholder hinting at the domain
//                  the user is currently in.

const NO_SEARCH_PATTERNS = [
  /\/new$/,                          // every post/create form
  /\/edit\//,                        // every edit form
  /\/setup$/,                        // provider / vendor / seeker setup
  /^\/marketplace\/sell\/done\//,    // post-publish confirmation
  /^\/enquiries\/.+/,                // a single enquiry conversation
  /^\/admin/,
  /^\/help$/
]

// First matching prefix wins — keep more specific prefixes first.
const GLOBAL_HINTS = [
  ['/marketplace', 'Search machines, tools, scrap…'],
  ['/services', 'Search repair & maintenance services…'],
  ['/job-work', 'Search machining, fabrication, job work…'],
  ['/jobs', 'Search jobs, roles, skills…'],
  ['/packers-movers', 'Search machine shifting, lifting…'],
  ['/business-services', 'Search audit, tax, import-export…'],
  ['/investors', 'Search investors, funding…']
]

export const DEFAULT_SEARCH_HINT = 'Search listings, jobs, services'

// Where a search that found nothing should send the user to post what they
// were looking for, based on the section they searched from. First matching
// prefix wins — keep more specific prefixes first.
const POST_TARGETS = [
  ['/marketplace/tools-accessories', { to: '/marketplace/tools-accessories/requirements/new', label: 'Post a requirement', note: 'Sellers will reach out to you.' }],
  ['/marketplace/scrap', { to: '/marketplace/scrap/requirements/new', label: 'Post a requirement', note: 'Sellers will reach out to you.' }],
  ['/marketplace/property', { to: '/marketplace/property/requirements/new', label: 'Post a requirement', note: 'Owners will reach out to you.' }],
  ['/services', { to: '/services/requirements/new', label: 'Post a requirement', note: 'Service providers will reach out to you.' }],
  ['/job-work', { to: '/job-work/requirements/new', label: 'Post a requirement', note: 'Job work vendors will reach out to you.' }],
  ['/jobs', { to: '/jobs/new', label: 'Post a job', note: 'Job seekers will reach out to you.' }],
  // Two kinds of moving job, two forms: offer both.
  ['/packers-movers', {
    to: '/packers-movers/requirements/machine-lifting/new',
    label: 'Post machine lifting',
    secondary: { to: '/packers-movers/requirements/shop-lifting/new', label: 'Post shop lifting' },
    note: 'Movers will reach out to you.'
  }],
  ['/business-services', { to: '/business-services/requirements/new', label: 'Post a requirement', note: 'Providers will reach out to you.' }],
  ['/investors', { to: '/investors/requirements/new', label: 'Post your project', note: 'Investors will reach out to you.' }]
]

const DEFAULT_POST_TARGET = { to: '/marketplace/requirements/new', label: 'Post a requirement', note: 'Sellers will reach out to you.' }

export function postRequirementTarget(pathname) {
  const match = POST_TARGETS.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  return match ? match[1] : DEFAULT_POST_TARGET
}

export function showsSearch(pathname) {
  return !NO_SEARCH_PATTERNS.some(pattern => pattern.test(pathname))
}

export function globalSearchHint(pathname) {
  const match = GLOBAL_HINTS.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  return match ? match[1] : DEFAULT_SEARCH_HINT
}
