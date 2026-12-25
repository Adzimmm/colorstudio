import { expect, test } from '@playwright/test'
import { png } from './png'

test('opens and works offline after one visit', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)

  // Links that were never visited must open too.
  await page.goto('/contrast?t=777777&b=ffffff')
  await expect(page.getByRole('heading', { name: 'Only clear when large' })).toBeVisible()
  await page.goto('/library?q=coral')
  await expect(page.getByText('9 names')).toBeVisible()
  await page.goto('/licenses.txt')
  await expect(page.getByText('MIT License')).toBeVisible()
  await page.goto('/?c=3366cc&utm_source=x')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('#3366CC')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Export' }).click()
  await expect(page.getByLabel('Code preview')).toContainText('--color-main: #3366CC;')
})

test('can be installed', async ({ page }) => {
  await page.goto('/')
  const client = await page.context().newCDPSession(page)
  const { installabilityErrors } = await client.send('Page.getInstallabilityErrors')
  // Test windows are private, and Chrome never installs from those.
  expect(installabilityErrors.filter((error) => error.errorId !== 'in-incognito')).toEqual([])
})

test('opens an image offline', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.goto('/image')
  // Without its file the worker never starts. The image would still open, but the page would stand still meanwhile.
  const worker = page.waitForEvent('worker')
  await page.getByLabel('Choose image').setInputFiles(png(40, 20, () => [224, 48, 48]))
  await worker
  await expect(page.getByRole('img', { name: 'Your image' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: '#E03030' })).toBeVisible()
})
