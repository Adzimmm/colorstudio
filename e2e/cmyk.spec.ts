import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { png } from './png'

const NOTE = 'CMYK is an estimate. Printed colors depend on the printer and the paper.'
const INKS = ['Cyan', 'Magenta', 'Yellow', 'Black']

const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const input = (page: Page) => page.getByRole('combobox', { name: 'Color', exact: true })
const slider = (page: Page, name: string) => page.getByRole('slider', { name })
const choose = (page: Page, name: 'Basic' | 'CMYK') => page.getByRole('group', { name: 'Sliders' }).getByRole('radio', { name }).check({ force: true })
const inks = (page: Page) => Promise.all(INKS.map((name) => slider(page, name).inputValue()))
const entries = (page: Page) => page.evaluate(() => history.length)

test('copies a code that gives the same colour back', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await expect(page.getByRole('list', { name: 'Codes' }).getByRole('button')).toHaveText([/HEX/, /RGB/, /HSL/, /CMYK/, /OKLCH/])
  const row = page.getByRole('button', { name: 'Copy CMYK' })
  await expect(row).toHaveAccessibleDescription(NOTE)
  await row.click()
  const code = await page.evaluate(() => navigator.clipboard.readText())
  expect(code).toBe('cmyk(51.3%, 0%, 8.7%, 9.8%)')
  await page.goto('/?c=3366cc')
  await input(page).fill(code)
  await input(page).press('Enter')
  await expect(heading(page)).toHaveText('#70E6D2')
})

test('Color and Image both say that CMYK is an estimate', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(NOTE)).toBeVisible()
  await page.goto('/image')
  await page.getByLabel('Choose image').setInputFiles(png(40, 20, () => [224, 48, 48]))
  await expect(page.getByRole('button', { name: 'Copy CMYK cmyk(0%, 78.6%, 78.6%, 12.2%)' })).toBeVisible()
  await expect(page.getByText(NOTE)).toBeVisible()
})

test('changing to the CMYK sliders moves nothing else', async ({ page }) => {
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/?c=3366cc')
    const before = await entries(page)
    const panel = page.getByRole('region', { name: 'Adjust color' })
    const box = await panel.boundingBox()
    await expect(panel.getByRole('slider')).toHaveCount(4)
    await choose(page, 'CMYK')
    expect(await inks(page)).toEqual(['75', '50', '0', '20'])
    await expect(panel.getByRole('slider')).toHaveCount(4)
    expect(await panel.boundingBox(), `${width}px`).toEqual(box)
    await expect(heading(page)).toHaveText('#3366CC')
    expect(await entries(page)).toBe(before)
  }
})

test('dragging one ink leaves the others in place, and adds one history entry', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await choose(page, 'CMYK')
  const before = await entries(page)
  await slider(page, 'Yellow').scrollIntoViewIfNeeded()
  const box = (await slider(page, 'Yellow').boundingBox())!
  const middle = box.y + box.height / 2
  await page.mouse.move(box.x + 14, middle)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width, middle, { steps: 8 })
  // The same green as less cyan with more black, so reading it back would move them.
  await expect(heading(page)).toHaveText('#336600')
  expect(await inks(page)).toEqual(['75', '50', '100', '20'])
  expect(await entries(page)).toBe(before)
  await page.mouse.up()
  await expect(page).toHaveURL('/?c=336600')
  expect(await inks(page)).toEqual(['75', '50', '100', '20'])
  expect(await entries(page)).toBe(before + 1)
  await page.goBack()
  await expect(heading(page)).toHaveText('#3366CC')
  expect(await inks(page)).toEqual(['75', '50', '0', '20'])
})

test('a run of arrow keys on an ink adds one history entry', async ({ page }) => {
  await page.goto('/?c=ffffff')
  await choose(page, 'CMYK')
  const before = await entries(page)
  await slider(page, 'Cyan').focus()
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight')
  await expect(slider(page, 'Cyan')).toHaveAttribute('aria-valuetext', '10%')
  await expect(heading(page)).toHaveText('#E6FFFF')
  await page.keyboard.press('Tab')
  await expect(page).toHaveURL('/?c=e6ffff')
  expect(await entries(page)).toBe(before + 1)
})

test('full black hides the other inks but keeps their places', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await choose(page, 'CMYK')
  await slider(page, 'Black').press('End')
  await expect(page).toHaveURL('/?c=000000')
  expect(await inks(page)).toEqual(['75', '50', '0', '100'])
  await slider(page, 'Cyan').press('Home')
  await expect(heading(page)).toHaveText('#000000')
  await slider(page, 'Black').press('Home')
  await expect(heading(page)).toHaveText('#FF80FF')
  expect(await inks(page)).toEqual(['0', '50', '0', '0'])
})

test('both sets of sliders keep their places until the colour changes elsewhere', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await slider(page, 'Saturation').press('Home')
  await expect(slider(page, 'Hue')).toHaveValue('220')
  await choose(page, 'CMYK')
  await choose(page, 'Basic')
  // A grey has no hue to read back.
  await expect(slider(page, 'Hue')).toHaveValue('220')

  await choose(page, 'CMYK')
  await slider(page, 'Magenta').press('End')
  await slider(page, 'Black').press('Home')
  await expect(heading(page)).toHaveText('#FF00FF')
  await choose(page, 'Basic')
  await expect(slider(page, 'Hue')).toHaveValue('300')
  await slider(page, 'Brightness').press('Home')
  await expect(heading(page)).toHaveText('#000000')
  await choose(page, 'CMYK')
  expect(await inks(page)).toEqual(['0', '0', '0', '100'])

  await input(page).fill('ff0000')
  await input(page).press('Enter')
  await expect(slider(page, 'Magenta')).toHaveValue('100')
  expect(await inks(page)).toEqual(['0', '100', '100', '0'])
})

test('each track ends in the colours that its slider gives', async ({ page }) => {
  for (const name of INKS) {
    await page.goto('/?c=70e6d2')
    await choose(page, 'CMYK')
    const track = await slider(page, name).evaluate((element) => element.style.getPropertyValue('--track').match(/#[0-9A-F]{6}/g)!)
    await slider(page, name).press('Home')
    await expect(heading(page)).toHaveText(track.at(0)!)
    await slider(page, name).press('End')
    await expect(heading(page)).toHaveText(track.at(-1)!)
  }
})

for (const [name, width, text] of [['desktop', 1280, 16], ['phone', 320, 16], ['phone with text at 200%', 320, 32]] as const) {
  test(`shows a long code whole, and is accessible, on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    const client = await page.context().newCDPSession(page)
    await client.send('Page.setFontSizes', { fontSizes: { standard: text } })
    await page.goto('/?c=c00101')
    await choose(page, 'CMYK')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const cut = await page.getByText('cmyk(0%, 99.5%, 99.5%, 24.7%)').evaluate((element) => {
      const code = element.firstChild as Text
      return [...code.data.matchAll(/\S+/g)].filter(({ index, 0: part }) => {
        const range = document.createRange()
        range.setStart(code, index)
        range.setEnd(code, index + part.length)
        return range.getClientRects().length > 1
      }).map(([part]) => part)
    })
    expect(cut, 'numbers cut in two').toEqual([])
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).exclude('[data-sample]').analyze()
    expect(violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.html) }))).toEqual([])
  })
}
