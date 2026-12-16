import { hybridSearch, keywordSearch, semanticSearch } from '../src/search'
import { loadSimilarityScorer } from '../src/search/model'

/** Expectations come from reading the six authored notes. A null target requires abstention. */
const fixtures: [string, string | null][] = [
  ['dark theme', 'appearance'],
  ['checking a citation', 'citations'],
  ['downloading semantic search', 'model'],
  ['How are keywords matched?', 'keyword'],
  ['What does the sample library cover?', 'library'],
  ['Who can read the things I type?', 'privacy'],
  ['How can I switch to a darker color scheme?', 'appearance'],
  ['What if I prefer a brighter interface?', 'appearance'],
  ['Is my input processed on my own computer?', 'privacy'],
  ['What is the tire pressure?', null],
  ['How much does model insurance cost?', null],
  ['How do I change the color of the vehicle?', null],
]

async function run() {
  const started = performance.now()
  const score = await loadSimilarityScorer()
  const initializationMs = performance.now() - started
  const rows = []
  for (const [query, expected] of fixtures) {
    const begin = performance.now()
    const similarities = await score(query)
    const methods = {
      keyword: keywordSearch(query),
      semantic: semanticSearch(query, similarities),
      hybrid: hybridSearch(query, similarities),
    }
    const ranks = Object.fromEntries(Object.entries(methods).map(([name, notes]) => [name, notes.map(note => note.id)]))
    rows.push({ query, expected, ranks, elapsedMs: performance.now() - begin })
  }
  return { initializationMs, rows }
}

run().then(result => self.postMessage({ result })).catch(error => self.postMessage({ error: String(error) }))
