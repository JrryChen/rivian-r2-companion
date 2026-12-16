import { useEffect, useRef, useState } from 'react'
import { keywordSearch, type Note, type WorkerReply, type WorkerRequest } from './search'

type ModelState = 'idle' | 'loading' | 'ready' | 'error'
interface SearchResult {
  query: string
  notes: Note[]
  mode: 'Keyword' | 'Hybrid'
}

function dispatch(worker: Worker, message: WorkerRequest) {
  worker.postMessage(message)
}

export function useSearch() {
  const [model, setModel] = useState<ModelState>('idle')
  const [result, setResult] = useState<SearchResult>()
  const [ranking, setRanking] = useState(false)
  const worker = useRef<Worker | null>(null)
  const latest = useRef({ id: 0, query: '' })
  const ready = useRef(false)

  useEffect(() => () => {
    worker.current?.terminate()
    worker.current = null
  }, [])

  function fallBack() {
    worker.current?.terminate()
    worker.current = null
    ready.current = false
    setModel('error')
    setRanking(false)
    const { query } = latest.current
    if (query) setResult({ query, notes: keywordSearch(query), mode: 'Keyword' })
  }

  function sendQuery(target: Worker) {
    setRanking(true)
    try {
      dispatch(target, { type: 'search', ...latest.current })
    } catch {
      fallBack()
    }
  }

  function enable() {
    if (worker.current) return
    setModel('loading')
    try {
      const target = new Worker(new URL('./search/semantic.worker.ts', import.meta.url), { type: 'module' })
      worker.current = target
      const handleFailure = () => {
        if (worker.current === target) fallBack()
      }
      target.onerror = handleFailure
      target.onmessageerror = handleFailure
      target.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
        if (worker.current !== target) return
        if (data.type === 'ready') {
          ready.current = true
          setModel('ready')
          if (latest.current.query) sendQuery(target)
        } else if (data.type === 'results') {
          if (data.id !== latest.current.id) return
          setResult({ query: latest.current.query, notes: data.notes, mode: 'Hybrid' })
          setRanking(false)
        } else if (data.type === 'error' && (data.id === undefined || data.id === latest.current.id)) {
          fallBack()
        }
      }
      dispatch(target, { type: 'init' })
    } catch {
      fallBack()
    }
  }

  function search(query: string) {
    latest.current = { id: latest.current.id + 1, query }
    setResult({ query, notes: keywordSearch(query), mode: 'Keyword' })
    if (ready.current && worker.current) sendQuery(worker.current)
  }

  return { model, result, ranking, search, enable }
}
