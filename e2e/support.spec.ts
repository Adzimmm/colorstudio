import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const path of ['/', '/contrast', '/image', '/gradients', '/library?q=coral']) {
  test(`${path} shows the DuitNow QR code for a coffee, and loads nothing from outside`, async ({ page }) => {
    const outside: string[] = []
    page.on('request', (request) => { if (new URL(request.url()).hostname !== 'localhost') outside.push(request.url()) })
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path)
    const coffee = page.getByRole('button', { name: 'Buy me a coffee' })
    const panel = page.getByRole('dialog', { name: 'Buy me a coffee' })
    await expect(panel).toBeHidden()
    await coffee.click()
    const code = panel.getByRole('img', { name: 'DuitNow QR code' })
    await expect(code).toBeInViewport({ ratio: 1 })
    await expect.poll(() => code.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(546)
    await expect(panel.getByRole('link', { name: 'Save QR' })).toBeInViewport({ ratio: 1 })
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(coffee).toBeFocused()
    await expect(page.getByRole('main').getByText('© 2026 Adzim')).toBeVisible()
    expect(outside).toEqual([])
  })
}

test('the QR code can be saved, and its panel fits a low window', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 320 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Buy me a coffee' }).click()
  const save = page.getByRole('link', { name: 'Save QR' })
  await save.scrollIntoViewIfNeeded()
  await expect(save).toBeInViewport({ ratio: 1 })
  const download = page.waitForEvent('download')
  await save.click()
  expect((await download).suggestedFilename()).toBe('colorstudio-duitnow-qr.png')
})

for (const width of [320, 390, 640, 768, 1024, 1280]) {
  test(`the header stays on one line, and the color field is in its place at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    for (const path of ['/library', '/?c=dddddd']) {
      await page.goto(path)
      expect((await page.getByRole('banner').boundingBox())!.height).toBeLessThan(80)
      expect((await page.getByRole('button', { name: 'Buy me a coffee' }).boundingBox())!.height).toBe(48)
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

for (const width of [640, 768, 1024, 1280]) {
  test(`the screens stay in the middle of the header at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    for (const path of ['/', '/contrast', '/image', '/gradients', '/library']) {
      await page.goto(path)
      const tabs = (await page.getByRole('navigation', { name: 'Screens' }).boundingBox())!
      expect(Math.abs(tabs.x + tabs.width / 2 - width / 2)).toBeLessThan(1)
      const boxes = await page.locator('header .glass:visible').evaluateAll((all) => all.map((element) => element.getBoundingClientRect()).map(({ left, right }) => ({ left, right })))
      boxes.sort((a, b) => a.left - b.left)
      boxes.slice(1).forEach((box, index) => expect(box.left - boxes[index]!.right).toBeGreaterThanOrEqual(7.5))
      expect(boxes.at(-1)!.right).toBeLessThanOrEqual(width - 23)
    }
  })
}

test('Tools opens under the mouse, and a press keeps it open', async ({ page }) => {
  await page.goto('/?c=3366cc')
  const tools = page.getByRole('button', { name: 'Tools' })
  const contrast = page.getByRole('link', { name: 'Contrast', exact: true })
  await tools.hover()
  await expect(contrast).toBeVisible()
  await page.mouse.move(20, 600, { steps: 5 })
  await expect(contrast).toBeHidden()

  await tools.hover()
  await expect(contrast).toBeVisible()
  await tools.click()
  await page.mouse.move(20, 600, { steps: 5 })
  await page.waitForTimeout(500)
  await expect(contrast).toBeVisible()
  await tools.click()
  await expect(contrast).toBeHidden()

  await page.mouse.move(20, 600)
  await tools.hover()
  await contrast.hover()
  await page.waitForTimeout(500)
  await contrast.click()
  await expect(page).toHaveURL(/contrast\?t=3366cc&b=ffffff$/)
  await expect(contrast).toBeHidden()
})

test('Tools works by keyboard, and says which screen is open', async ({ page }) => {
  await page.goto('/image')
  const tools = page.getByRole('button', { name: 'Tools' })
  await tools.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('link', { name: 'Image', exact: true })).toHaveAttribute('aria-current', 'page')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('link', { name: 'Image', exact: true })).toBeHidden()
  await expect(tools).toBeFocused()
  for (const key of ['Enter', 'Tab', 'Enter']) await page.keyboard.press(key)
  await expect(page).toHaveURL(/contrast/)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true })
  test('Tools opens above the bar with a tap, and closes with another', async ({ page }) => {
    await page.goto('/')
    const tools = page.getByRole('button', { name: 'Tools' })
    const image = page.getByRole('link', { name: 'Image', exact: true })
    await tools.tap()
    await expect(image).toBeInViewport({ ratio: 1 })
    expect((await image.boundingBox())!.y).toBeLessThan((await tools.boundingBox())!.y - 40)
    await tools.tap()
    await expect(image).toBeHidden()
    await tools.tap()
    await image.tap()
    await expect(page).toHaveURL(/image/)
    await expect(image).toBeHidden()
  })
})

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

test('the open menus are accessible', async ({ page }) => {
  await page.goto('/contrast')
  for (const [name, menu] of [['Menu', '.header-menu'], ['Buy me a coffee', '.coffee-panel'], ['Tools', '.screen-header .tools-menu']] as const) {
    await page.getByRole('button', { name }).click()
    const { violations } = await new AxeBuilder({ page }).include(menu).analyze()
    expect(violations).toEqual([])
  }
})
