import { DOMAINS } from '../../lib/domains'

export const RANGE_OPTIONS = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' }
]

// Non-marketplace domains, in the order the dashboard lists them, with the
// human names for their "provider" (capability) and "post" (requirement)
// rows — matches the keys returned by admin_dashboard_metrics.
export const OTHER_DOMAINS = [
  { key: 'services', providers: 'Service providers', posts: 'Service requirements' },
  { key: 'jobwork', providers: 'Job work vendors', posts: 'Job work requirements' },
  { key: 'jobs', providers: 'Job seekers', posts: 'Job posts' },
  { key: 'packersmovers', providers: 'Packers & movers', posts: 'Moving requests' },
  { key: 'businessservices', providers: 'Business service providers', posts: 'Business service requests' },
  { key: 'investors', providers: 'Investors', posts: 'Funding requests' }
]

export function domainLabel(key) {
  return DOMAINS[key]?.label || key
}

export function formatNumber(value) {
  return Number(value || 0).toLocaleString('en-IN')
}

export function formatPercent(part, whole) {
  if (!whole) return '—'
  return `${Math.round((Number(part) / Number(whole)) * 100)}%`
}

export function formatShortDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// `day` from the RPC is a plain YYYY-MM-DD in the viewer's time zone — parse
// it as a local date, not UTC midnight, so it doesn't shift a day back.
export function formatDayKey(day) {
  const [y, m, d] = String(day).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function formatLastActive(value) {
  if (!value) return 'Never active'
  const hours = Math.floor((Date.now() - new Date(value).getTime()) / 36e5)
  if (hours < 1) return 'Active just now'
  if (hours < 24) return `Active ${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `Active ${days}d ago`
  return `Last active ${formatDate(value)}`
}

export function locationOf(row) {
  return [row?.city, row?.state].filter(Boolean).join(', ')
}
