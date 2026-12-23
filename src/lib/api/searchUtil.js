// Strip characters that would corrupt PostgREST's or-filter grammar
// (`,` separates conditions, `()` wraps in-lists) or behave as ilike
// wildcards (`%`) rather than literal search text.
export function sanitizeTerm(term) {
  return term.trim().replace(/[,()%]/g, ' ').replace(/\s+/g, ' ').trim()
}

const MIN_TOKEN = 3
const STEM = 4
// Words that appear in many category names or searches without saying what
// kind of thing is wanted ("used cnc machine" is about the cnc part).
const GENERIC_WORDS = new Set(['machine', 'machines', 'machinery', 'used', 'new', 'old', 'and', 'for', 'the', 'with', 'second', 'hand', 'sale', 'buy', 'sell', 'rent', 'other', 'others', 'equipment'])

function words(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= MIN_TOKEN && !GENERIC_WORDS.has(w))
}

// Two words are "close" when either starts with the other's first few
// letters: lathe/lathes, weld/welding, compressor/compresser.
function closeWords(a, b) {
  return a.startsWith(b.slice(0, STEM)) || b.startsWith(a.slice(0, STEM))
}

/**
 * Categories worth suggesting when a search finds nothing: those sharing a
 * close word with the term, most shared words first, then sub-categories
 * (more specific) ahead of top-level ones. Pure, so it can be unit tested.
 */
export function suggestCategories(term, categories, limit = 3) {
  const termWords = words(term)
  if (termWords.length === 0) return []

  return categories
    .map(category => {
      const nameWords = words(category.name)
      const score = termWords.filter(tw => nameWords.some(nw => closeWords(tw, nw))).length
      return { category, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => (b.score - a.score) || ((b.category.parent_id ? 1 : 0) - (a.category.parent_id ? 1 : 0)))
    .slice(0, limit)
    .map(({ category }) => category)
}

const MAX_TOKENS = 5

// "lathes" → "lathe", so a plural still finds the singular as a substring.
// Leaves "press", "gas" and other short or double-s words alone.
function stem(word) {
  return word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word
}

/**
 * The words a search is made of, for word-by-word matching: lower-cased,
 * de-pluralised, without generic words like "used" or "machine" (unless
 * those are all there is), and capped so a pasted paragraph can't build a
 * huge query.
 */
export function searchTokens(rawTerm) {
  const all = sanitizeTerm(rawTerm).toLowerCase().split(' ').filter(word => word.length >= 2)
  const meaningful = all.filter(word => !GENERIC_WORDS.has(word))
  return [...new Set((meaningful.length > 0 ? meaningful : all).map(stem))].slice(0, MAX_TOKENS)
}

// PostgREST or-filter body: `token` appears in any of `columns`.
export function tokenFilter(columns, token) {
  return columns.map(column => `${column}.ilike.%${token}%`).join(',')
}

/**
 * Narrows `query` to rows where every search word appears in at least one
 * of `columns` (successive .or() calls are AND-ed by PostgREST), so
 * "used cnc lathe" finds "CNC Lathe – good condition".
 */
export function applyTextSearch(query, columns, rawTerm) {
  for (const token of searchTokens(rawTerm)) {
    query = query.or(tokenFilter(columns, token))
  }
  return query
}
