import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import { edition } from './edition'
import { createManualIndex, pageCitation, type ManualPage } from './search'

type Outline = Awaited<ReturnType<PDFDocumentProxy['getOutline']>>
interface Options {
  signal?: AbortSignal
  onProgress?: (completed: number, total: number) => void
}

function bookmarks(nodes: Outline, prefix = '', ancestors: string[] = []): {
  id: string; title: string; section: string; dest: Outline[number]['dest']
}[] {
  return nodes.flatMap((node, index) => {
    const id = prefix + (index + 1)
    const title = node.title.trim()
    return [
      { id, title, section: ancestors.join(' › '), dest: node.dest },
      ...bookmarks(node.items, id + '.', [...ancestors, title]),
    ]
  })
}

const unsupported = 'Unverified edition. Choose the U.S. November 2026 R2 guide for software 2026.41.'

export async function importManual(file: Blob, { signal, onProgress }: Options = {}) {
  signal?.throwIfAborted()
  if (file.size !== edition.size) throw new Error(unsupported)
  const bytes = new Uint8Array(await file.arrayBuffer())
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  if (Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('') !== edition.sha256) {
    throw new Error(unsupported)
  }
  signal?.throwIfAborted()

  // Read navigation metadata only. This edition disables copying of page content.
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  signal?.throwIfAborted()
  GlobalWorkerOptions.workerSrc = workerUrl
  const task = getDocument({ data: bytes, useSystemFonts: false })
  const cancel = () => { void task.destroy().catch(() => {}) }
  signal?.addEventListener('abort', cancel, { once: true })
  try {
    const pdf = await task.promise
    const entries = bookmarks((await pdf.getOutline()) ?? [])
    const labels = await pdf.getPageLabels()
    const pages: ManualPage[] = []
    for (const [i, { id, title, section, dest }] of entries.entries()) {
      signal?.throwIfAborted()
      const destination = typeof dest === 'string' ? await pdf.getDestination(dest) : dest
      if (title && destination?.length) {
        const target = destination[0]
        const index = typeof target === 'number' ? target : await pdf.getPageIndex(target)
        if (Number.isInteger(index) && index >= 0 && index < pdf.numPages) {
          const pageNumber = index + 1
          pages.push({ id, title, section, pageNumber, pageLabel: labels?.[index] || String(pageNumber), citationUrl: pageCitation(pageNumber) })
        }
      }
      if ((i + 1) % 25 === 0 || i + 1 === entries.length) onProgress?.(i + 1, entries.length)
    }
    if (!pages.length) throw new Error('This PDF has no navigable headings.')
    return createManualIndex(pages, pdf.numPages)
  } finally {
    signal?.removeEventListener('abort', cancel)
    await task.destroy()
  }
}
