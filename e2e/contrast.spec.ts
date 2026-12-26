import { expect, test, type Page } from '@playwright/test'

const field = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true })
const verdict = (page: Page, text: string) => page.getByRole('heading', { name: text, exact: true })
const result = (page: Page) => page.getByRole('region', { name: /read|clear/i }).first()
const goal = (page: Page, name: string) => page.getByRole('radio', { name })
const slider = (page: Page, name = 'Text lightness') => page.getByRole('slider', { name })
const autoAdjust = (page: Page) => page.getByRole('button', { name: 'Auto adjust' })
const undo = (page: Page) => page.getByRole('button', { name: 'Undo' })
const entries = (page: Page) => page.evaluate(() => history.length)
/** The button rests for a moment after each press. */
const rest = (page: Page) => page.waitForTimeout(650)

test('says how easy the text is to read, from the unrounded ratio', async ({ page }) => {
  await page.goto('/contrast?t=777777&b=ffffff&utm_source=x')
  await expect(verdict(page, 'Only clear when large')).toBeVisible()
  await expect(result(page)).toContainText('4.47:1')
  await expect(page.getByText('Body text needs at least 4.5:1 (WCAG AA).')).toBeVisible()
  await expect(goal(page, 'Headings Pass 3:1')).toBeVisible()
  await expect(goal(page, 'Body text Fail 4.5:1')).toBeChecked()
  await field(page, 'Text').fill('767676')
  await field(page, 'Text').press('Enter')
  await expect(verdict(page, 'Easy to read')).toBeVisible()
  await expect(result(page)).toContainText('4.54:1')
  await expect(goal(page, 'Body text Pass 4.5:1')).toBeChecked()
  await expect(goal(page, 'Extra clear Fail 7:1')).toBeVisible()
  await expect(page.getByText('Nothing to adjust')).toBeVisible()
  await expect(autoAdjust(page)).toBeHidden()
  await expect(page).toHaveURL(/\/contrast\?t=767676&b=ffffff$/)
})

test('Auto adjust fixes a pair in one press, and Undo or Back returns to it', async ({ page }) => {
  await page.goto('/contrast')
  await expect(verdict(page, 'Hard to read')).toBeVisible()
  await expect(page.getByText('#008576 on #FFFFFF')).toBeVisible()
  await autoAdjust(page).click()
  await expect(verdict(page, 'Easy to read')).toBeVisible()
  await expect(page).toHaveURL(/\/contrast\?t=008576&b=ffffff$/)
  await expect(slider(page)).toHaveAttribute('aria-valuetext', /clear enough$/)
  // Both samples stay, so the change can still be seen.
  await expect(page.getByText('#70E6D2 on #FFFFFF')).toBeVisible()
  await rest(page)
  await undo(page).click()
  await expect(verdict(page, 'Hard to read')).toBeVisible()
  await expect(field(page, 'Text')).toHaveValue('#70E6D2')
  await rest(page)
  await autoAdjust(page).click()
  await expect(verdict(page, 'Easy to read')).toBeVisible()
  await page.goBack()
  await expect(field(page, 'Text')).toHaveValue('#70E6D2')
  await expect(autoAdjust(page)).toBeVisible()
})

test('a double press on Auto adjust does not undo it', async ({ page }) => {
  await page.goto('/contrast')
  await autoAdjust(page).click()
  await undo(page).click()
  await expect(verdict(page, 'Easy to read')).toBeVisible()
  await expect(field(page, 'Text')).toHaveValue('#008576')
})

test('changes the background instead, for the chosen goal', async ({ page }) => {
  await page.goto('/contrast?t=808080&b=777777')
  await page.locator('label', { hasText: 'Headings' }).click()
  await page.getByRole('radio', { name: 'Background' }).check({ force: true })
  await autoAdjust(page).click()
  await expect(verdict(page, 'Clear as large text')).toBeVisible()
  await expect(field(page, 'Text')).toHaveValue('#808080')
  await expect(field(page, 'Background')).not.toHaveValue('#777777')
  await expect(slider(page, 'Background lightness')).toHaveAttribute('aria-valuetext', /clear enough$/)
  // A higher goal can be tried right away, without undoing the first change.
  await goal(page, 'Extra clear').check({ force: true })
  await rest(page)
  await autoAdjust(page).click()
  await expect(verdict(page, 'Very easy to read')).toBeVisible()
})

