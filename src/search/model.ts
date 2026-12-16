import { env, pipeline } from '@huggingface/transformers'
import { normalizedDot, notes } from './index'

const revision = '751bff37182d3f1213fa05d7196b954e230abad9'

export async function loadSimilarityScorer(texts = notes.map(note => note.title + '\n' + note.body)) {
  env.allowLocalModels = false
  if (env.backends.onnx?.wasm) env.backends.onnx.wasm.numThreads = 1
  const extract = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
    revision,
    device: 'wasm',
    dtype: 'q8',
  })
  const embed = async (texts: string[]): Promise<Float32Array[]> => {
    const tensor = await extract(texts, { pooling: 'mean', normalize: true })
    try {
      const [rows, dimensions] = tensor.dims
      if (rows !== texts.length || dimensions !== 384 || !(tensor.data instanceof Float32Array)) {
        throw new Error('Unexpected embedding format')
      }
      const data = tensor.data
      return texts.map((_, i) => data.slice(i * dimensions, (i + 1) * dimensions))
    } finally {
      tensor.dispose()
    }
  }

  const documents: Float32Array[] = []
  for (let start = 0; start < texts.length; start += 16) {
    documents.push(...await embed(texts.slice(start, start + 16)))
  }
  return async (query: string) => {
    const [question] = await embed([query])
    return documents.map(doc => normalizedDot(question, doc))
  }
}
