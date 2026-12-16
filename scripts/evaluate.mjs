// Build the evaluation entry outside the published site. Only the model and WASM assets use the network.
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'

const outDir = await mkdtemp(join(tmpdir(), 'r2-evaluation-'))
let server
let browser
try {
  await build({
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    build: { outDir, lib: { entry: 'scripts/evaluate.worker.ts', formats: ['es'], fileName: () => 'evaluate.js' } },
  })
  await writeFile(join(outDir, 'index.html'), '<!doctype html><title>R2 retrieval evaluation</title>')
  server = await preview({ configFile: false, logLevel: 'error', build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
  browser = await chromium.launch({ channel: process.env.EVAL_CHROME_CHANNEL })
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls.local[0])
  const result = await page.evaluate(() => new Promise((resolve, reject) => {
    const worker = new Worker('./evaluate.js', { type: 'module' })
    const timeout = setTimeout(() => reject(new Error('Evaluation timed out after three minutes')), 180000)
    worker.onerror = event => { clearTimeout(timeout); reject(new Error(event.message)) }
    worker.onmessage = ({ data }) => {
      clearTimeout(timeout)
      if (data.error) reject(new Error(data.error))
      else resolve(data.result)
    }
  }))
  const supported = result.rows.filter(row => row.expected !== null)
  const unknowns = result.rows.filter(row => row.expected === null)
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
      abstentionAccuracy: (correctAbstentions + correctReturns) / result.rows.length,
    }
  }
  console.log(JSON.stringify({ browser: browser.version(), ...result, metrics }, null, 2))
} finally {
  await browser?.close()
  await server?.close()
  await rm(outDir, { recursive: true, force: true })
}
