import { loadSimilarityScorer } from './model'
import { hybridSearch, type WorkerReply, type WorkerRequest } from './index'

function reply(message: WorkerReply) {
  self.postMessage(message)
}

let loading: ReturnType<typeof loadSimilarityScorer> | undefined
type SearchRequest = Extract<WorkerRequest, { type: 'search' }>
let pending: SearchRequest | undefined
let busy = false

async function drainQueue() {
  if (busy || !loading) return
  busy = true
  try {
    const score = await loading
    while (pending) {
      const { id, query } = pending
      pending = undefined
      try {
        const matches = hybridSearch(query, await score(query))
        reply({ type: 'results', id, notes: matches })
      } catch {
        reply({ type: 'error', id, message: 'Semantic search failed for this question. Keyword search is available.' })
      }
    }
  } catch {
    // The init handler reports model-loading failures.
    pending = undefined
  } finally {
    busy = false
  }
}

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  if (data.type === 'init') {
    loading ??= loadSimilarityScorer()
    try {
      await loading
      reply({ type: 'ready' })
    } catch (error) {
      loading = undefined
      console.warn('Semantic model initialization failed', error)
      reply({ type: 'error', message: 'Could not load the search model. Check your connection and try again.' })
    }
  } else if (loading) {
    pending = data
    await drainQueue()
  } else {
    reply({ type: 'error', id: data.id, message: 'Enable semantic search first.' })
  }
}
