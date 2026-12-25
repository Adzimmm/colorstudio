import { expect, test, type Page } from '@playwright/test'

const panel = (page: Page) => page.getByRole('dialog', { name: 'Export' })
const code = (page: Page) => panel(page).getByLabel('Code preview')
const open = async (page: Page) => {
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Export' }).click()
}

test('copies each format from Color', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await open(page)
  for (const [format, start] of [['CSS', ':root {'], ['Tailwind', '@theme {'], ['JSON', '{']] as const) {
    await panel(page).getByText(format, { exact: true }).click()
    await panel(page).getByRole('button', { name: 'Copy' }).click()
    await expect(panel(page).getByRole('button', { name: 'Copied' })).toBeVisible()
    const text = await page.evaluate(() => navigator.clipboard.readText())
    expect(text.startsWith(start)).toBe(true)
    expect(text).toContain('#70E6D2')
    expect(await code(page).textContent()).toBe(text)
  }
})

test('groups can be switched off', async ({ page }) => {
  await page.goto('/')
  await open(page)
  await panel(page).getByLabel('Tints').uncheck({ force: true })
  await expect(code(page)).not.toContainText('tint')
  await expect(code(page)).toContainText('--color-shade-7: #0D2722;')
  for (const name of ['Main color', 'Scale 50–950', 'Shades', 'Tones']) await panel(page).getByLabel(name).uncheck({ force: true })
  await expect(panel(page).getByText('Choose at least one group to export.')).toBeVisible()
  await expect(panel(page).getByRole('button', { name: 'Copy' })).toBeHidden()
})

test('exports the pair from Contrast', async ({ page }) => {
  await page.goto('/contrast?t=112233&b=ddeeff')
  await open(page)
  await expect(code(page)).toHaveText(':root { --color-foreground: #112233; --color-background: #DDEEFF; }')
})

test('selects the code when copying is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('blocked')) } })
  })
  await page.goto('/')
  await open(page)
  await panel(page).getByRole('button', { name: 'Copy' }).click()
  await expect(panel(page).getByText('Press Ctrl+C or ⌘C to copy')).toBeVisible()
  expect(await page.evaluate(() => getSelection()!.toString())).toContain('--color-main: #70E6D2;')
})

test('closes with Escape, Close or the backdrop, and returns focus', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'Menu' })
  const closers = [
    () => page.keyboard.press('Escape'),
    () => panel(page).getByRole('button', { name: 'Close' }).click(),
    () => page.mouse.click(20, 400),
  ]
  for (const close of closers) {
    await trigger.focus()
    for (const key of ['Enter', 'Tab', 'Enter']) await page.keyboard.press(key)
    const title = panel(page).getByRole('heading', { name: 'Export' })
    await expect(title).toBeFocused()
    await expect(title).toHaveCSS('outline-style', 'none')
    await expect(title).toHaveCSS('box-shadow', 'none')
    await close()
    await expect(panel(page)).toBeHidden()
    await expect(trigger).toBeFocused()
  }
})

test.describe('phone at 320 px', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true })

  test('opens as a bottom sheet that fits', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).tap()
    await page.getByRole('button', { name: 'Export' }).tap()
    const box = (await panel(page).boundingBox())!
    expect([box.x, box.width]).toEqual([8, 304])
    expect(box.y).toBeGreaterThan(50)
    expect(Math.round(box.y + box.height)).toBe(632)
    await expect(panel(page).getByRole('button', { name: 'Copy' })).toBeInViewport({ ratio: 1 })
    expect(await panel(page).evaluate((element) => element.scrollWidth)).toBe(304)
  })
})
