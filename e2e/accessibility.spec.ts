import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function check(page: Page, exclude: string[] = []) {
  const builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
  for (const selector of exclude) builder.exclude(selector)
  const { violations } = await builder.analyze()
  expect(violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.html) }))).toEqual([])
}

for (const [name, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 320, height: 640 }]] as const) {
  test.describe(name, () => {
    test.use({ viewport })

    test('Color', async ({ page }) => {
      for (const query of ['', '?c=3366cc', '?c=808080', '?c=nope']) {
        await page.goto(`/${query}`)
        // The "Aa" samples show the chosen colour, which is allowed to fail.
        await check(page, ['[data-sample]'])
      }
      await page.getByRole('combobox', { name: 'Color', exact: true }).fill('nope')
      await page.keyboard.press('Enter')
      await expect(page.getByText('Enter a color like')).toBeVisible()
      await check(page, ['[data-sample]'])
    })

    test('Contrast', async ({ page }) => {
      for (const query of ['', '?t=808080&b=777777', '?t=000000&b=ffffff']) {
        await page.goto(`/contrast${query}`)
        await check(page, ['[data-sample]'])
      }
    })

    test('Names', async ({ page }) => {
      for (const query of ['', '?q=blue&f=teal', '?q=%233366cc', '?q=xyzzy']) {
        await page.goto(`/names${query}`)
        await check(page)
      }
    })

    test('Export', async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Export' }).click()
      await check(page, ['[data-sample]'])
    })
  })
}

test.describe('text at 200% on a 320 px phone', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  const open = async (page: Page, path: string) => {
    // The text size from Chrome's own settings, which also moves the breakpoints.
    const client = await page.context().newCDPSession(page)
    await client.send('Page.setFontSizes', { fontSizes: { standard: 32 } })
    await page.goto(path)
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('32px')
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(320)
  }

  for (const path of ['/', '/?c=808080', '/contrast', '/contrast?t=808080&b=777777']) {
    test(`fits ${path}`, async ({ page }) => {
      await open(page, path)
      const field = page.locator('input[type=text]').first()
      expect(await field.evaluate((element) => element.scrollWidth <= element.clientWidth), 'shows the whole code').toBe(true)
      await page.getByRole('button', { name: 'Export', exact: true }).click()
      const dialog = page.getByRole('dialog')
      expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
      const copy = dialog.getByRole('button', { name: 'Copy' })
      await copy.scrollIntoViewIfNeeded()
      await expect(copy).toBeInViewport({ ratio: 0.9 })
    })
  }

  test('fits /names', async ({ page }) => {
    await open(page, '/names')
    const tile = page.getByRole('link', { name: 'Blanched almond #FFEBCD' })
    await tile.scrollIntoViewIfNeeded()
    expect(await tile.evaluate((element) => element.scrollWidth <= element.clientWidth), 'shows the whole name').toBe(true)
  })
})
