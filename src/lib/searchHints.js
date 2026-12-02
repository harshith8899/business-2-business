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

export function showsSearch(pathname) {
  return !NO_SEARCH_PATTERNS.some(pattern => pattern.test(pathname))
}

export function globalSearchHint(pathname) {
  const match = GLOBAL_HINTS.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  return match ? match[1] : DEFAULT_SEARCH_HINT
}
