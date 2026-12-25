import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const path of ['/', '/contrast', '/image', '/library?q=coral']) {
  test(`${path} links to Ko-fi without loading anything from there`, async ({ page }) => {
    const outside: string[] = []
    page.on('request', (request) => { if (new URL(request.url()).hostname !== 'localhost') outside.push(request.url()) })
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path)
    const link = page.getByRole('link', { name: 'Buy me a coffee' })
    await expect(link).toHaveAttribute('href', 'https://ko-fi.com/adzimmm')
    await link.click({ trial: true })
    await expect(page.getByRole('main').getByText('© 2026 Adzim')).toBeVisible()
    expect(outside).toEqual([])
  })
}

for (const width of [320, 390, 640, 768, 1024, 1280]) {
  test(`the header stays on one line, and the color field is in its place at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    for (const path of ['/library', '/?c=dddddd']) {
      await page.goto(path)
      expect((await page.getByRole('banner').boundingBox())!.height).toBeLessThan(80)
      expect((await page.getByRole('link', { name: 'Buy me a coffee' }).boundingBox())!.height).toBe(48)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
    const field = page.getByRole(width < 640 ? 'banner' : 'main').getByRole('combobox', { name: 'Color', exact: true })
    expect(await field.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    if (width < 640) return
    const bottom = await field.evaluate((element) => element.getBoundingClientRect().bottom)
    const title = await page.getByRole('heading', { name: 'Adjust color' }).evaluate((element) => element.getBoundingClientRect().top)
    expect(title).toBeGreaterThan(bottom)
    expect(title - bottom).toBeLessThan(48)
  })
}

test('the menu copies the link, and closes by itself, with Escape and with a press elsewhere', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/?c=3366cc')
  const menu = page.getByRole('button', { name: 'Menu' })
  const copy = page.getByRole('button', { name: 'Copy link' })
  await expect(copy).toBeHidden()
  await menu.click()
  await expect(copy).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Escape')
  await expect(copy).toBeHidden()
  await expect(menu).toBeFocused()
  await menu.click()
  await page.mouse.click(20, 300)
  await expect(copy).toBeHidden()
  await menu.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Export' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(copy).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(copy).toBeHidden()
  await expect(page.getByText('Link copied')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/\?c=3366cc$/)
})

test('the open menu is accessible', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu' }).click()
  const { violations } = await new AxeBuilder({ page }).include('.header-menu').analyze()
  expect(violations).toEqual([])
})
