import { expect, test } from '@playwright/test'

test('keyword result cites its complete local source and keeps the question on device', async ({ page, baseURL }) => {
  const external: string[] = []
  page.on('request', request => {
    if (new URL(request.url()).origin !== new URL(baseURL!).origin) external.push(request.url())
  })
  await page.goto('./')
  await page.getByRole('searchbox', { name: 'Question' }).fill('dark theme')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  const results = page.getByRole('region', { name: 'Search results' })
  const source = results.getByRole('link', { name: /Read source: Light and dark themes/ })
  const passage = await source.locator('..').locator('p').innerText()
  await source.click()
  await expect(page).toHaveURL(/#note-appearance$/)
  await expect(page.locator('#note-appearance')).toContainText(passage)
  expect(external).toEqual([])
})

test('abstains on an unsupported question and can clear persisted history', async ({ page }) => {
  await page.goto('./')
  const query = 'How much coolant does my battery need?'
  await page.getByRole('searchbox').fill(query)
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  const results = page.getByRole('region', { name: 'Search results' })
  await expect(results).toContainText('insufficient evidence')
  await expect(results.getByRole('link')).toHaveAttribute('href', 'https://rivian.com/support/article/r2-owners-guide')
  await expect(page.getByText('Saved in this browser.')).toBeVisible()
  await page.getByLabel('Appearance').selectOption('dark')
  await page.reload()
  await expect(page.getByLabel('Appearance')).toHaveValue('dark')
  await expect(page.getByRole('button', { name: query })).toBeVisible()
  await page.getByRole('button', { name: 'Clear history' }).click()
  await expect(page.getByRole('heading', { name: 'Recent questions' })).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Recent questions' })).toHaveCount(0)
})

test('a failed model download leaves keyword search usable', async ({ page, context }) => {
  let releaseDownload!: () => void
  const hold = new Promise<void>(resolve => { releaseDownload = resolve })
  await context.route('https://**/*', async route => {
    await hold
    await route.abort()
  })
  await page.goto('./')
  await page.getByRole('button', { name: 'Enable semantic search' }).click()
  try {
    await expect(page.getByText('Loading semantic model')).toBeVisible()
    await page.getByRole('searchbox').fill('checking a citation')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page.getByRole('region', { name: 'Search results' })).toContainText('Checking a citation')
  } finally {
    releaseDownload()
  }
  await expect(page.getByRole('button', { name: 'Retry semantic search' })).toBeVisible({ timeout: 30000 })
  await page.getByRole('searchbox').fill('dark theme')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Search results' })).toContainText('Light and dark themes')
})

test('@model loads real WASM weights and ranks passages without network access at query time', async ({ page, context }) => {
  test.setTimeout(180_000)
  await page.goto('./')
  const paraphrase = 'How can I switch to a darker color scheme?'
  await page.getByRole('searchbox').fill(paraphrase)
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  const results = page.getByRole('region', { name: 'Search results' })
  await expect(results).toContainText('insufficient evidence')
  const start = Date.now()
  await page.getByRole('button', { name: 'Enable semantic search' }).click()
  await expect(page.getByText('Hybrid search ready')).toBeVisible({ timeout: 150_000 })
  console.log('Fresh browser model and corpus ready in', Date.now() - start, 'ms')
  await expect(results.getByText('Hybrid', { exact: true })).toBeVisible()
  await expect(results.getByRole('link').first()).toHaveAttribute('href', '#note-appearance')
  await context.setOffline(true)
  await page.getByRole('searchbox').fill('checking a citation')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(results.getByText('Hybrid', { exact: true })).toBeVisible()
  await expect(results.getByRole('link').first()).toHaveAttribute('href', '#note-citations')
})
