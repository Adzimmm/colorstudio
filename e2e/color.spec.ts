import { expect, test, type Page } from '@playwright/test'

const input = (page: Page) => page.getByRole('combobox', { name: 'Color', exact: true })
const heading = (page: Page) => page.getByRole('heading', { level: 1 })

test('opens links, including ones with other parameters', async ({ page }) => {
  await page.goto('/')
  await expect(heading(page)).toHaveText('#70E6D2')
  for (const query of ['?c=3366cc', '?c=3366cc&utm_source=x', '?c=%233366CC']) {
    await page.goto(`/${query}`)
    await expect(heading(page)).toHaveText('#3366CC')
    await expect(input(page)).toHaveValue('#3366CC')
  }
  await page.goto('/?c=nope')
  await expect(page.getByRole('alert')).toHaveText('That link has an invalid color')
  await expect(heading(page)).toHaveText('#70E6D2')
})

test('keeps the last valid colour when input is invalid', async ({ page }) => {
  await page.goto('/')
  await input(page).fill('rgb(300, 0, 0)')
  await input(page).press('Enter')
  await expect(page.getByText('Enter a color like')).toBeVisible()
  await expect(input(page)).toHaveAttribute('aria-invalid', 'true')
  await expect(heading(page)).toHaveText('#70E6D2')
  await input(page).fill('rgb(255, 0, 0)')
  await input(page).press('Enter')
  await expect(page.getByText('Enter a color like')).toBeHidden()
  await expect(heading(page)).toHaveText('#FF0000')
  await expect(page).toHaveURL(/\?c=ff0000$/)
})

test('reads names, and says which name is nearest', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Close to')).toBeVisible()
  await page.getByRole('link', { name: 'Light teal' }).click()
  await expect(heading(page)).toHaveText('#90E4C1')
  await expect(page.getByRole('main').getByText('Light teal', { exact: true })).toBeVisible()
  await expect(page.getByText('Close to')).toBeHidden()
  await input(page).fill('Rebecca Purple')
  await input(page).press('Enter')
  await expect(heading(page)).toHaveText('#663399')
  await expect(input(page)).toHaveValue('#663399')
  await expect(page.getByRole('button', { name: 'Copy CSS name rebeccapurple' })).toBeVisible()
})

const suggestions = (page: Page) => page.getByRole('listbox', { name: 'Color suggestions' }).getByRole('option')

test('typing suggests names, and a pressed one applies at once', async ({ page }) => {
  await page.goto('/')
  const before = await page.evaluate(() => history.length)
  await input(page).focus()
  await expect(suggestions(page)).toHaveCount(0)
  await page.keyboard.type('cor')
  await expect(suggestions(page)).toHaveCount(5)
  await expect(suggestions(page).first()).toHaveText(/^Cor.*#[0-9A-F]{6}$/)
  await page.keyboard.type('al pi')
  await expect(heading(page)).toHaveText('#70E6D2')
  await suggestions(page).filter({ hasText: 'Coral pink' }).click()
  await expect(heading(page)).toHaveText('#FF6163')
  await expect(input(page)).toHaveValue('#FF6163')
  await expect(suggestions(page)).toHaveCount(0)
  await input(page).blur()
  expect(await page.evaluate(() => history.length)).toBe(before + 1)
})

test('a pressed suggestion wins where the browser takes the focus away first', async ({ page }) => {
  await page.goto('/')
  await input(page).fill('coral')
  // Imitates Safari on iOS: the field loses the focus between the press and the click.
  const option = suggestions(page).filter({ hasText: 'Coral pink' })
  await option.dispatchEvent('pointerdown')
  await input(page).blur()
  await option.dispatchEvent('click')
  await expect(heading(page)).toHaveText('#FF6163')
  await expect(suggestions(page)).toHaveCount(0)
})

test('a press on the large code copies it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/?c=3366cc')
  const code = heading(page).getByRole('button')
  const sign = code.locator('svg')
  await expect(sign).toHaveCSS('opacity', '0')
  await code.hover()
  await expect(sign).toHaveCSS('opacity', '1')
  await code.click()
  await expect(page.getByText('Copied #3366CC')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('#3366CC')
})

test('an emptied field gets the code of the colour back', async ({ page }) => {
  await page.goto('/?c=3366cc')
  const before = await page.evaluate(() => history.length)
  await input(page).fill('')
  await expect(input(page)).toHaveAttribute('placeholder', '#3366CC')
  await input(page).blur()
  await expect(input(page)).toHaveValue('#3366CC')
  await input(page).fill('  ')
  await page.keyboard.press('Enter')
  await expect(input(page)).toHaveValue('#3366CC')
  await expect(input(page)).toHaveAttribute('aria-invalid', 'false')
  expect(await page.evaluate(() => history.length)).toBe(before)
})

