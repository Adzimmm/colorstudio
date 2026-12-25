import { expect, test, type Page } from '@playwright/test'

const search = (page: Page) => page.getByRole('searchbox', { name: 'Search names' })
const tiles = (page: Page) => page.getByRole('main').getByRole('listitem').getByRole('button')
const pages = (page: Page) => page.evaluate(() => history.length)

test('lists every name by family', async ({ page }) => {
  await page.goto('/library')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Library')
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(10)
  await expect(page.getByText('2,240 names', { exact: true })).toBeVisible()
  await expect(tiles(page)).toHaveCount(2240)
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Export' })).toBeHidden()
})

test('searches while typing, in one history entry', async ({ page }) => {
  await page.goto('/library')
  const before = await pages(page)
  await search(page).pressSequentially('light cor')
  await expect(page.getByText('1 name', { exact: true })).toBeVisible()
  await expect(tiles(page)).toHaveText([/Light coral\s*#F08080/])
  await expect(page).toHaveURL(/\/library\?q=light\+cor$/)
  expect(await pages(page)).toBe(before)
  await page.reload()
  await expect(search(page)).toHaveValue('light cor')
  await expect(tiles(page)).toHaveCount(1)
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(tiles(page)).toHaveCount(2240)
  await expect(page).toHaveURL(/\/library$/)
})

test('finds the names nearest to a code', async ({ page }) => {
  await page.goto('/library')
  await search(page).fill('rgb(51, 102, 204)')
  await expect(page.getByText('The 24 names closest to #3366CC')).toBeVisible()
  await expect(tiles(page)).toHaveCount(24)
  await expect(tiles(page).first()).toContainText('Savoy blue')
})

test('shows one family, and explains an empty result', async ({ page }) => {
  await page.goto('/library')
  await page.getByRole('radio', { name: 'Teal' }).check({ force: true })
  await expect(page.getByText('131 teal names')).toBeVisible()
  await expect(page).toHaveURL(/\/library\?f=teal$/)
  await search(page).fill('coral')
  await expect(page.getByText('No name matches “coral” in Teal.')).toBeVisible()
  await page.getByRole('radio', { name: 'All' }).check({ force: true })
  await expect(tiles(page).first()).toContainText('Coral')
  await expect(page).toHaveURL(/\/library\?q=coral$/)
})

for (const [path, query] of [['/library', ''], ['/library?q=green', 'green']] as const) {
  test(`Back returns to the same place in ${path}`, async ({ page }) => {
    await page.goto(path)
    const tile = page.getByRole('button', { name: 'Copy Forest green #228B22' })
    await tile.scrollIntoViewIfNeeded()
    const position = await page.evaluate(() => scrollY)
    expect(position).toBeGreaterThan(200)
    // With the mouse itself, because click() first scrolls the page for a link in the sticky header.
    const link = (await page.getByRole('link', { name: 'Color', exact: true }).boundingBox())!
    await page.mouse.click(link.x + link.width / 2, link.y + link.height / 2)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('#70E6D2')
    await expect(page.getByRole('main')).toBeFocused()
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await page.goBack()
    await expect(search(page)).toHaveValue(query)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(position)
  })
}

for (const width of [640, 768, 1280]) {
  test(`the search floats in the middle at the bottom at ${width} px, and shows results from the top`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.goto('/library')
    await page.mouse.move(width / 2, 300)
    await page.mouse.wheel(0, 3000)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000)
    const box = (await page.getByRole('search').boundingBox())!
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1)
    expect(box.y + box.height).toBe(676)
    await search(page).click()
    await page.keyboard.type('coral')
    await expect(tiles(page).first()).toContainText('Coral')
    await expect(tiles(page).first()).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => scrollY)).toBe(0)

    // Nothing at the end of the page stays behind it, and the notice about copying does not cover it.
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
    const end = (await page.getByRole('main').getByText('© 2026 Adzim').boundingBox())!
    expect(end.y + end.height).toBeLessThan((await page.getByRole('search').boundingBox())!.y)
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('button', { name: 'Copy link' }).click()
    const notice = (await page.locator('[aria-live] .glass, .glass input#manual-copy').first().boundingBox())!
    expect(notice.y + notice.height).toBeLessThan((await page.getByRole('search').boundingBox())!.y)
  })
}

test('a press copies the code, and the copy sign shows under the mouse', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/library?q=coral')
  const tile = page.getByRole('button', { name: 'Copy Coral #FF7F50' })
  const sign = () => tile.evaluate((element) => getComputedStyle(element, '::after').opacity)
  expect(await sign()).toBe('0')
  await tile.hover()
  expect(await sign()).toBe('1')
  await tile.click()
  await expect(page.getByText('Copied #FF7F50')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('#FF7F50')
  await expect(page).toHaveURL(/\/library\?q=coral$/)
})

test('splits a family by tone', async ({ page }) => {
  await page.goto('/library?f=blue')
  await expect(page.getByRole('main').getByRole('heading', { level: 3 })).toHaveText([/^Light \d+$/, /^Soft \d+$/, /^Vivid \d+$/, /^Dark \d+$/])
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(/^Blue 296$/)
  await expect(tiles(page)).toHaveCount(296)
})

test('says where the names come from', async ({ page }) => {
  await page.goto('/library')
  await expect(page.getByRole('link', { name: 'color-names' })).toHaveAttribute('href', 'https://github.com/meodai/color-names')
  const [license] = await Promise.all([page.waitForEvent('popup'), page.getByRole('link', { name: 'license' }).click()])
  await expect(license.getByText('Copyright (c) 2017 David Aerne')).toBeVisible()
})

test('the focus ring of a tile is not cut off', async ({ page }) => {
  await page.goto('/library?q=coral')
  const tile = page.getByRole('button', { name: /^Copy Coral #/ })
  await tile.focus()
  await expect(page.locator('.tile').filter({ has: tile })).toHaveCSS('content-visibility', 'visible')
})

test('the other tabs keep the last colour', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await page.getByRole('link', { name: 'Library', exact: true }).click()
  await expect(page).toHaveURL(/\/library$/)
  await page.getByRole('button', { name: 'Tools' }).click()
  await page.getByRole('link', { name: 'Contrast', exact: true }).click()
  await expect(page).toHaveURL(/\/contrast\?t=3366cc&b=ffffff$/)
})

test.describe('phone at 320 px', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true })

  test('fits, shows the chosen family and closes the keyboard', async ({ page }) => {
    await page.goto('/library?f=neutral')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await expect(page.getByText('Neutral', { exact: true }).first()).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('banner').getByRole('search')).toBeVisible()
    await page.evaluate(() => scrollTo(0, 2000))
    await search(page).fill('white')
    await expect(tiles(page).first()).toBeInViewport({ ratio: 1 })
    await search(page).press('Enter')
    await expect(search(page)).not.toBeFocused()
  })
})
