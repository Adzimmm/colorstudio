import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const field = (page: Page, i: number) => page.getByRole('combobox', { name: `Color ${i}`, exact: true })
const fields = (page: Page) => page.getByRole('combobox', { name: /^Color \d$/ })
const code = (page: Page) => page.getByRole('region', { name: 'CSS' }).locator('code')
const entries = (page: Page) => page.evaluate(() => history.length)
const image = (page: Page) => page.locator('.hero').evaluate((element) => getComputedStyle(element).backgroundImage)

test('opens from Tools with the current color and one that goes with it', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await page.getByRole('button', { name: 'Tools' }).click()
  await page.getByRole('link', { name: 'Gradients', exact: true }).click()
  await expect(page).toHaveURL(/\/gradients\?c=3366cc-[0-9a-f]{6}$/)
  await expect(field(page, 1)).toHaveValue('#3366CC')
  await expect(fields(page)).toHaveCount(2)
  await expect(page).toHaveTitle('Gradients · ColorStudio')
  // The other screens go on with the first color.
  await page.getByRole('link', { name: 'Color', exact: true }).click()
  await expect(page).toHaveURL('/?c=3366cc')
})

test('a link restores everything', async ({ page }) => {
  await page.goto('/gradients?c=3366cc-ffffff-ffcc00&g=conic&a=45&m=classic&utm_source=x')
  await expect(fields(page)).toHaveCount(3)
  await expect(page.getByRole('radio', { name: 'Conic' })).toBeChecked()
  await expect(page.getByRole('radio', { name: 'Classic' })).toBeChecked()
  await expect(page.getByRole('slider', { name: 'Angle' })).toHaveValue('45')
  await expect(code(page)).toHaveText('background: conic-gradient(from 45deg, #3366CC, #FFFFFF, #FFCC00, #3366CC);')
  await page.goto('/gradients?c=3366cc-nope')
  await expect(page.getByRole('alert')).toHaveText('That link has an invalid color')
})

test('adds up to five colors, removes down to two, and reverses them', async ({ page }) => {
  await page.goto('/gradients?c=3366cc-ffcc00')
  const add = page.getByRole('button', { name: 'Add color' })
  const remove = page.getByRole('button', { name: /^Remove color/ })
  await expect(remove).toHaveCount(0)
  for (let i = 0; i < 3; i++) await add.press('Enter')
  await expect(fields(page)).toHaveCount(5)
  await expect(add).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Colors', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Remove color 1' }).click()
  await expect(field(page, 1)).toHaveValue('#FFCC00')
  await remove.last().click()
  await remove.last().click()
  await expect(fields(page)).toHaveCount(2)
  await expect(remove).toHaveCount(0)
  const last = await field(page, 2).inputValue()
  await page.getByRole('button', { name: 'Reverse' }).click()
  await expect(field(page, 1)).toHaveValue(last)
  await expect(field(page, 2)).toHaveValue('#FFCC00')
})

test('the wheel, the angle and the ready-made ones each add one history entry', async ({ page }) => {
  await page.goto('/gradients?c=3366cc-ffcc00')
  const before = await entries(page)
  await page.getByRole('button', { name: 'Color 2 color wheel' }).click()
  await page.getByRole('dialog', { name: 'Color 2' }).getByRole('button', { name: 'Reset to white' }).click()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL('/gradients?c=3366cc-ffffff')

  const angle = page.getByRole('slider', { name: 'Angle' })
  await angle.scrollIntoViewIfNeeded()
  const box = (await angle.boundingBox())!
  await page.mouse.move(box.x + box.width / 4, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 })
  await expect(code(page)).toContainText('180deg')
  // Chrome leaves out 180 degrees, because that is the usual angle in CSS.
  expect(await image(page)).toBe('linear-gradient(in oklab, rgb(51, 102, 204), rgb(255, 255, 255))')
  expect(await entries(page)).toBe(before + 1)
  await page.mouse.up()
  await expect(page).toHaveURL('/gradients?c=3366cc-ffffff&a=180')

  await page.getByRole('button', { name: 'Ocean' }).click()
  await expect(page).toHaveURL('/gradients?c=0b3c8c-1789d8-5fe0e6&a=180')
  await expect(page.getByRole('button', { name: 'Ocean' })).toHaveAttribute('aria-pressed', 'true')
  expect(await entries(page)).toBe(before + 3)
  await page.goBack()
  await expect(field(page, 2)).toHaveValue('#FFFFFF')
  await page.goBack()
  await expect(angle).toHaveValue('90')
})