test('suggestions work by keyboard', async ({ page }) => {
  await page.goto('/')
  await input(page).focus()
  // A complete name is a colour itself, so nothing is marked and Enter takes the text.
  await page.keyboard.type('Coral')
  await expect(suggestions(page).first()).toHaveText('Coral#FF7F50')
  await expect(input(page)).not.toHaveAttribute('aria-activedescendant')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  const second = suggestions(page).nth(1)
  await expect(second).toHaveAttribute('aria-selected', 'true')
  await expect(input(page)).toHaveAttribute('aria-activedescendant', (await second.getAttribute('id'))!)
  const code = (await second.textContent())!.slice(-7)
  await page.keyboard.press('Enter')
  await expect(heading(page)).toHaveText(code)

  // Part of a name is no colour, so Enter takes the marked first suggestion.
  await input(page).fill('forest gre')
  await page.keyboard.press('Enter')
  await expect(heading(page)).toHaveText('#228B22')
  await input(page).fill('blu')
  await expect(suggestions(page)).toHaveCount(5)
  await page.keyboard.press('Escape')
  await expect(suggestions(page)).toHaveCount(0)
})

test('Back and Forward restore the colour', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await page.getByRole('button', { name: /^Use .*Shades 4 of 8/ }).click()
  const shade = await heading(page).textContent()
  expect(shade).not.toBe('#3366CC')
  await page.goBack()
  await expect(heading(page)).toHaveText('#3366CC')
  await expect(input(page)).toHaveValue('#3366CC')
  await page.goForward()
  await expect(heading(page)).toHaveText(shade!)
})

const wheel = (page: Page) => page.locator('[data-wheel]')

/** A place on the wheel: 0 degrees is at the top, and 1 is as far out as the marker goes. */
async function onWheel(page: Page, degrees: number, distance: number) {
  const box = (await wheel(page).boundingBox())!
  const angle = (degrees * Math.PI) / 180
  const reach = (box.width / 2 - 14) * distance
  return [box.x + box.width / 2 + reach * Math.sin(angle), box.y + box.height / 2 - reach * Math.cos(angle)] as const
}

test('the wheel changes hue and saturation live, and one drag adds one history entry', async ({ page }) => {
  await page.goto('/?c=3366cc')
  const before = await page.evaluate(() => history.length)
  await wheel(page).scrollIntoViewIfNeeded()
  await page.mouse.move(...await onWheel(page, 30, 0.9))
  await page.mouse.down()
  await expect(slider(page, 'Hue')).toHaveValue(/^(29|30|31)$/)
  await expect(slider(page, 'Saturation')).toHaveValue(/^(89|90|91)$/)
  await page.mouse.move(...await onWheel(page, 145, 0.5), { steps: 6 })
  await expect(slider(page, 'Hue')).toHaveValue(/^14[4-6]$/)
  await expect(slider(page, 'Saturation')).toHaveValue(/^(49|50|51)$/)
  await expect(slider(page, 'Lightness')).toHaveValue('53')
  // Outside the wheel it stays at the edge.
  await page.mouse.move(...await onWheel(page, 145, 2), { steps: 3 })
  await expect(slider(page, 'Saturation')).toHaveValue(/^(99|100)$/)
  expect(await page.evaluate(() => history.length)).toBe(before)
  await page.mouse.up()
  const code = (await heading(page).textContent())!
  await expect(page).toHaveURL(`/?c=${code.slice(1).toLowerCase()}`)
  expect(await page.evaluate(() => history.length)).toBe(before + 1)
  await page.goBack()
  await expect(heading(page)).toHaveText('#3366CC')
})

test('the wheel also finds a colour from black', async ({ page }) => {
  await page.goto('/?c=000000')
  await wheel(page).scrollIntoViewIfNeeded()
  await page.mouse.click(...await onWheel(page, 30, 1))
  await expect(heading(page)).not.toHaveText('#000000')
  await expect(slider(page, 'Hue')).toHaveValue(/^(28|29|30|31|32)$/)
})

test('the circle in the field only shows the colour', async ({ page }) => {
  await page.goto('/')
  await expect(input(page)).toBeVisible()
  await expect(page.locator('input[type=color]')).toHaveCount(0)
})

const slider = (page: Page, name: string) => page.getByRole('slider', { name })
const entries = (page: Page) => page.evaluate(() => history.length)

