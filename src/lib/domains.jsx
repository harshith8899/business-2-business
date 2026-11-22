// Shared identity (code, label, route, accent color, icon) for the app's
// marketplace domains. Single source of truth for anything that renders the
// domain list — Home quicklinks, the Browse hub rail, Dashboard's per-domain
// activity sections, etc. `homeVisible: false` (default true) opts a domain
// out of Home's quicklink grid while still participating in Dashboard/rail —
// used by packersmovers, businessservices and investors, which are Browse-hub-only
// sub-sections, not peers of the 4 primary marketplace verticals.

export const DOMAINS = {
  marketplace: {
    key: 'marketplace',
    code: 'MP',
    label: 'Marketplace',
    shortLabel: 'Marketplace',
    blurb: 'Buy and sell machines, tools, and scrap',
    to: '/marketplace',
    accent: 'marketplace',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3l2-4h14l2 4" />
        <path d="M5 21V10.85" />
        <path d="M19 21V10.85" />
        <path d="M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4" />
      </svg>
    )
  },
  services: {
    key: 'services',
    code: 'SV',
    label: 'Repair & Services',
    shortLabel: 'Services',
    blurb: 'Get repair work done, or offer your repair service',
    to: '/services',
    accent: 'services',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 10h3V7L6.5 3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1-3 3l-6-6a6 6 0 0 1-8-8L7 10" />
      </svg>
    )
  },
  jobs: {
    key: 'jobs',
    code: 'JC',
    label: 'Jobs & Careers',
    shortLabel: 'Jobs',
    blurb: 'Put up a job opening, or look for one',
    to: '/jobs',
    accent: 'jobs',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M12 12v.01" />
        <path d="M3 13a20 20 0 0 0 18 0" />
      </svg>
    )
  },
  jobwork: {
    key: 'jobwork',
    code: 'JW',
    label: 'Job Work',
    shortLabel: 'Job Work',
    blurb: 'Get job work done by someone, or take up job work',
    to: '/job-work',
    accent: 'jobwork',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <path d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2" />
        <path d="m9 14 2 2 4-4" />
      </svg>
    )
  },
  packersmovers: {
    key: 'packersmovers',
    code: 'PM',
    label: 'Packers & Movers',
    shortLabel: 'Movers',
    blurb: 'Get a machine or shop lifted and moved, or offer lifting services',
    to: '/packers-movers',
    accent: 'packersmovers',
    homeVisible: false,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M3 16V6a1 1 0 0 1 1-1h9v11" />
        <path d="M13 10h4l4 4v2h-2" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="17" cy="18" r="2" />
        <path d="M9 18h6" />
      </svg>
    )
  },
  businessservices: {
    key: 'businessservices',
    code: 'BZ',
    label: 'Business Services',
    shortLabel: 'Business',
    blurb: 'Import-export help, audit and tax services — find an expert or offer your services',
    to: '/business-services',
    accent: 'businessservices',
    homeVisible: false,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h9l4 4v14H6z" />
        <path d="M15 3v4h4" />
        <path d="M9 12h7M9 16h7" />
      </svg>
    )
  },
  investors: {
    key: 'investors',
    code: 'IN',
    label: 'Investors',
    shortLabel: 'Investors',
    blurb: 'Find funding for a new project, or find projects to invest in',
    to: '/investors',
    accent: 'investors',
    homeVisible: false,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M8.5 7.5h7M8.5 10.5h7" />
        <path d="M11 7.5c2.2 0 3.5 1.3 3.5 3s-1.3 3-3.5 3H8.5l5 4" />
      </svg>
    )
  }
}

export const DOMAIN_LIST = Object.values(DOMAINS)

const sectionIcon = (...paths) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths.map(d => <path key={d} d={d} />)}
  </svg>
)

// Icons for the Marketplace sections (keys match SECTIONS in lib/constants.js).
// Used by the Home "Explore domains" strip and the Explore rail.
export const MARKETPLACE_SECTION_ICONS = {
  MACHINERY: sectionIcon('M2 21h20', 'M4 21V11l5 3v-3l5 3V4h4v17', 'M8 17.5h1.5M12 17.5h1.5'),
  TOOLS_ACCESSORIES: sectionIcon('m14 11-8.5 8.5a2 2 0 0 1-3-3L11 8', 'M9.5 3.5H14l6.5 6.5-2.5 2.5-3-3-2 1-3-3 .5-2z'),
  SCRAP: sectionIcon(
    'm12 17-2 2 2 2',
    'M10 19h9a2 2 0 0 0 1.75-2.75l-.55-1',
    'm8.536 11-.732-2.732-2.732.732',
    'm7.804 8.268-4.5 7.794a2 2 0 0 0 1.506 2.89l1.141.024',
    'm15.464 11 2.732.732.732-2.732',
    'm18.196 11.732-4.5-7.794a2 2 0 0 0-3.256-.14l-.591.976'
  ),
  PROPERTY: sectionIcon('M3 21V9l9-5 9 5v12', 'M7 21v-8h10v8', 'M7 17h10')
}

/**
 * Reorders DOMAIN_LIST for a given user — never removes a domain, only
 * changes prominence. Priority: domains with real recent activity (posted/
 * set up something there) rank by recency first, since actually doing
 * something is the strongest signal; domains only declared during
 * onboarding (no activity yet) come next in their default order; anything
 * neither declared nor used keeps the default order at the end.
 */
export function rankDomains(interests = [], activity = {}) {
  const interestSet = new Set(interests)

  return [...DOMAIN_LIST].sort((a, b) => {
    const aActivity = activity[a.key]
    const bActivity = activity[b.key]

    if (aActivity && bActivity) return aActivity < bActivity ? 1 : -1
    if (aActivity || bActivity) return aActivity ? -1 : 1

    const aInterested = interestSet.has(a.key)
    const bInterested = interestSet.has(b.key)
    if (aInterested !== bInterested) return aInterested ? -1 : 1

    return 0
  })
}