test('Random gives other colors on every press, keeps the style, and Back returns to the last ones', async ({ page }) => {
  await page.goto('/gradients?c=3366cc-ffcc00&g=radial')
  const random = page.getByRole('button', { name: 'Random' })
  const seen = [page.url()]
  for (let i = 0; i < 5; i++) {
    await random.press('Enter')
    await expect(page).not.toHaveURL(seen.at(-1)!)
    expect(page.url()).toMatch(/\/gradients\?c=[0-9a-f]{6}(-[0-9a-f]{6}){1,3}&g=radial$/)
    seen.push(page.url())
  }
  await expect(random).toBeFocused()
  expect(new Set(seen).size).toBe(6)
  await page.goBack()
  await expect(page).toHaveURL(seen[4]!)
})

test('radial has no angle, but keeps it for later', async ({ page }) => {
  await page.goto('/gradients?c=3366cc-ffcc00&a=30')
  await page.getByText('Radial').click()
  await expect(page.getByRole('slider', { name: 'Angle' })).toHaveCount(0)
  await expect(code(page)).toContainText('radial-gradient(circle in oklab, #3366CC, #FFCC00)')
  await page.getByText('Linear').click()
  await expect(page.getByRole('slider', { name: 'Angle' })).toHaveValue('30')
})

test('copies the CSS that is on screen, and the browser can read every line', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  for (const query of ['', '&g=radial', '&g=conic&a=200']) {
    await page.goto(`/gradients?c=3366cc-ffcc00-ff0000${query}`)
    await page.getByRole('button', { name: 'Copy CSS' }).click()
    await expect(page.getByText('CSS copied')).toBeVisible()
    const css = await page.evaluate(() => navigator.clipboard.readText())
    expect(css).toBe(await code(page).innerText())
    const images = await page.evaluate((text) => text.split('\n').map((line) => {
      const element = document.body.appendChild(document.createElement('i'))
      element.style.cssText = line
      const result = getComputedStyle(element).backgroundImage
      element.remove()
      return result
    }), css)
    expect(images).toHaveLength(2)
    expect(images[0]).toContain('gradient(')
    expect(images[1]).toBe(await image(page))
  }
})

for (const [width, height] of [[1280, 800], [320, 640]] as const) {
  test(`is accessible at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const query of ['', '?c=000000-ffffff', '?c=ffffff-000000-3366cc-ffcc00-808080&g=conic&m=classic', '?c=nope']) {
      await page.goto(`/gradients${query}`)
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
      expect(violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.html) }))).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })
}

test('fits text at 200% on a 320 px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const client = await page.context().newCDPSession(page)
  await client.send('Page.setFontSizes', { fontSizes: { standard: 32 } })
  await page.goto('/gradients?c=dddddd-ffcc00-ff0000-00ff00-0000ff')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  expect(await field(page, 1).evaluate((element) => element.scrollWidth <= element.clientWidth), 'shows the whole code').toBe(true)
  expect((await page.getByRole('slider', { name: 'Angle' }).boundingBox())!.width).toBeGreaterThan(100)
})

test('opens offline, also from a link that was never visited', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.goto('/gradients?c=3366cc-ffcc00')
  await expect(field(page, 2)).toHaveValue('#FFCC00')
})
