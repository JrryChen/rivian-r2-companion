import { chapterFamilies, unsupportedQuestions } from './guide-navigation-cases'
import { createManualIndex, type ManualPage } from '../src/manual/search'
import { loadSimilarityScorer } from '../src/search/model'
import { semanticCandidates } from '../src/search'

// Original navigation questions. Labels identify physical pages checked in the source.
// Fix labels before the first model run; the final four cases are reserved for reporting.
const cases: [string, number | null][] = [
  ['fob software', 30],
  ['driver side exterior', 16],
  ['power outlets overview', 24],
  ['What do the warning symbols mean?', 12],
  ['Where is the drawing of the back of the cabin?', 22],
  ['espresso machine recipe', null],
  ['interior cargo', 23],
  ['Where are the dangers of high voltage described?', 13],
  ['Where do I read about updating the car software?', 28],
  ['What is my monthly insurance premium?', null],
]

async function evaluate(pages: ManualPage[], pageCount: number) {
  const started = performance.now()
  const index = createManualIndex(pages, pageCount)
  const score = await loadSimilarityScorer(index.texts)
  const initializationMs = performance.now() - started
  const rows = []
  const fixtures = [
    ...cases.map(([query, expected], i) => ({ split: i < 6 ? 'development' : 'held-out', query, expected })),
    ...chapterFamilies.flatMap(([expected, ...queries]) =>
      queries.map(query => ({ split: 'cross-chapter', query, expected }))),
    ...unsupportedQuestions.map(query => ({ split: 'cross-chapter', query, expected: null })),
  ]
  for (const { split, query, expected } of fixtures) {
    const begin = performance.now()
    const similarities = await score(query)
    const keyword = index.search(query)
    const semantic = semanticCandidates(index.pages, similarities, true)
    const hybrid = index.hybridSearch(query, similarities)
    const ranks = Object.fromEntries(Object.entries({ keyword, semantic, hybrid }).map(([method, hits]) =>
      [method, [...new Set(hits.map(hit => hit.pageNumber))]]))
    rows.push({ split, query, expected, ranks, elapsedMs: performance.now() - begin })
  }
  return { headingCount: index.pages.length, initializationMs, rows }
}

self.onmessage = ({ data }: MessageEvent<{ pages: ManualPage[]; pageCount: number }>) => {
  evaluate(data.pages, data.pageCount).then(result => self.postMessage({ result })).catch(error => self.postMessage({ error: String(error) }))
}
