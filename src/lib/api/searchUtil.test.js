import { describe, it, expect } from 'vitest'
import { sanitizeTerm, suggestCategories, searchTokens, applyTextSearch } from './searchUtil'
import { createQueryBuilder } from '../../test/mockSupabaseQuery'

describe('sanitizeTerm', () => {
  it('trims surrounding whitespace', () => {
    expect(sanitizeTerm('  lathe  ')).toBe('lathe')
  })

  it('strips PostgREST or-filter grammar characters', () => {
    expect(sanitizeTerm('lathe,cnc(mill)')).toBe('lathe cnc mill')
  })

  it('strips ilike wildcard characters', () => {
    expect(sanitizeTerm('100%off')).toBe('100 off')
  })

  it('collapses runs of whitespace left behind by stripped characters', () => {
    expect(sanitizeTerm('a,,,b')).toBe('a b')
  })

  it('returns an empty string for input that is only special characters', () => {
    expect(sanitizeTerm('(),%')).toBe('')
  })

  it('leaves an ordinary search term unchanged', () => {
    expect(sanitizeTerm('CNC Milling Machine')).toBe('CNC Milling Machine')
  })
})

const CATS = [
  { id: 'cnc', name: 'CNC Machines', parent_id: null },
  { id: 'cnc-lathe', name: 'CNC Lathe', parent_id: 'cnc' },
  { id: 'lathe', name: 'Lathe Machines', parent_id: null },
  { id: 'weld', name: 'Welding Machines', parent_id: null },
  { id: 'comp', name: 'Air Compressors', parent_id: null }
]

describe('suggestCategories', () => {
  it('matches plurals and near spellings word by word', () => {
    expect(suggestCategories('lathes', CATS).map(c => c.id)).toEqual(['cnc-lathe', 'lathe'])
    expect(suggestCategories('compresser', CATS).map(c => c.id)).toEqual(['comp'])
    expect(suggestCategories('welder', CATS).map(c => c.id)).toEqual(['weld'])
  })

  it('ranks categories sharing more words first', () => {
    expect(suggestCategories('cnc lathe', CATS)[0].id).toBe('cnc-lathe')
  })

  it('ignores generic words so "machine" alone suggests nothing', () => {
    expect(suggestCategories('used machine', CATS)).toEqual([])
  })

  it('caps the number of suggestions', () => {
    expect(suggestCategories('cnc lathe', CATS, 2)).toHaveLength(2)
  })
})

describe('searchTokens', () => {
  it('splits into words, drops generic ones and de-pluralises', () => {
    expect(searchTokens('Used CNC Lathes')).toEqual(['cnc', 'lathe'])
  })

  it('keeps double-s and short words intact', () => {
    expect(searchTokens('press gas')).toEqual(['press', 'gas'])
  })

  it('falls back to generic words when they are all there is', () => {
    expect(searchTokens('used machines')).toEqual(['used', 'machine'])
  })

  it('drops one-letter words and duplicates, and caps the count', () => {
    expect(searchTokens('a lathe lathe')).toEqual(['lathe'])
    expect(searchTokens('one two three four five six seven')).toHaveLength(5)
  })
})

describe('applyTextSearch', () => {
  it('adds one or-filter per word so every word has to match', () => {
    const builder = createQueryBuilder()
    applyTextSearch(builder, ['title', 'description'], 'cnc lathe')
    expect(builder.__calls).toEqual([
      ['or', 'title.ilike.%cnc%,description.ilike.%cnc%'],
      ['or', 'title.ilike.%lathe%,description.ilike.%lathe%']
    ])
  })
})
