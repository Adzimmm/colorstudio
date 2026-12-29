import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { png } from './png'

const picture = png(300, 200, (x) => (x < 100 ? [51, 102, 204] : x < 200 ? [255, 255, 255] : [204, 51, 51]))

const GUIDES = {
  '/': ['Welcome to ColorStudio', 'Type a color', 'Or find one by eye', 'Lighter, darker, softer', 'More to explore', 'Take it with you'],
  '/contrast': ['Can people read it?', 'What is the text for?', 'Fix it in one press', 'See why it works'],
  '/image': ['Start with an image'],
  '/gradients': ['Start with your colors', 'Or take one that is ready', 'Change how it flows', 'Take it with you'],
  '/library': ['Search by name or code', 'Or browse a family', 'Press to copy'],
}
const PICTURE = ['Press anywhere to pick', 'Its main colors', 'Take the color with you']

// The Library is ready but hidden behind every other screen, and so is its guide.
const guide = (page: Page) => page.locator('.guide:visible')

/** Goes through every step with Next, and checks that each one is in view and points at its part. */
async function follow(page: Page, titles: string[], height: number) {
  for (const [index, title] of titles.entries()) {
    const dialog = page.getByRole('dialog', { name: title })
    await expect(dialog).toBeVisible()
    if (titles.length > 1) await expect(dialog.getByText(`${index + 1} of ${titles.length}`)).toBeVisible()
    // Wait for the movement to end.
    await page.waitForTimeout(600)
    const bubble = dialog.locator('.guide-bubble')
    await expect(bubble).toBeInViewport({ ratio: 1 })
    const light = (await dialog.locator('.guide-light').boundingBox())!
    expect(light.y).toBeGreaterThan(-9)
    expect(light.y).toBeLessThan(height - 40)
    // The bubble may cover the end of a tall part, but never its start.
    const box = (await bubble.boundingBox())!
    const covered = box.y < light.y + 40 && box.y + box.height > light.y && box.x < light.x + light.width && box.x + box.width > light.x
    expect(covered && height > 400).toBe(false)
    // The tail points at the part.
    const side = await bubble.getAttribute('data-side')
    const tail = await bubble.evaluate((element) => parseFloat(element.style.getPropertyValue('--tail')))
    const [at, from, to] = side === 'top' || side === 'bottom' ? [box.x + tail, light.x, light.x + light.width] : [box.y + tail, light.y, light.y + light.height]
    expect(at).toBeGreaterThan(from)
    expect(at).toBeLessThan(to)
    const { violations } = await new AxeBuilder({ page }).include('.guide:has(#guide-title)').analyze()
    expect(violations).toEqual([])
    await dialog.getByRole('button', { name: index === titles.length - 1 ? 'Done' : 'Next' }).click()
  }
}

test.describe('on the first visit', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  for (const [width, height] of [[1280, 800], [768, 1024], [390, 844], [320, 640], [640, 320]] as const) {
    for (const [path, titles] of Object.entries(GUIDES)) {
      test(`${path} opens its guide once, and Next shows every step at ${width} × ${height}`, async ({ page }) => {
        await page.setViewportSize({ width, height })
        await page.goto(path)
        await follow(page, titles, height)
        await expect(guide(page)).toHaveCount(0)
        expect(await page.evaluate(() => scrollY)).toBe(0)
        if (path === '/image') {
          await page.getByLabel('Choose image').setInputFiles(picture)
          await follow(page, PICTURE, height)
          await expect(guide(page)).toHaveCount(0)
        }
        await page.reload()
        await expect(page.getByRole('heading', { level: 1 })).toBeAttached()
        await expect(guide(page)).toHaveCount(0)
      })
    }
  }

  test('each screen opens its own guide when it is reached from another', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Skip' }).click()
    await expect(guide(page)).toHaveCount(0)
    await page.getByRole('link', { name: 'Library' }).click()
    await expect(page.getByRole('dialog', { name: GUIDES['/library'][0] })).toBeVisible()
    await page.getByRole('button', { name: 'Skip' }).click()
    await expect(guide(page)).toHaveCount(0)
    for (const [name, path] of [['Contrast', '/contrast'], ['Image', '/image'], ['Gradients', '/gradients']] as const) {
      await page.getByRole('button', { name: 'Tools' }).click()
      await page.getByRole('link', { name, exact: true }).click()
      await expect(page.getByRole('dialog', { name: GUIDES[path][0] })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(guide(page)).toHaveCount(0)
    }
    await page.getByRole('link', { name: 'Library' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
    await expect(guide(page)).toHaveCount(0)
  })

  test('Skip and Escape close it for good', async ({ page }) => {
    for (const close of [() => page.getByRole('button', { name: 'Skip' }).click(), () => page.keyboard.press('Escape')]) {
      await page.goto('/?c=3366cc')
      await page.evaluate(() => localStorage.clear())
      await page.reload()
      await expect(guide(page)).toBeVisible()
      await close()
      await expect(guide(page)).toHaveCount(0)
      await page.reload()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(guide(page)).toHaveCount(0)
    }
  })

  test('Back returns a step, and the keyboard stays in the guide', async ({ page }) => {
    await page.goto('/')
    const next = page.getByRole('button', { name: 'Next' })
    await next.press('Enter')
    await expect(next).toBeFocused()
    await page.getByRole('button', { name: 'Back' }).press('Enter')
    await expect(page.getByRole('heading', { name: GUIDES['/'][0] })).toBeFocused()
    await expect(page.getByRole('button', { name: 'Back' })).toHaveCount(0)
  })

  test('a search without results still has a guide, in the middle', async ({ page }) => {
    await page.goto('/library?q=xyzzy')
    for (const title of GUIDES['/library']) {
      await expect(page.getByRole('dialog', { name: title })).toBeVisible()
      await expect(guide(page).locator('.guide-bubble')).toBeInViewport({ ratio: 1 })
      await guide(page).locator('.button-primary').click()
    }
    await expect(guide(page)).toHaveCount(0)
  })
})

test('on later visits it opens only from the menu, for the screen in view', async ({ page }) => {
  for (const [path, titles] of Object.entries(GUIDES)) {
    await page.goto(path)
    await expect(guide(page)).toHaveCount(0)
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('button', { name: 'Show guide' }).click()
    await expect(page.getByRole('dialog', { name: titles[0] })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(guide(page)).toHaveCount(0)
    expect(new URL(page.url()).pathname).toBe(path)
  }
})
