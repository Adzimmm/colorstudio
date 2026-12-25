import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { file, png } from './png'

/** A strong colour, white, and the grey that is hardest to put text on. */
const picture = png(300, 200, (x) => (x < 100 ? [51, 102, 204] : x < 200 ? [255, 255, 255] : [128, 128, 128]))

async function openPicture(page: Page) {
  await page.getByLabel('Choose image').setInputFiles(picture)
  await expect(page.getByRole('img', { name: 'Your image' })).toBeVisible()
}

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

    test('Image', async ({ page }) => {
      for (const query of ['', '?c=808080']) {
        await page.goto(`/image${query}`)
        await check(page)
      }
      await openPicture(page)
      await check(page)
      await page.getByRole('button', { name: 'Use #808080' }).click()
      await page.getByLabel('Change image').setInputFiles(file('notes.txt', 'text/plain', 'Not an image'))
      await expect(page.getByRole('alert')).toBeVisible()
      await page.getByRole('slider', { name: 'Across' }).press('ArrowLeft')
      await expect(page.locator('[data-loupe]')).toHaveCount(1)
      await check(page)
    })

    test('Library', async ({ page }) => {
      for (const query of ['', '?q=blue&f=teal', '?q=%233366cc', '?q=xyzzy']) {
        await page.goto(`/library${query}`)
        await check(page)
      }
    })

    test('Export', async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Menu' }).click()
      await page.getByRole('button', { name: 'Export' }).click()
      await check(page, ['[data-sample]'])
    })
  })
}

test('the sheet makes room for what the keyboard reaches', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto('/image')
  await openPicture(page)
  await page.getByRole('button', { name: /^Use #/ }).first().focus()
  const marker = page.getByRole('group', { name: 'Place in the image' })
  const covered = async () => {
    const [{ y, height }, sheet] = [(await marker.boundingBox())!, (await page.locator('.sheet').boundingBox())!]
    return y + height > sheet.y
  }
  await page.mouse.wheel(0, 2000)
  await expect.poll(() => page.evaluate(() => scrollY + innerHeight - document.documentElement.scrollHeight)).toBeGreaterThan(-1)
  // Chrome glides for a moment after a wheel, and would carry on over what the keyboard does.
  await page.waitForTimeout(600)
  expect(await covered()).toBe(true)
  // The large code comes first, and then the picture.
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByRole('slider', { name: 'Down' })).toBeFocused()
  await expect.poll(covered).toBe(false)
})

test('nothing stays hidden in a very low window', async ({ page }) => {
  // What 400% zoom leaves of a window of 1280 x 1024.
  await page.setViewportSize({ width: 320, height: 256 })
  // A trial scrolls to the element, and fails when something covers it.
  await page.goto('/?c=ddddcc')
  await page.locator('.hero').getByRole('link').click({ trial: true })
  await page.goto('/contrast')
  await page.locator('.hero p').last().click({ trial: true })
  await page.goto('/image')
  await openPicture(page)
  await page.locator('.hero').getByRole('heading', { level: 2 }).click({ trial: true })
})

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

  test('sliders stay wide enough to use', async ({ page }) => {
    await open(page, '/')
    expect((await page.getByRole('slider', { name: 'Temperature' }).boundingBox())!.width).toBeGreaterThan(180)
  })

  for (const path of ['/', '/?c=808080', '/contrast', '/contrast?t=808080&b=777777']) {
    test(`fits ${path}`, async ({ page }) => {
      await open(page, path)
      const field = page.locator('input[type=text]').first()
      expect(await field.evaluate((element) => element.scrollWidth <= element.clientWidth), 'shows the whole code').toBe(true)
      await page.getByRole('button', { name: 'Menu' }).click()
      await page.getByRole('button', { name: 'Export', exact: true }).click()
      const dialog = page.getByRole('dialog')
      expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
      const copy = dialog.getByRole('button', { name: 'Copy' })
      await copy.scrollIntoViewIfNeeded()
      await expect(copy).toBeInViewport({ ratio: 0.9 })
    })
  }

  test('fits /image', async ({ page }) => {
    await open(page, '/image')
    await openPicture(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    for (const name of ['Palette', 'Picked color']) {
      const region = page.getByRole('region', { name })
      expect(await region.evaluate((element) => element.scrollWidth <= element.clientWidth), name).toBe(true)
    }
    const copy = page.getByRole('button', { name: 'Copy #3366CC' })
    await copy.scrollIntoViewIfNeeded()
    expect(await copy.evaluate((element) => element.scrollWidth <= element.clientWidth), 'shows the whole code').toBe(true)
  })

  test('fits /library', async ({ page }) => {
    await open(page, '/library')
    const tile = page.getByRole('button', { name: 'Copy Blanched almond #FFEBCD' })
    await tile.scrollIntoViewIfNeeded()
    expect(await tile.evaluate((element) => element.scrollWidth <= element.clientWidth), 'shows the whole name').toBe(true)
  })
})

test('a contrast theme keeps the colors that the screens show', async ({ page }) => {
  // The browser replaces every colour then, also those this app is about.
  await page.emulateMedia({ forcedColors: 'active' })
  for (const path of ['/?c=3366cc', '/contrast', '/library', '/image?c=3366cc']) {
    await page.goto(path)
    if (path.startsWith('/image')) await openPicture(page)
    const colors = await page.locator('[style*="background: rgb"]').evaluateAll((elements) =>
      elements.map((element) => [(element as HTMLElement).style.backgroundColor, getComputedStyle(element).backgroundColor]))
    expect(colors.length, path).toBeGreaterThan(5)
    expect(colors.filter(([wanted, shown]) => wanted !== shown), path).toEqual([])
  }
})
