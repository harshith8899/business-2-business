import { supabase } from '../supabase'
import { searchTokens } from './searchUtil'

/**
 * Runs a list query that may carry a text search, and returns its
 * `{ data, error, count }`.
 *
 * With search words, the query starts from the table's search_<table>()
 * database function (migration 041_fuzzy_search.sql) instead of the table:
 * same rows and columns, so `finish` chains its filters on exactly as for
 * the table, but only rows matching every word (typo-tolerant) come back,
 * best match first. `finish(query, ranked)` gets ranked = true then and must
 * not add its own order, or the ranking is lost.
 *
 * Without search words it is a plain `from(table).select(...)`, and
 * `finish` gets ranked = false (order newest first as usual).
 *
 * `categoryIds` (tables with machine categories, see the migration) also
 * matches rows in those categories; `count` is passed through for "See all
 * N" totals.
 */
export async function runSearch({ table, select, search, count, categoryIds }, finish) {
  const tokens = search ? searchTokens(search) : []
  const countOption = count ? { count } : undefined

  if (tokens.length === 0) {
    return finish(supabase.from(table).select(select, countOption), false)
  }

  const args = { p_tokens: tokens }
  if (categoryIds && categoryIds.length > 0) args.p_category_ids = categoryIds

  return finish(supabase.rpc(`search_${table}`, args, countOption).select(select), true)
}