test('always finds an answer, and says when it changes more than was asked', async ({ page }) => {
  await page.goto('/contrast?t=ffffff&b=777777')
  await goal(page, 'Extra clear').check({ force: true })
  await expect(page.getByText('No text color can reach that on this background, so Auto adjust changes the background.')).toBeVisible()
  await autoAdjust(page).click()
  await expect(verdict(page, 'Very easy to read')).toBeVisible()
  await expect(field(page, 'Text')).toHaveValue('#FFFFFF')

  await page.goto('/contrast?t=3366cc&b=cc6633')
  await goal(page, 'Extra clear').check({ force: true })
  await expect(page.getByText('No single change can reach that, so Auto adjust changes both colors.')).toBeVisible()
  await autoAdjust(page).click()
  await expect(verdict(page, 'Very easy to read')).toBeVisible()
  await rest(page)
  await undo(page).click()
  await expect(page).toHaveURL(/\/contrast\?t=3366cc&b=cc6633$/)
})

test('dragging the circle into the clear zone changes the pair live, in one history entry', async ({ page }) => {
  await page.goto('/contrast')
  const before = await entries(page)
  await slider(page).scrollIntoViewIfNeeded()
  const box = (await slider(page).boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.move(box.x + box.width * 0.84, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.4, y, { steps: 8 })
  await expect(verdict(page, 'Very easy to read')).toBeVisible()
  expect(await entries(page)).toBe(before)
  await page.mouse.up()
  await expect(page).not.toHaveURL('/contrast')
  expect(await entries(page)).toBe(before + 1)
  await page.goBack()
  await expect(verdict(page, 'Hard to read')).toBeVisible()
})

test('the circle in a field opens a wheel that changes the pair live, in one history entry', async ({ page }) => {
  await page.goto('/contrast?t=3366cc&b=ffffff')
  const before = await entries(page)
  await expect(page.locator('input[type=color]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Text color wheel' }).click()
  const panel = page.getByRole('dialog', { name: 'Text color' })
  const box = (await panel.locator('[data-wheel]').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + 30)
  await page.mouse.down()
  await expect(field(page, 'Text')).not.toHaveValue('#3366CC')
  await page.mouse.move(box.x + box.width - 30, box.y + box.height / 2, { steps: 5 })
  expect(await entries(page)).toBe(before)
  await page.mouse.up()
  const code = await field(page, 'Text').inputValue()
  await expect(page).toHaveURL(`/contrast?t=${code.slice(1).toLowerCase()}&b=ffffff`)
  expect(await entries(page)).toBe(before + 1)
  await expect(field(page, 'Background')).toHaveValue('#FFFFFF')

  // A press beside the panel closes it.
  await page.mouse.click(5, 400)
  await expect(panel).toBeHidden()
  await page.goBack()
  await expect(field(page, 'Text')).toHaveValue('#3366CC')
})

test('the wheel panel resets only its own colour to white, and stays open', async ({ page }) => {
  await page.goto('/contrast?t=3366cc&b=112233')
  await page.getByRole('button', { name: 'Background color wheel' }).click()
  const panel = page.getByRole('dialog', { name: 'Background color' })
  await panel.getByRole('button', { name: 'Reset to white' }).click()
  await expect(page).toHaveURL('/contrast?t=3366cc&b=ffffff')
  await expect(field(page, 'Background')).toHaveValue('#FFFFFF')
  await expect(panel).toBeVisible()
})

test('the wheel panel works by keyboard', async ({ page }) => {
  await page.goto('/contrast?t=3366cc&b=ffffff')
  const button = page.getByRole('button', { name: 'Background color wheel' })
  await button.focus()
  await page.keyboard.press('Enter')
  const brightness = page.getByRole('dialog', { name: 'Background color' }).getByRole('slider', { name: 'Brightness' })
  await expect(brightness).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Reset to white' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(brightness).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(field(page, 'Background')).not.toHaveValue('#FFFFFF')
  await page.keyboard.press('Escape')
  await expect(brightness).toBeHidden()
  await expect(button).toBeFocused()
  await expect(page).not.toHaveURL(/b=ffffff/)
})

test('the slider keeps the colour when it passes black', async ({ page }) => {
  await page.goto('/contrast')
  await slider(page).focus()
  await page.keyboard.press('Home')
  await expect(field(page, 'Text')).toHaveValue('#000000')
  await expect(page).toHaveURL(/t=000000/)
  await slider(page).fill('85')
  await expect(field(page, 'Text')).toHaveValue('#70E6D2')
})

test('Color says what the colour can be used for', async ({ page }) => {
  await page.goto('/?c=808080')
  await expect(page.getByRole('list', { name: 'On white, good for' }).getByRole('listitem')).toHaveText(['No: Body text', 'Yes: Headings', 'Yes: Icons'])
  await expect(page.getByRole('list', { name: 'On black, good for' }).getByRole('listitem')).toHaveText(['Yes: Body text', 'Yes: Headings', 'Yes: Icons'])
})

test('swaps, and moves between screens with the colour', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await page.getByRole('link', { name: 'Check contrast' }).click()
  await expect(page).toHaveURL(/\/contrast\?t=3366cc&b=ffffff$/)
  await expect(page.getByRole('main')).toBeFocused()
  await page.getByRole('button', { name: 'Swap' }).click()
  await expect(field(page, 'Text')).toHaveValue('#FFFFFF')
  await expect(field(page, 'Background')).toHaveValue('#3366CC')
  await page.getByRole('link', { name: 'Open background in Color' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('#3366CC')
  await page.goBack()
  await expect(field(page, 'Background')).toHaveValue('#3366CC')
})

test('reports an invalid link but keeps the readable colour', async ({ page }) => {
  await page.goto('/contrast?t=nope&b=112233')
  await expect(page.getByRole('alert')).toHaveText('That link has an invalid color')
  await expect(field(page, 'Background')).toHaveValue('#112233')
})

test('works by keyboard', async ({ page }) => {
  await page.goto('/contrast')
  await goal(page, 'Body text').focus()
  await page.keyboard.press('ArrowRight')
  await expect(goal(page, 'Extra clear')).toBeChecked()
  await autoAdjust(page).focus()
  await page.keyboard.press('Enter')
  await expect(verdict(page, 'Very easy to read')).toBeVisible()
  await expect(undo(page)).toBeFocused()
  await rest(page)
  await page.keyboard.press('Enter')
  await expect(verdict(page, 'Hard to read')).toBeVisible()
  await expect(autoAdjust(page)).toBeFocused()
})

test.describe('phone at 320 px', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true })

  test('fits, and shows both codes', async ({ page }) => {
    await page.goto('/contrast')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    for (const name of ['Text', 'Background']) {
      expect(await field(page, name).evaluate((element) => element.scrollWidth <= element.clientWidth), name).toBe(true)
    }
    await autoAdjust(page).tap()
    await expect(verdict(page, 'Easy to read')).toBeVisible()
    await page.getByRole('link', { name: 'Color', exact: true }).tap()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('#008576')
  })
})

test.describe('iPhone, between the bars of Safari', () => {
  test.use({ viewport: { width: 390, height: 699 }, hasTouch: true })

  test('shows the answer and Auto adjust without scrolling', async ({ page }) => {
    await page.goto('/contrast')
    const bar = (await page.getByRole('navigation', { name: 'Screens' }).boundingBox())!
    for (const part of [verdict(page, 'Hard to read'), autoAdjust(page)]) {
      const box = (await part.boundingBox())!
      expect(box.y + box.height).toBeLessThan(bar.y)
    }
  })
})

test('Auto adjust glows and ripples only while it can be pressed, and stays still with less motion', async ({ page }) => {
  const ripples = () => page.evaluate(() => document.getAnimations().filter((animation) => (animation as CSSAnimation).animationName === 'ripple').length)
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/contrast?t=70e6d2&b=ffffff')
  await expect(autoAdjust(page)).toHaveCSS('background-color', 'rgb(0, 113, 227)')
  expect(await ripples()).toBe(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await autoAdjust(page).click()
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible()
  await expect.poll(ripples).toBe(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/contrast?t=70e6d2&b=ffffff')
  await expect(autoAdjust(page)).toBeVisible()
  expect(await ripples()).toBe(0)
})
