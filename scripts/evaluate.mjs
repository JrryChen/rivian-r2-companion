// Build the evaluation entry outside the published site. Only the model and WASM assets use the network.
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'

const guideFile = process.argv[2]
const entry = guideFile ? 'scripts/evaluate-guide.worker.ts' : 'scripts/evaluate.worker.ts'
const outDir = await mkdtemp(join(tmpdir(), 'r2-evaluation-'))
let server
let browser
try {
  const entries = guideFile ? { evaluate: entry, importer: 'src/manual/import.ts' } : { evaluate: entry }
  await build({
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    build: { outDir, rolldownOptions: { input: entries, preserveEntrySignatures: 'strict', output: { entryFileNames: '[name].js' } } },
  })
  await writeFile(join(outDir, 'index.html'), '<!doctype html><title>R2 retrieval evaluation</title><input type="file">')
  server = await preview({ configFile: false, logLevel: 'error', build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
  browser = await chromium.launch({ channel: process.env.EVAL_CHROME_CHANNEL })
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls.local[0])
  if (guideFile) await page.locator('input').setInputFiles(guideFile)
  const result = await page.evaluate(async () => {
    const file = document.querySelector('input').files[0]
    let guide
    if (file) {
      const { importManual } = await import('./importer.js')
      const { pages, pageCount } = await importManual(file)
      guide = { pages, pageCount }
    }
    return new Promise((resolve, reject) => {
      const worker = new Worker('./evaluate.js', { type: 'module' })
      if (guide) worker.postMessage(guide)
      const timeout = setTimeout(() => reject(new Error('Evaluation timed out after three minutes')), 180000)
      worker.onerror = event => { clearTimeout(timeout); reject(new Error(event.message)) }
      worker.onmessage = ({ data }) => {
        clearTimeout(timeout)
        if (data.error) reject(new Error(data.error))
        else resolve(data.result)
      }
    })
  })
  const metrics = summarize(result.rows)
  const splits = [...new Set(result.rows.map(row => row.split).filter(Boolean))]
  const metricsBySplit = Object.fromEntries(splits.map(split =>
    [split, summarize(result.rows.filter(row => row.split === split))]))
  console.log(JSON.stringify({ browser: browser.version(), ...result, metrics, metricsBySplit }, null, 2))
} finally {
  await browser?.close()
  await server?.close()
  await rm(outDir, { recursive: true, force: true })
}

function summarize(rows) {
  const supported = rows.filter(row => row.expected !== null)
  const unknowns = rows.filter(row => row.expected === null)
  const metrics = {}
  for (const method of ['keyword', 'semantic', 'hybrid']) {
    const ranks = supported.map(row => row.ranks[method].indexOf(row.expected) + 1)
    const correctAbstentions = unknowns.filter(row => !row.ranks[method].length).length
    const correctReturns = supported.filter(row => row.ranks[method].length > 0).length
    metrics[method] = {
      recallAt5: ranks.filter(r => r > 0 && r <= 5).length / supported.length,
      MRR: ranks.reduce((sum, r) => sum + (r ? 1 / r : 0), 0) / supported.length,
      top1: ranks.filter(r => r === 1).length / supported.length,
      unknownAbstention: correctAbstentions / unknowns.length,
      abstentionAccuracy: (correctAbstentions + correctReturns) / rows.length,
    }
  }
  return metrics
}
