import { expect, test, type Page } from '@playwright/test'

const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const section = (page: Page) => page.getByRole('region', { name: 'Related colors' })
const palettes = (page: Page) => section(page).getByRole('heading', { level: 3 })
const use = (page: Page, name: string) => section(page).getByRole('button', { name: `Use ${name}`, exact: true })
const entries = (page: Page) => page.evaluate(() => history.length)

test('shows the palettes of colour theory, and uses a colour from one', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await expect(palettes(page)).toHaveText([
    'Complementary', 'Split complementary', 'Analogous', 'Triadic', 'Square', 'Tetradic', 'Monochromatic', 'Inverse',
  ])
  await expect(use(page, '#33B3CC, Analogous 1 of 3')).toBeVisible()
  await expect(use(page, '#4D33CC, Analogous 3 of 3')).toBeVisible()

  const before = await entries(page)
  await use(page, '#CC9933, Complementary').click()
  await expect(heading(page)).toHaveText('#CC9933')
  await expect(page).toHaveURL('/?c=cc9933')
  expect(await entries(page)).toBe(before + 1)
  // The opposite of the opposite is the first colour again, give or take one step.
  await expect(use(page, '#3366CC, Complementary')).toBeVisible()
  await page.goBack()
  await expect(use(page, '#CC9933, Complementary')).toBeVisible()
})

test('marks the main colour in each palette, where it cannot be pressed', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await expect(section(page).getByText('Your color', { exact: true })).toHaveCount(7)
  await expect(section(page).getByRole('button', { name: /^Use #3366CC/ })).toHaveCount(0)
})

test('copies the code of a related colour', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/?c=ffff00')
  await section(page).getByRole('button', { name: 'Copy #0000FF' }).first().click()
  await expect(page.getByText('Copied #0000FF')).toBeAttached()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('#0000FF')
  await expect(heading(page)).toHaveText('#FFFF00')
})

test('follows a slider while it is dragged', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1400 })
  await page.goto('/?c=3366cc')
  const box = (await page.getByRole('slider', { name: 'Brightness' }).boundingBox())!
  const middle = box.y + box.height / 2
  await page.mouse.move(box.x + box.width / 2, middle)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.75, middle, { steps: 4 })
  await expect(heading(page)).not.toHaveText('#3366CC')
  const now = await heading(page).innerText()
  await expect(section(page).getByRole('button', { name: `Copy ${now}` })).toHaveCount(7)
  await page.mouse.up()
})

test('catches up with a slider that is far above it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 })
  await page.goto('/?c=3366cc')
  await page.getByRole('slider', { name: 'Hue' }).focus()
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight')
  await expect(heading(page)).not.toHaveText('#3366CC')
  const now = await heading(page).innerText()
  await expect(section(page).getByRole('button', { name: `Copy ${now}` })).toHaveCount(7)
})

test('neutral colours have one palette, because they have no hue', async ({ page }) => {
  await page.goto('/?c=808080')
  await expect(page.getByText('No related hues for a neutral color')).toBeVisible()
  await expect(palettes(page)).toHaveText(['Monochromatic', 'Inverse'])
  await use(page, '#262626, Monochromatic 5 of 5').click()
  await expect(heading(page)).toHaveText('#262626')
})

for (const [name, width, text] of [['320 px', 320, 16], ['320 px with text at 200%', 320, 32], ['1024 px', 1024, 16]] as const) {
  test(`shows every code whole at ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    const client = await page.context().newCDPSession(page)
    await client.send('Page.setFontSizes', { fontSizes: { standard: text } })
    await page.goto('/?c=d0d8ff')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const cut = await section(page).getByRole('button', { name: /^Copy / }).evaluateAll((buttons) => buttons.filter((button) => {
      const range = document.createRange()
      range.selectNodeContents(button)
      const [code, room] = [range.getBoundingClientRect(), button.getBoundingClientRect()]
      return code.left < room.left - 0.5 || code.right > room.right + 0.5 || code.height > room.height
    }).map((button) => button.textContent))
    expect(cut).toEqual([])
  })
}
