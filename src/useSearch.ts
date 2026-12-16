import { useEffect, useRef, useState } from 'react'
import type { WorkerReply, WorkerRequest } from './search'

type ModelState = 'idle' | 'loading' | 'ready' | 'error'
interface SearchResult<T> {
  query: string
  notes: T[]
  mode: 'Keyword' | 'Hybrid'
}

function dispatch(worker: Worker, message: WorkerRequest) {
  worker.postMessage(message)
}

export function useSearch<T>(
  keywordSearch: (query: string) => T[],
  hybridSearch: (query: string, similarities: number[]) => T[],
  texts?: string[],
  active = true,
) {
  const [model, setModel] = useState<ModelState>('idle')
  const [result, setResult] = useState<SearchResult<T>>()
  const [ranking, setRanking] = useState(false)
  const worker = useRef<Worker | null>(null)
  const latest = useRef({ id: 0, query: '' })
  const ready = useRef(false)

  useEffect(() => {
    if (!active) {
      ready.current = false
      setModel('idle')
      setRanking(false)
      setResult(undefined)
      latest.current = { id: 0, query: '' }
    }
    return () => {
      worker.current?.terminate()
      worker.current = null
    }
  }, [active])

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
          setResult({ query: latest.current.query, notes: hybridSearch(latest.current.query, data.similarities), mode: 'Hybrid' })
          setRanking(false)
        } else if (data.type === 'error' && (data.id === undefined || data.id === latest.current.id)) {
          fallBack()
        }
      }
      dispatch(target, { type: 'init', texts })
    } catch {
      fallBack()
    }
  }

  function search(query: string) {
    latest.current = { id: latest.current.id + 1, query }
    setResult({ query, notes: keywordSearch(query), mode: 'Keyword' })
    if (query.trim() && ready.current && worker.current) sendQuery(worker.current)
    else setRanking(false)
  }

  return { model, result, ranking, search, enable }
}
