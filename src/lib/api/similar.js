/**
 * Shared shape of every "Similar …" strip on a detail page: closest
 * matches first (`narrowed`, e.g. same category family), topped up with the
 * newest other items (`fallback`) when that is thin, so the strip isn't
 * empty on a young marketplace.
 *
 * `narrowed` and `fallback` are functions that build a fresh query (not
 * queries themselves: a Supabase query is thenable, so it runs as soon as
 * it is awaited). `narrowed` may be null when there is nothing to narrow
 * by. `rank` optionally re-orders the narrowed rows (stable sort).
 */
export async function fetchSimilar({ narrowed, fallback, limit, getKey = item => item.id, rank }) {
  let results = []

  if (narrowed) {
    const { data, error } = await narrowed()
    if (error) throw error
    results = rank ? [...data].sort(rank) : data
  }

  if (results.length < limit) {
    const { data, error } = await fallback()
    if (error) throw error
    const seen = new Set(results.map(getKey))
    results = [...results, ...data.filter(item => !seen.has(getKey(item)))]
  }

  return results.slice(0, limit)
}
