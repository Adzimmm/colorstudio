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

test('a suggested name applies at once, a typed one waits for Enter', async ({ page }) => {
  await page.goto('/')
  const before = await page.evaluate(() => history.length)
  await input(page).focus()
  await page.keyboard.type('Coral')
  await expect(input(page)).toHaveValue('Coral')
  await expect(page.locator('datalist option[value="Coral pink"]')).toHaveCount(1)
  await expect(heading(page)).toHaveText('#70E6D2')
  // What browsers send when a suggestion is chosen.
  await input(page).evaluate((element) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(element, 'Coral pink')
    element.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' }))
  })
  await expect(heading(page)).toHaveText('#FF6163')
  await expect(input(page)).toHaveValue('#FF6163')
  await input(page).blur()
  expect(await page.evaluate(() => history.length)).toBe(before + 1)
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

test('a picker drag adds one history entry', async ({ page }) => {
  await page.goto('/contrast?t=70e6d2&b=ffffff')
  const before = await page.evaluate(() => history.length)
  const field = page.getByRole('combobox', { name: 'Text', exact: true })
  const picker = page.getByLabel('Text picker')
  const drag = (type: string, value: string) => picker.evaluate((element, [name, next]) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(element, next)
    element.dispatchEvent(new Event(name!, { bubbles: true }))
  }, [type, value])
  for (const value of ['#112233', '#223344', '#334455']) {
    await drag('input', value)
    await expect(field).toHaveValue(value)
  }
  expect(await page.evaluate(() => history.length)).toBe(before)
  await drag('change', '#334455')
  await expect(page).toHaveURL(/\?t=334455&b=ffffff$/)
  expect(await page.evaluate(() => history.length)).toBe(before + 1)
  await page.goBack()
  await expect(field).toHaveValue('#70E6D2')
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

  // Imitates the events recorded in Safari on iOS 26: input and change for every step, then blur.
  const step = (page: Page, value: string) => page.getByLabel('Text picker').evaluate((element, next) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(element, next)
    element.dispatchEvent(new Event('input', { bubbles: true }))
    element.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
  const send = (page: Page, type: string) => page.getByLabel('Text picker').dispatchEvent(type)

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => Object.assign(window, { GestureEvent: class {} }))
    await page.goto('/?c=3366cc')
  })

  const field = (page: Page) => page.getByRole('combobox', { name: 'Text', exact: true })

  test('many steps make one history entry', async ({ page }) => {
    await page.goto('/contrast?t=3366cc&b=ffffff')
    const before = await page.evaluate(() => history.length)
    await send(page, 'click')
    for (let i = 0; i < 120; i++) await step(page, `#ff${(i + 16).toString(16)}00`)
    await expect(field(page)).toHaveValue('#FF8700')
    await send(page, 'blur')
    await expect(page).toHaveURL(/\?t=ff8700&b=ffffff$/)
    expect(await page.evaluate(() => history.length)).toBe(before + 1)
    await page.goBack()
    await expect(field(page)).toHaveValue('#3366CC')
  })

  test('closing without choosing leaves Back as it was', async ({ page }) => {
    await page.goto('/contrast?t=112233&b=ffffff')
    await send(page, 'click')
    await send(page, 'blur')
    await page.waitForTimeout(200)
    await expect(field(page)).toHaveValue('#112233')
    await page.goBack()
    await expect(heading(page)).toHaveText('#3366CC')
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
