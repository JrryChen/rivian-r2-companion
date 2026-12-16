import { describe, expect, it } from 'vitest'
import { hybridSearch, keywordSearch, normalizedDot, notes } from './index'

function scores(values: Record<string, number>) {
  return notes.map(note => values[note.id] ?? 0)
}

describe('sample note retrieval', () => {
  it('retains a unique source for every note', () => {
    expect(new Set(notes.map(note => note.id)).size).toBe(notes.length)
    expect(notes.every(note => note.body.length && note.section.length)).toBe(true)
  })

  it.each([
    ['dark theme', 'appearance'],
    ['checking a citation', 'citations'],
    ['downloading semantic search', 'model'],
  ])('locates the note for %s', (query, id) => {
    expect(keywordSearch(query)[0]?.id).toBe(id)
  })

  it.each(['  ', 'how do I', 'install a child seat', 'emergency battery coolant discharge'])('abstains for %s', query => {
    expect(keywordSearch(query)).toEqual([])
    expect(hybridSearch(query, scores({}))).toEqual([])
  })

  it('retrieves an independently supported paraphrase without shared words', () => {
    const query = 'nighttime palette'
    expect(keywordSearch(query)).toEqual([])
    expect(hybridSearch(query, scores({ appearance: 0.58, privacy: 0.33 }))[0]?.id).toBe('appearance')
  })

  it('abstains on weak or ambiguous semantic-only evidence', () => {
    expect(hybridSearch('nighttime palette', scores({ appearance: 0.46 }))).toEqual([])
    expect(hybridSearch('nighttime palette', scores({ appearance: 0.58, privacy: 0.56 }))).toEqual([])
  })

  it('combines independent ranks for a shared source', () => {
    const matches = hybridSearch('citation', scores({ citations: 0.66, privacy: 0.7 }))
    expect(matches[0]?.id).toBe('citations')
    expect(new Set(matches).size).toBe(matches.length)
  })

  it('uses signed cosine for normalized vectors', () => {
    const x = Float32Array.of(1, 0)
    expect(normalizedDot(x, x)).toBe(1)
    expect(normalizedDot(x, Float32Array.of(0, 1))).toBe(0)
    expect(normalizedDot(x, Float32Array.of(-1, 0))).toBe(-1)
    expect(() => normalizedDot(x, Float32Array.of(1))).toThrow()
    expect(() => hybridSearch('theme', [])).toThrow()
  })
})
