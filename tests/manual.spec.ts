import { expect, test } from '@playwright/test'
import { edition } from '../src/manual/edition'

const filePath = 'r2-owners-guide/r2-my27-og-en-us-2026410.pdf'

test('upgrades a v1 browser and rejects a renamed file without losing history', async ({ page }) => {
  await page.route(edition.pdfUrl, route => route.abort())
  // Use an empty same-origin document so the app cannot create v2 before the fixture.
  await page.route('**/migration-fixture', route => route.fulfill({ contentType: 'text/html', body: '<title>Migration</title>' }))
  await page.goto('migration-fixture')
  await page.evaluate(async () => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('r2-companion', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('preferences')
      request.onsuccess = () => {
        const db = request.result
        const tx = db.transaction('preferences', 'readwrite')
        tx.objectStore('preferences').put(['earlier question'], 'recent-questions')
        tx.oncomplete = () => { db.close(); resolve() }
        tx.onabort = () => reject(tx.error)
      }
      request.onerror = () => reject(request.error)
    })
  })
  await page.goto('./')
  await expect(page.getByRole('button', { name: 'earlier question' })).toBeVisible()
  await page.getByRole('link', { name: 'Owner’s Guide', exact: true }).click()
  await page.getByLabel('Open a local PDF').setInputFiles({
    name: 'r2-my27-og-en-us-2026410.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-other'),
  })
  await expect(page.getByRole('alert')).toContainText('Unverified edition')
  await expect(page.getByRole('searchbox', { name: 'Search guide headings' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Sample library' }).click()
  await expect(page.getByRole('button', { name: 'earlier question' })).toBeVisible()
})

test('@guide imports the owner file locally, cites original pages, persists and removes it', async ({ page, context, baseURL }) => {
  test.setTimeout(90_000)
  const violations: string[] = []
  // Serve local app assets only. Reject uploads and any external asset fetch.
  await context.route('**/*', async route => {
    if (route.request().url() === edition.pdfUrl) return route.abort()
    const request = route.request()
    if (!['GET', 'HEAD'].includes(request.method()) || new URL(request.url()).origin !== new URL(baseURL!).origin) {
      violations.push(request.method() + ' ' + new URL(request.url()).origin)
      return route.abort()
    }
    return route.continue()
  })
  await page.goto('./#owners-guide')
  const picker = page.getByLabel('Open a local PDF')
  const started = Date.now()
  await picker.setInputFiles(filePath)
  await expect(page.getByText('Verified edition', { exact: true })).toBeVisible()
  await expect(page.getByText('Saved in this browser.', { exact: true })).toBeVisible()
  console.log('Import to visible guide (ms)', Date.now() - started)
  await expect(page.getByText('Showing 1–10 of 328 headings')).toBeVisible()
  const query = page.getByRole('searchbox', { name: 'Search guide headings' })
  await query.fill('fob software')
  const local = page.getByRole('link', { name: 'Open local PDF, page 30' })
  await expect(local).toHaveAttribute('href', /^blob:.*#page=30$/)
  const blobUrl = await local.getAttribute('href')
  const blobMeta = await page.evaluate(async url => {
    const file = await (await fetch(url!)).blob()
    return { size: file.size, type: file.type }
  }, blobUrl)
  expect(blobMeta).toEqual({ size: edition.size, type: 'application/pdf' })
  await expect(page.getByRole('link', { name: 'Open official PDF, page 30' })).toHaveAttribute('href', edition.pdfUrl + '#page=30')
  await picker.setInputFiles({ name: 'wrong.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(edition.size) })
  await expect(page.getByRole('alert')).toContainText('Unverified edition')
  await expect(local).toBeVisible()
  await page.reload()
  await expect(page.getByText('Verified edition', { exact: true })).toBeVisible()
  await query.fill('xylophone')
  await expect(page.getByText(/No matching headings/)).toBeVisible()
  await page.getByRole('button', { name: 'Remove guide' }).click()
  await expect(query).toHaveCount(0)
  await page.reload()
  await expect(picker).toBeEnabled()
  await expect(query).toHaveCount(0)
  expect(violations).toEqual([])
})

test('@guide finds a paraphrase in the imported bookmarks with the real model', async ({ page, context }) => {
  await page.route(edition.pdfUrl, route => route.abort())
  test.setTimeout(180_000)
  await page.goto('./#owners-guide')
  await page.getByLabel('Open a local PDF').setInputFiles(filePath)
  const query = page.getByRole('searchbox', { name: 'Search guide headings' })
  await query.fill('Where do I read about updating the car software?')
  await expect(page.getByText(/No matching headings/)).toBeVisible()
  await page.getByRole('button', { name: 'Enable semantic heading search' }).click()
  await expect(page.getByText('Hybrid heading search ready.')).toBeVisible({ timeout: 150_000 })
  const firstHit = page.getByRole('list', { name: 'Guide headings' }).getByRole('listitem').first()
  await expect(firstHit.getByRole('link', { name: /Open official/ })).toHaveAttribute('href', edition.pdfUrl + '#page=28')
  await context.setOffline(true)
  await query.fill('Where are the dangers of high voltage described?')
  await expect(firstHit.getByRole('link', { name: /Open official/ })).toHaveAttribute('href', edition.pdfUrl + '#page=13')
})

test('@guide handles storage pressure on initial import and replacement', async ({ page }) => {
  await page.route(edition.pdfUrl, route => route.abort())
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (...args: Parameters<typeof put>) {
      if (this.name === 'manual' && sessionStorage.getItem('simulate-full-storage') === 'yes') {
        throw new DOMException('Test storage limit', 'QuotaExceededError')
      }
      return put.apply(this, args)
    }
  })
  await page.goto('./#owners-guide')
  await page.evaluate(() => sessionStorage.setItem('simulate-full-storage', 'yes'))
  const picker = page.getByLabel('Open a local PDF')
  const query = page.getByRole('searchbox', { name: 'Search guide headings' })
  await picker.setInputFiles(filePath)
  await expect(page.getByRole('alert')).toContainText('for this visit')
  await query.fill('fob software')
  await expect(page.getByRole('link', { name: 'Open local PDF, page 30' })).toBeVisible()
  await page.reload()
  await expect(picker).toBeEnabled()
  await expect(query).toHaveCount(0)

  await page.evaluate(() => sessionStorage.removeItem('simulate-full-storage'))
  await picker.setInputFiles(filePath)
  await expect(page.getByText('Saved in this browser.', { exact: true })).toBeVisible()
  await page.evaluate(() => sessionStorage.setItem('simulate-full-storage', 'yes'))
  await picker.setInputFiles(filePath)
  await expect(page.getByRole('alert')).toContainText('previous guide is still stored')
  await page.reload()
  await query.fill('fob software')
  await expect(page.getByRole('link', { name: 'Open local PDF, page 30' })).toBeVisible()
})

test('@guide automatically opens the official edition and reuses it on reload', async ({ page }) => {
  let downloads = 0
  await page.route(edition.pdfUrl, route => {
    downloads++
    return route.fulfill({ path: filePath, contentType: 'application/pdf' })
  })
  await page.goto('./#owners-guide')
  const saved = page.getByText('Saved in this browser.', { exact: true })
  await expect(saved).toBeVisible()
  await page.reload()
  await expect(saved).toBeVisible()
  expect(downloads).toBe(1)
  await page.getByRole('button', { name: 'Remove guide' }).click()
  const load = page.getByRole('button', { name: 'Load official guide' })
  await expect(load).toBeVisible()
  await page.reload()
  await expect(load).toBeVisible()
  expect(downloads).toBe(1)
  await load.click()
  await expect(saved).toBeVisible()
  expect(downloads).toBe(2)
})
