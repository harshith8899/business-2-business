import { supabase } from '../supabase'

/**
 * Start of the local day `days - 1` days ago, so a "7 day" range is today
 * plus the six full days before it — matches the daily buckets the RPC
 * builds in the viewer's time zone.
 */
export function rangeStart(days, now = new Date()) {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (days - 1))
  return start
}

function viewerTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/** Aggregate dashboard metrics (admin_dashboard_metrics in 037_admin_dashboard.sql). */
export async function getDashboardMetrics({ days = 30 } = {}) {
  const now = new Date()
  const { data, error } = await supabase.rpc('admin_dashboard_metrics', {
    p_from: rangeStart(days, now).toISOString(),
    p_to: now.toISOString(),
    p_tz: viewerTimeZone()
  })

  if (error) throw error

  return data
}

/** Review queues for the Needs attention tab (admin_needs_attention in 037). */
export async function getNeedsAttention({ limit = 20 } = {}) {
  const { data, error } = await supabase.rpc('admin_needs_attention', { p_limit: limit })

  if (error) throw error

  return data
}
