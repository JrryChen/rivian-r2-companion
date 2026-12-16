import { expect, it } from 'vitest'
import { createManualIndex, pageCitation, type ManualPage } from './search'

function heading(id: string, title: string, section: string, pageNumber: number): ManualPage {
  return { id, title, section, pageNumber, pageLabel: String(pageNumber), citationUrl: pageCitation(pageNumber) }
}

it('retains distinct headings at the same destination and ranks within section context', () => {
  const pages = [heading('1', 'Trail diary', '', 5), heading('1.1', 'First entry', 'Trail diary', 5),
    heading('2', 'Camp diary', '', 8), heading('2.1', 'First entry', 'Camp diary', 8)]
  const index = createManualIndex(pages, 8)
  expect(index.pages).toHaveLength(4)
  expect(index.search('camp entry')).toEqual([pages[3]])
  expect(index.search('microwave')).toEqual([])
  expect(index.hybridSearch('trip journal', [0.61, 0.23, 0.32, 0.01])[0]).toBe(pages[0])
  expect(index.hybridSearch('miscellaneous', [0.31, 0.23, 0.32, 0.01])).toEqual([])
})
