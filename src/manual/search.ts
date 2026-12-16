import MiniSearch from 'minisearch'
import { semanticCandidates, fuseRanks } from '../search'
import { edition } from './edition'

export interface ManualPage {
  id: string
  title: string
  section: string
  pageNumber: number
  pageLabel: string
  citationUrl: string
}

export interface ManualIndex {
  pages: readonly ManualPage[]
  pageCount: number
  search(query: string): ManualPage[]
  hybridSearch(query: string, similarities: number[]): ManualPage[]
  texts: string[]
}

export function createManualIndex(pages: ManualPage[], pageCount: number): ManualIndex {
  const byId = new Map(pages.map(page => [page.id, page]))
  const keywords = new MiniSearch<ManualPage>({ fields: ['title', 'section'] })
  keywords.addAll(pages)
  function search(query: string) {
    return keywords.search(query.trim(), { combineWith: 'AND', boost: { title: 4 } })
      .map(result => byId.get(result.id)!)
  }
  return {
    pages, pageCount, search,
    texts: pages.map(item => [item.section, item.title].join('\n')),
    hybridSearch(query, similarities) {
      if (!query.trim()) return []
      const keyword = search(query)
      return fuseRanks(keyword, semanticCandidates(pages, similarities, !keyword.length))
    },
  }
}

export function pageCitation(pageNumber: number) {
  return edition.pdfUrl + '#page=' + pageNumber
}
