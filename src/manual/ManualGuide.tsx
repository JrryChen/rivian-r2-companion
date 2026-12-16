import { useEffect, useRef, useState } from 'react'
import { useSearch } from '../useSearch'
import { edition } from './edition'
import type { ManualIndex } from './search'
import { readManual, removeManual, saveManual } from './storage'
import './manual-guide.css'

interface OpenGuide {
  index: ManualIndex
  url: string
  saved: boolean
}

const pageSize = 10

function GuideHeadings({ guide }: { guide: OpenGuide }) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const { model, result, ranking, search, enable } = useSearch(guide.index.search, guide.index.hybridSearch, guide.index.texts)
  const headings = query.trim() ? result?.notes ?? [] : guide.index.pages
  const start = Math.min(page, Math.max(0, Math.ceil(headings.length / pageSize) - 1)) * pageSize
  const end = Math.min(start + pageSize, headings.length)

  return <section className="guide-headings" aria-labelledby="headings-title">
    <h2 id="headings-title">Find a section</h2>
    <p className="guide-description">Search the PDF’s bookmarked headings. Open a cited page to read the instructions, diagrams and warnings together.</p>
    <label className="manual-query">
      <span>Search guide headings</span>
      <input type="search" value={query} maxLength={500} placeholder="Enter a topic or section name"
        onChange={event => { setQuery(event.target.value); search(event.target.value); setPage(0) }} />
    </label>
    <div className="guide-model">
      {(model === 'idle' || model === 'error') && <button className="outline" onClick={enable}>
        {model === 'error' ? 'Retry semantic heading search' : 'Enable semantic heading search'}
      </button>}
      <p className="guide-description" role="status">{{
        idle: 'Use keyword search now, or download the 23 MB model and runtime to find related headings.',
        loading: 'Preparing heading search on this device. Keywords are available.',
        ready: 'Hybrid heading search ready.',
        error: 'Model unavailable. You can still search by keyword.',
      }[model]}</p>
    </div>
    <p className="guide-count" role="status">
      {headings.length ? `Showing ${start + 1}–${end} of ${headings.length} headings` : ranking ? 'Looking for related headings…' : 'No matching headings. Try a different term or open the complete guide.'}
    </p>
    <ul aria-label="Guide headings" className="guide-list">
      {headings.slice(start, end).map(heading => <li key={heading.id}>
        {heading.section && <p className="guide-path">{heading.section}</p>}
        <h3>{heading.title}</h3>
        <div className="page-citations">
          <span>PDF page {heading.pageLabel}</span>
          <a href={guide.url + '#page=' + heading.pageNumber} target="_blank" rel="noopener noreferrer"
            aria-label={'Open local PDF, page ' + heading.pageLabel}>Local PDF <span aria-hidden="true">↗</span></a>
          <a href={heading.citationUrl} target="_blank" rel="noopener noreferrer"
            aria-label={'Open official PDF, page ' + heading.pageLabel}>Official PDF <span aria-hidden="true">↗</span></a>
        </div>
      </li>)}
    </ul>
    {headings.length > pageSize && <nav className="guide-pagination" aria-label="Heading results">
      <button type="button" className="outline" disabled={start === 0} onClick={() => setPage(start / pageSize - 1)}>Previous</button>
      <button type="button" className="outline" disabled={end === headings.length} onClick={() => setPage(start / pageSize + 1)}>Next</button>
    </nav>}
  </section>
}

type Stage = 'restoring' | 'downloading' | 'verifying' | 'saving' | 'removing' | 'idle'

