import { supabase } from '../supabase'
import { searchTokens } from './searchUtil'

/**
 * Starting point for a list query that may carry a text search.
 *
 * With search words, the query starts from the table's search_<table>()
 * database function (migration 041_fuzzy_search.sql) instead of the table:
 * same rows and columns, so the caller's select, embeds and filters chain
 * on exactly as before, but only rows matching every word (typo-tolerant)
 * come back, best match first. In that case `ranked` is true and the caller
 * must not add its own order, or the ranking is lost.
 *
 * Without search words it is a plain `from(table).select(...)`.
 *
 * `categoryIds` (five tables only, see the migration) also matches rows in
 * those categories; `count` is passed through for "See all N" totals.
 */
export function fromWithSearch(table, select, rawTerm, { count, categoryIds } = {}) {
  const tokens = rawTerm ? searchTokens(rawTerm) : []
  const countOption = count ? { count } : undefined

  if (tokens.length === 0) {
    return { query: supabase.from(table).select(select, countOption), ranked: false }
  }

  const args = { p_tokens: tokens }
  if (categoryIds && categoryIds.length > 0) args.p_category_ids = categoryIds

  return { query: supabase.rpc(`search_${table}`, args, countOption).select(select), ranked: true }
}
