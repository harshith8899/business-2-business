import { DASHBOARD_DOMAIN_CONFIG } from './domainDashboardConfig'

// Dashboard groups a user's activity into two sides, shown together on one
// page (no toggle). The app decides the side, never the user:
//
//   offering  — what you have or provide: listings you sell, and capability
//               profiles (service provider, job work / movers / business
//               services vendor, job seeker, investor).
//   looking   — what you need: requirements in every domain, job posts
//               (you're looking for workers) and funding requests.
//
// Records default to "looking" (every domain's records are requirements or
// job posts) unless the domain's config says otherwise via recordSide
// (marketplace: SELL listings are "offering"). Capability profiles are
// always "offering".

export const SIDES = ['offering', 'looking']

export const SIDE_TITLES = {
  offering: 'What you’re offering',
  looking: 'What you’re looking for'
}

function recordSideOf(config, record) {
  return config.recordSide ? config.recordSide(record) : 'looking'
}

// The "+ Post new" target for a domain on a side, or null when that side
// has no post form (e.g. a service provider profile is set up, not posted).
export function postActionFor(domainKey, side) {
  const config = DASHBOARD_DOMAIN_CONFIG[domainKey]
  if (side === 'offering') return config.offeringPost || null
  return config.lookingPost || {
    path: config.newRecordPath,
    noun: config.recordNounSingular,
    secondaryAction: config.secondaryAction
  }
}

// Splits per-domain data ({ [domainKey]: { records, capability } }) into
// the two sides, keeping `domainOrder` (the personalised ranking) within
// each side. A domain appears on a side only if it has something there;
// a side with nothing in it comes back as an empty list.
export function splitBySide(domainData, domainOrder) {
  const result = { offering: [], looking: [] }
  for (const domainKey of domainOrder) {
    const data = domainData[domainKey]
    const config = DASHBOARD_DOMAIN_CONFIG[domainKey]
    if (!data || !config) continue

    const bySide = { offering: [], looking: [] }
    for (const record of data.records) {
      bySide[recordSideOf(config, record)].push(record)
    }

    const capability = config.capability && data.capability ? data.capability : null
    if (bySide.offering.length > 0 || capability) {
      result.offering.push({ domainKey, records: bySide.offering, capability })
    }
    if (bySide.looking.length > 0) {
      result.looking.push({ domainKey, records: bySide.looking, capability: null })
    }
  }
  return result
}
