import { supabase } from '../supabase'
import { searchTokens } from './searchUtil'

// Text columns each search_<table>() function matches on. Only needed for
// the plain fallback below; the database functions define their own.
const TEXT_COLUMNS = { job_seeker_profiles: ['headline', 'about'] }
const DEFAULT_TEXT_COLUMNS = ['title', 'description']
// Tables with a machine_category_id column. In the plain fallback a
// category match can only be OR-ed in for these; join-table providers fall
// back to text matching alone.
const DIRECT_CATEGORY_TABLES = new Set(['marketplace_listings', 'service_requirements', 'jobwork_requirements', 'job_posts', 'packers_movers_requirements'])

// PostgREST's "function not found in the schema cache" error.
const MISSING_FUNCTION = 'PGRST202'

const warnedTables = new Set()

// Plain word-by-word match, the search used before migration 041: every
// word must appear (as a substring) in one of the columns. Successive
// .or() calls are AND-ed by PostgREST. With category ids, a row in those
// categories matches too:
// or(and(or(<word 1>),or(<word 2>)),machine_category_id.in.(…)).
function applyPlainSearch(query, columns, tokens, categoryIds) {
  const wordFilter = token => columns.map(column => `${column}.ilike.%${token}%`).join(',')

  if (!categoryIds || categoryIds.length === 0) {
    for (const token of tokens) query = query.or(wordFilter(token))
    return query
  }

  const textMatch = tokens.length === 1
    ? wordFilter(tokens[0])
    : `and(${tokens.map(token => `or(${wordFilter(token)})`).join(',')})`
  return query.or(`${textMatch},machine_category_id.in.(${categoryIds.join(',')})`)
}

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
 * If that function doesn't exist yet in this environment (the frontend
 * deployed before the migration), it quietly reruns as the plain
 * word-by-word search, newest first, instead of failing every search.
 * TEMPORARY: once 041 is applied and verified on staging and production,
 * remove the fallback (applyPlainSearch, TEXT_COLUMNS,
 * DIRECT_CATEGORY_TABLES and the MISSING_FUNCTION branch) so a broken search function fails visibly
 * instead of silently degrading.
 *
 * `categoryIds` (tables with machine categories, see the migration) also
 * matches rows in those categories; `count` is passed through for "See all N" totals.
 */
export async function runSearch({ table, select, search, count, categoryIds }, finish) {
  const tokens = search ? searchTokens(search) : []
  const countOption = count ? { count } : undefined

  if (tokens.length > 0) {
    const args = { p_tokens: tokens }
    if (categoryIds && categoryIds.length > 0) args.p_category_ids = categoryIds

    const result = await finish(supabase.rpc(`search_${table}`, args, countOption).select(select), true)
    if (result.error?.code !== MISSING_FUNCTION) return result

    if (!warnedTables.has(table)) {
      warnedTables.add(table)
      console.warn(`search_${table}() not found — using plain search until migration 041 is applied.`)
    }
  }

  let query = supabase.from(table).select(select, countOption)
  if (tokens.length > 0) {
    query = applyPlainSearch(query, TEXT_COLUMNS[table] || DEFAULT_TEXT_COLUMNS, tokens, DIRECT_CATEGORY_TABLES.has(table) ? categoryIds : undefined)
  }
  return finish(query, false)
}
