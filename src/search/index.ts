import MiniSearch from 'minisearch'
import { notes, type Note } from './corpus'

export { notes, sampleVersion, type Note } from './corpus'

export type WorkerRequest = { type: 'init'; texts?: string[] } | { type: 'search'; id: number; query: string }
export type WorkerReply =
  | { type: 'ready' }
  | { type: 'results'; id: number; similarities: number[] }
  | { type: 'error'; id?: number; message: string }

const ignored = new Set('a about an and are as at be can could do does for from how i if in into is it me my of on or r2 rivian s should that the their there these this to using was what when where which who will with would you your'.split(' '))

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(token => !ignored.has(token))
}

const index = new MiniSearch<Note>({ fields: ['title', 'section', 'body'], tokenize })
index.addAll([...notes])
const byId = new Map(notes.map(note => [note.id, note]))

export function keywordSearch(query: string): Note[] {
  const terms = new Set(tokenize(query))
  if (!terms.size) return []

  return index.search(query, { boost: { title: 3, section: 2 } })
    .filter(hit => hit.queryTerms.length / terms.size >= 0.5)
    .map(hit => byId.get(hit.id)!)
}

/** Both inputs must be L2-normalized by the same embedding pipeline. */
export function normalizedDot(a: Float32Array, b: Float32Array): number {
  if (!a.length || a.length !== b.length) throw new Error('Incompatible embedding dimensions')
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i]
  return sum
}

/** Development thresholds for the sample library. Scores do not express confidence. */
export function semanticCandidates<T>(records: readonly T[], similarities: readonly number[], requireClearWinner: boolean): T[] {
  if (similarities.length !== records.length) throw new Error('Missing document similarities')
  const sorted = records.map((note, i) => ({ note, cosine: similarities[i] }))
    .filter(hit => Number.isFinite(hit.cosine))
    .sort((a, b) => b.cosine - a.cosine)
  const [first, second] = sorted
  if (requireClearWinner && (!first || first.cosine < 0.50 || first.cosine - (second?.cosine ?? 0) < 0.06)) return []

  return sorted.filter(hit => hit.cosine >= 0.42).map(hit => hit.note)
}

export function semanticSearch(query: string, similarities: readonly number[]): Note[] {
  if (!tokenize(query).length) return []
  return semanticCandidates(notes, similarities, true)
}

export function hybridSearch(query: string, similarities: readonly number[]): Note[] {
  if (!tokenize(query).length) return []
  const lexical = keywordSearch(query)
  const semantic = semanticCandidates(notes, similarities, !lexical.length)
  return fuseRanks(lexical, semantic)
}

export function fuseRanks<T>(lexical: readonly T[], semantic: readonly T[]): T[] {
  const scores = new Map<T, number>()
  for (const ranking of [lexical, semantic]) {
    ranking.forEach((note, rank) => {
      scores.set(note, (scores.get(note) ?? 0) + 1 / (10 + rank + 1))
    })
  }
  return [...scores].sort((a, b) => b[1] - a[1]).map(([note]) => note)
}