export default function ManualGuide() {
  const [guide, setGuide] = useState<OpenGuide>()
  const [stage, setStage] = useState<Stage>('restoring')
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [hasStored, setHasStored] = useState(false)
  const operation = useRef<AbortController | undefined>(undefined)

  function openGuide(file: Blob, index: ManualIndex, saved: boolean) {
    // A file picker can return a verified PDF with an empty MIME type.
    const pdf = file.type === 'application/pdf' ? file : file.slice(0, file.size, 'application/pdf')
    setGuide({ index, url: URL.createObjectURL(pdf), saved })
  }

  useEffect(() => () => {
    if (guide) URL.revokeObjectURL(guide.url)
  }, [guide])

  async function parse(file: Blob, signal: AbortSignal) {
    const { importManual } = await import('./import')
    signal.throwIfAborted()
    return importManual(file, { signal, onProgress: (done, total) => {
      if (!signal.aborted) setProgress(`Reading headings · ${done} of ${total}`)
    } })
  }

  useEffect(() => {
    const controller = new AbortController()
    operation.current = controller
    const { signal } = controller
    async function restore() {
      try {
        const file = await readManual().catch(() => undefined)
        if (signal.aborted || file === null) return
        if (!file) {
          await download(signal)
          return
        }
        setHasStored(true)
        const index = await parse(file, signal)
        if (!signal.aborted) openGuide(file, index, true)
      } catch {
        if (!signal.aborted) setError('Could not open the saved guide. Choose the supported PDF to try again.')
      } finally {
        if (!signal.aborted) setStage('idle')
      }
    }
    void restore()
    return () => operation.current?.abort()
  }, [])

  function begin(stage: Stage) {
    operation.current?.abort()
    const controller = new AbortController()
    operation.current = controller
    setError('')
    setProgress('')
    setStage(stage)
    return controller.signal
  }

  async function download(signal: AbortSignal) {
    try {
      setStage('downloading')
      const response = await fetch(edition.pdfUrl, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
      if (!response.ok) throw new Error('Download failed')
      const file = await response.blob()
      signal.throwIfAborted()
      await choose(file, signal)
    } catch {
      if (!signal.aborted) {
        setStage('idle')
        setError('Could not download the official guide. Retry or open your local PDF.')
      }
    }
  }

  async function choose(file: Blob, signal = begin('verifying')) {
    setStage('verifying')
    try {
      const index = await parse(file, signal)
      if (signal.aborted) return
      setStage('saving')
      try {
        await saveManual(file)
      } catch {
        if (signal.aborted) return
        if (hasStored || guide?.saved) {
          setError('Could not save the replacement. Your previous guide is still stored.')
        } else {
          openGuide(file, index, false)
          setError('Browser storage is unavailable. You can use this guide for this visit.')
        }
        return
      }
      if (!signal.aborted) {
        setHasStored(true)
        openGuide(file, index, true)
      }
    } catch (reason) {
      if (!signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not open this PDF. Choose the supported edition.')
    } finally {
      if (!signal.aborted) setStage('idle')
    }
  }

  async function remove() {
    const signal = begin('removing')
    try {
      if (hasStored) await removeManual()
      if (!signal.aborted) {
        setGuide(undefined)
        setHasStored(false)
      }
    } catch {
      if (!signal.aborted) setError('Could not remove the saved guide. Try again.')
    } finally {
      if (!signal.aborted) setStage('idle')
    }
  }

  const pending = stage === 'restoring' || stage === 'saving' || stage === 'removing'
  const status = {
    restoring: progress || 'Checking this browser for a saved guide…',
    downloading: 'Downloading the official guide…',
    verifying: progress || 'Verifying the PDF edition…',
    saving: 'Saving the verified guide in this browser…',
    removing: 'Removing the saved guide…',
    idle: guide?.saved ? 'Saved in this browser.' : '',
  }[stage]

  return <section id="owners-guide" className="manual-guide" aria-labelledby="guide-title">
    <header className="guide-header">
      <h1 id="guide-title">Owner’s Guide</h1>
      <p>Search the verified R2 guide and open the original pages. Your browser downloads the guide from Rivian once and saves it on this device.</p>
      <a className="text-link" href="https://rivian.com/support/article/r2-owners-guide" target="_blank"
        rel="noopener noreferrer">Get the official guide <span aria-hidden="true">↗</span></a>
    </header>
    <section className="guide-edition panel" aria-labelledby="guide-edition-title">
      <div>
        <p className="eyebrow">{guide ? 'Verified edition' : 'Supported edition'}</p>
        <h2 id="guide-edition-title">{edition.title}</h2>
        <p className="guide-description">{edition.market} · {edition.language} · {edition.published}</p>
        <p>Model year {edition.modelYear} · Software {edition.softwareVersion}</p>
        {guide && <a className="text-link" href={guide.url} target="_blank" rel="noopener noreferrer">
          Open complete guide · {guide.index.pageCount} pages <span aria-hidden="true">↗</span></a>}
      </div>
      <div className="guide-management">
        <div className="guide-actions">
          {!guide && stage === 'idle' && <button type="button" className="choose-guide"
            onClick={() => void download(begin('downloading'))}>Load official guide</button>}
          <input type="file" id="manual-file" className="sr-only" accept=".pdf,application/pdf" disabled={pending}
            onChange={event => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              if (file) void choose(file)
            }} />
          <label className="local-guide-option" htmlFor="manual-file">Open a local PDF</label>
          {(guide || hasStored) && <button type="button" className="text-link" disabled={pending} onClick={remove}>Remove guide</button>}
        </div>
        <p role="status" className="guide-status">{status}</p>
        {error && <p role="alert" className="guide-error">{error}</p>}
      </div>
    </section>
    {guide && <GuideHeadings key={guide.url} guide={guide} />}
  </section>
}
