import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const TITLES = ['Welcome to ColorStudio', 'Type a color', 'Or find one by eye', 'Lighter, darker, softer', 'More to explore', 'Take it with you']

test.describe('on the first visit', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  for (const [width, height] of [[1280, 800], [768, 1024], [390, 844], [320, 640], [640, 320]] as const) {
    test(`the guide opens, and Next shows every step at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      for (const [index, title] of TITLES.entries()) {
        const guide = page.getByRole('dialog', { name: title })
        await expect(guide).toBeVisible()
        await expect(guide.getByText(`${index + 1} of 6`)).toBeVisible()
        // Wait for the movement to end.
        await page.waitForTimeout(600)
        const next = guide.getByRole('button', { name: index === 5 ? 'Done' : 'Next' })
        await expect(page.locator('.guide-bubble')).toBeInViewport({ ratio: 1 })
        const light = (await page.locator('.guide-light').boundingBox())!
        expect(light.y).toBeGreaterThan(-9)
        expect(light.y).toBeLessThan(height - 40)
        // The card may cover the end of a tall part, but never its start.
        const card = (await page.locator('.guide-bubble').boundingBox())!
        const covered = card.y < light.y + 40 && card.y + card.height > light.y && card.x < light.x + light.width && card.x + card.width > light.x
        expect(covered && height > 400).toBe(false)
        // The tail points at the part.
        const side = await page.locator('.guide-bubble').getAttribute('data-side')
        const tail = await page.locator('.guide-bubble').evaluate((element) => parseFloat(element.style.getPropertyValue('--tail')))
        const [at, from, to] = side === 'top' || side === 'bottom' ? [card.x + tail, light.x, light.x + light.width] : [card.y + tail, light.y, light.y + light.height]
        expect(at).toBeGreaterThan(from)
        expect(at).toBeLessThan(to)
        const { violations } = await new AxeBuilder({ page }).include('.guide').analyze()
        expect(violations).toEqual([])
        await next.click()
      }
      await expect(page.locator('.guide')).toHaveCount(0)
      expect(await page.evaluate(() => scrollY)).toBe(0)
      await page.reload()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('.guide')).toHaveCount(0)
    })
  }

  test('Skip and Escape close it for good', async ({ page }) => {
    for (const close of [() => page.getByRole('button', { name: 'Skip' }).click(), () => page.keyboard.press('Escape')]) {
      await page.goto('/?c=3366cc')
      await page.evaluate(() => localStorage.clear())
      await page.reload()
      await expect(page.locator('.guide')).toBeVisible()
      await close()
      await expect(page.locator('.guide')).toHaveCount(0)
      await page.reload()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('.guide')).toHaveCount(0)
    }
  })

  test('Back returns a step, and the keyboard stays in the guide', async ({ page }) => {
    await page.goto('/')
    const next = page.getByRole('button', { name: 'Next' })
    await next.press('Enter')
    await expect(next).toBeFocused()
    await page.getByRole('button', { name: 'Back' }).press('Enter')
    await expect(page.getByRole('heading', { name: TITLES[0] })).toBeFocused()
    await expect(page.getByRole('button', { name: 'Back' })).toHaveCount(0)
  })

  test('a link to another screen is not interrupted', async ({ page }) => {
    await page.goto('/contrast')
    await page.getByRole('link', { name: 'Color', exact: true }).click()
    await expect(page).toHaveURL(/\?c=/)
    await expect(page.locator('.guide')).toHaveCount(0)
  })
})

test('on later visits it opens only from the menu, on every screen', async ({ page }) => {
  for (const path of ['/?c=3366cc', '/contrast?t=3366cc&b=ffffff', '/image?c=3366cc', '/library']) {
    await page.goto(path)
    await expect(page.locator('.guide')).toHaveCount(0)
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('button', { name: 'Show guide' }).click()
    await expect(page.getByRole('dialog', { name: TITLES[0] })).toBeVisible()
    await page.getByRole('button', { name: 'Skip' }).click()
    await expect(page.locator('.guide')).toHaveCount(0)
    await expect(page).toHaveURL(path === '/library' ? /\?c=/ : /\/\?c=3366cc$/)
  }
})