test('dragging a slider changes the colour live, in one history entry', async ({ page }) => {
  await page.goto('/?c=3366cc')
  const before = await entries(page)
  await slider(page, 'Lightness').scrollIntoViewIfNeeded()
  const box = (await slider(page, 'Lightness').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 8 })
  const live = await heading(page).textContent()
  expect(live).not.toBe('#3366CC')
  expect(await entries(page)).toBe(before)
  await page.mouse.up()
  await expect(page).toHaveURL(`/?c=${live!.slice(1).toLowerCase()}`)
  expect(await entries(page)).toBe(before + 1)
  await page.goBack()
  await expect(heading(page)).toHaveText('#3366CC')
  await expect(slider(page, 'Lightness')).toHaveValue('53')
})

test('sliders work by keyboard, with one history entry for a run of keys', async ({ page }) => {
  await page.goto('/?c=808080')
  const before = await entries(page)
  await slider(page, 'Temperature').focus()
  for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight')
  await expect(slider(page, 'Temperature')).toHaveAttribute('aria-valuetext', '20 warmer')
  const warm = (await heading(page).textContent())!
  await expect(page).toHaveURL(`/?c=${warm.slice(1).toLowerCase()}`)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Tab')
  await expect(page).not.toHaveURL(`/?c=${warm.slice(1).toLowerCase()}`)
  expect(await entries(page)).toBe(before + 1)
  await page.goBack()
  await expect(heading(page)).toHaveText('#808080')
  await expect(slider(page, 'Temperature')).toHaveValue('0')
})

test('sliders keep their place when the colour turns grey', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await slider(page, 'Saturation').focus()
  await page.keyboard.press('Home')
  await page.waitForTimeout(400)
  await expect(slider(page, 'Hue')).toHaveValue('262')
  await page.keyboard.press('End')
  const hue = await slider(page, 'Hue').inputValue()
  expect(hue).toBe('262')
  await expect(heading(page)).not.toHaveText('#3366CC')
})

test('copies codes and the share link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
  await page.getByRole('button', { name: /^Copy RGB/ }).click()
  await expect(page.getByText('Copied rgb(112, 230, 210)')).toBeVisible()
  expect(await clipboard()).toBe('rgb(112, 230, 210)')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(page.getByText('Link copied')).toBeVisible()
  expect(await clipboard()).toMatch(/\/\?c=70e6d2$/)
})

test('offers the text when copying is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('blocked')) } })
  })
  await page.goto('/')
  await page.getByRole('button', { name: /^Copy HEX/ }).click()
  await expect(page.getByLabel('Press Ctrl+C or ⌘C to copy')).toBeFocused()
  expect(await page.evaluate(() => {
    const field = document.activeElement as HTMLInputElement
    return field.value.slice(field.selectionStart!, field.selectionEnd!)
  })).toBe('#70E6D2')
})

test('works by keyboard', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /^Use .*Tints 3 of 8/ }).focus()
  await page.keyboard.press('Enter')
  await expect(heading(page)).toHaveText('#9AEDDD')
})

test.describe('phone at 320 px', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true })

  test('fits, and a tapped swatch offers Copy and Use', async ({ page }) => {
    await page.goto('/')
    const tints = page.getByRole('region', { name: 'Tints' })
    await tints.getByRole('button', { name: /3 of 8/ }).tap()
    await expect(tints.getByRole('button', { name: 'Copy' })).toBeVisible()
    await expect(heading(page)).toHaveText('#70E6D2')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await tints.getByRole('button', { name: 'Use' }).tap()
    await expect(heading(page)).toHaveText('#9AEDDD')
  })
})

test.describe('Safari on iOS', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => Object.assign(window, { GestureEvent: class {} }))
    await page.goto('/?c=3366cc')
  })

  test('the status bar gets a new element to follow for every colour', async ({ page }) => {
    // The Library waits behind this screen with one of its own.
    const strip = page.locator('.status-bar').first()
    await expect(strip).toHaveCSS('background-color', 'rgb(51, 102, 204)')
    const first = await strip.elementHandle()
    await input(page).fill('coral')
    await input(page).press('Enter')
    await expect(strip).toHaveCSS('background-color', 'rgb(255, 127, 80)')
    expect(await first!.evaluate((element) => element.isConnected)).toBe(false)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(strip).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(strip).toHaveCSS('background-color', 'rgb(255, 127, 80)')
  })

  test('Enter closes the keyboard only when the colour is valid', async ({ page }) => {
    await input(page).fill('nope')
    await input(page).press('Enter')
    await expect(input(page)).toBeFocused()
    await input(page).fill('ff0000')
    await input(page).press('Enter')
    await expect(input(page)).not.toBeFocused()
    await expect(heading(page)).toHaveText('#FF0000')
  })
})
