import { expect, test, type Page } from '@playwright/test'
import { file, png } from './png'

const [RED, GREEN, BLUE, YELLOW] = ['#E03030', '#309030', '#3050D0', '#F0D040']
const COLORS = [RED, GREEN, BLUE, YELLOW]
const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))

const stripes = png(400, 200, (x) => rgb(COLORS[Math.floor(x / 100)]!))
const sign = png(400, 200, (x, y) => (x >= 150 && x < 250 && y >= 50 && y < 150 ? rgb(RED) : [255, 255, 255]))
const cutout = png(400, 200, (x) => (x < 200 ? [0, 0, 0, 0] : rgb(BLUE)))
/** The first two parts of every colour say which pixel it is. */
const map = png(200, 100, (x, y) => [x, y, 128])

const photo = (page: Page) => page.getByRole('img', { name: 'Your image' })
const picked = (page: Page) => page.getByRole('heading', { level: 2, name: /^#/ })
const palette = (page: Page) => page.getByRole('region', { name: 'Palette' })
const uses = (page: Page, options = {}) => palette(page).getByRole('button', { name: /^Use #/, ...options })
const loupe = (page: Page) => page.locator('[data-loupe]')
const slider = (page: Page, name: string) => page.getByRole('slider', { name })
const pages = (page: Page) => page.evaluate(() => history.length)
const link = (hex: string) => `/image?c=${hex.slice(1).toLowerCase()}`

async function open(page: Page, image = stripes) {
  await page.goto('/image')
  await page.getByLabel('Choose image').setInputFiles(image)
  await expect(photo(page)).toBeVisible()
}

/** Moves the mouse to a place in the image, as a part of its width and height. */
async function point(page: Page, across: number, down = 0.5) {
  // Nothing on the page can be pressed while one screen still fades into the next.
  await expect(page.locator('html')).not.toHaveAttribute('data-moving')
  const box = (await photo(page).boundingBox())!
  await page.mouse.move(box.x + box.width * across, box.y + box.height * down, { steps: 4 })
}

async function press(page: Page, across: number, down?: number) {
  await point(page, across, down)
  await page.mouse.down()
  await page.mouse.up()
}

test('starts without an image, in the colour of the link', async ({ page }) => {
  await page.goto('/image?c=3366cc')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Image')
  await expect(page.getByRole('heading', { level: 2, name: 'Pick colors from an image' })).toBeVisible()
  await expect(page.getByLabel('Choose image')).toHaveAttribute('type', 'file')
  await expect(page.getByText('Your image stays on this device.')).toBeVisible()
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Export' })).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(page.locator('.hero')).toHaveCSS('background-color', 'rgb(51, 102, 204)')
  await page.goto('/image?c=nope')
  await expect(page.getByRole('alert')).toHaveText('That link has an invalid color')
})

test('explains a file it cannot open, and keeps the image that is open', async ({ page }) => {
  const message = 'That file could not be opened. Try a JPEG, PNG or WebP image.'
  await page.goto('/image')
  await page.getByLabel('Choose image').setInputFiles(file('notes.txt', 'text/plain', 'Not an image'))
  await expect(page.getByRole('alert')).toHaveText(message)
  await page.getByLabel('Choose image').setInputFiles(sign)
  await expect(photo(page)).toBeVisible()
  await expect(page.getByRole('alert')).toBeHidden()
  await page.getByRole('banner').getByLabel('Change image').setInputFiles(file('fake.png', 'image/png', 'Not an image'))
  await expect(page.getByRole('alert')).toHaveText(message)
  await expect(photo(page)).toBeVisible()
  await expect(picked(page)).toHaveText(RED)
  await page.getByLabel('Change image').setInputFiles(stripes)
  await expect(uses(page)).toHaveCount(4)
  await expect(page.getByRole('alert')).toBeHidden()
})

test('starts with the strongest colour, not with the background', async ({ page }) => {
  await open(page, sign)
  await expect(picked(page)).toHaveText(RED)
  await expect(page).toHaveURL(link(RED))
  await expect(uses(page)).toHaveCount(2)
  await expect(uses(page).first()).toHaveAccessibleName(/^Use #FFFFFF, /)
  await expect(uses(page, { pressed: true })).toHaveAccessibleName(/^Use #E03030, /)
  const details = page.getByRole('region', { name: 'Picked color' })
  await expect(details.getByRole('list', { name: 'Codes' })).toContainText('rgb(224, 48, 48)')
})

test('uses and copies the colours of the palette', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page)
  const before = await pages(page)
  await expect(uses(page)).toHaveCount(4)
  for (const hex of COLORS) {
    await palette(page).getByRole('button', { name: `Use ${hex}` }).click()
    await expect(picked(page)).toHaveText(hex)
    await expect(page).toHaveURL(link(hex))
    await expect(uses(page, { pressed: true })).toHaveAccessibleName(new RegExp(`^Use ${hex}, `))
    // The marker goes to a place that has this colour.
    await expect(slider(page, 'Across')).toHaveAttribute('aria-valuetext', new RegExp(`^${hex}, \\d+% across$`))
  }
  expect(await pages(page)).toBe(before)
  await palette(page).getByRole('button', { name: `Copy ${GREEN}` }).click()
  await expect(page.getByText(`Copied ${GREEN}`)).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(GREEN)
})

test('follows the mouse while it is pressed, and changes the link on release', async ({ page }) => {
  await open(page)
  await press(page, 0.1)
  await expect(page).toHaveURL(link(RED))
  await page.mouse.down()
  await expect(loupe(page)).toContainText(RED)
  for (const [across, hex] of [[0.4, GREEN], [0.6, BLUE], [0.9, YELLOW]] as const) {
    await point(page, across)
    await expect(picked(page)).toHaveText(hex)
    await expect(page).toHaveURL(link(RED))
  }
  await page.mouse.up()
  await expect(page).toHaveURL(link(YELLOW))
})

test('picks the pixel under the mouse', async ({ page }) => {
  await open(page, map)
  for (const [across, down] of [[0.02, 0.04], [0.31, 0.77], [0.98, 0.96]] as const) {
    await press(page, across, down)
    await expect(slider(page, 'Across')).toHaveAttribute('aria-valuetext', new RegExp(`, ${across * 100}% across$`))
    const [x, y] = rgb((await picked(page).textContent())!)
    expect(Math.abs(x! - across * 200), `across ${across}`).toBeLessThanOrEqual(1)
    expect(Math.abs(y! - down * 100), `down ${down}`).toBeLessThanOrEqual(1)
  }
})

test('picking adds nothing to the history, so Back leaves the screen', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await page.getByRole('button', { name: 'Tools' }).click()
  await page.getByRole('link', { name: 'Image', exact: true }).click()
  await expect(page).toHaveURL('/image?c=3366cc')
  const before = await pages(page)
  await page.getByLabel('Choose image').setInputFiles(stripes)
  await expect(photo(page)).toBeVisible()
  for (const [i, hex] of COLORS.entries()) {
    await press(page, (i + 0.5) / 4)
    await expect(page).toHaveURL(link(hex))
  }
  expect(await pages(page)).toBe(before)
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('#3366CC')
})

test('a loupe shows what is under the mouse', async ({ page }) => {
  await open(page, sign)
  await expect(loupe(page)).toHaveCount(0)
  await point(page, 0.1)
  await expect(loupe(page)).toContainText('#FFFFFF')
  await point(page, 0.5)
  await expect(loupe(page)).toContainText(RED)
  await point(page, 0.9)
  await expect(loupe(page)).toContainText('#FFFFFF')
  // Looking is not picking.
  await expect(picked(page)).toHaveText(RED)
  await expect(page).toHaveURL(link(RED))
  await page.mouse.move(2, 2)
  await expect(loupe(page)).toHaveCount(0)
})

test('an empty part of the image keeps the colour', async ({ page }) => {
  await open(page, cutout)
  await expect(picked(page)).toHaveText(BLUE)
  await point(page, 0.25)
  await expect(loupe(page)).toContainText('Transparent')
  await page.mouse.down()
  await expect(loupe(page)).toContainText('Transparent')
  await page.mouse.up()
  await expect(picked(page)).toHaveText(BLUE)
  await expect(page).toHaveURL(link(BLUE))
  // An image with nothing in it does not take the place of this one.
  await page.getByLabel('Change image').setInputFiles(png(40, 20, () => [0, 0, 0, 0]))
  await expect(page.getByRole('alert')).toHaveText('That image is fully transparent, so it has no colors to pick.')
  await expect(uses(page)).toHaveCount(1)
})

for (const name of ['Across', 'Down']) {
  test(`arrow keys on ${name} move the marker both ways`, async ({ page }) => {
    await open(page, map)
    await press(page, 0.5, 0.5)
    await expect(slider(page, 'Across')).toHaveAttribute('aria-valuetext', /^#[0-9A-F]{6}, 50% across$/)
    await expect(slider(page, 'Down')).toHaveAttribute('aria-valuetext', /^#[0-9A-F]{6}, 50% down$/)
    const place = async () => rgb((await picked(page).textContent())!).slice(0, 2)
    const [x, y] = await place() as [number, number]
    const before = await pages(page)

    await slider(page, name).focus()
    for (const [key, right, lower] of [
      ['ArrowRight', 1, 0], ['ArrowDown', 1, 1], ['ArrowLeft', 0, 1], ['ArrowUp', 0, 0],
      ['Shift+ArrowRight', 10, 0], ['Shift+ArrowDown', 10, 10], ['Shift+ArrowLeft', 0, 10], ['Shift+ArrowUp', 0, 0],
    ] as const) {
      await page.keyboard.press(key)
      await expect.poll(place, key).toEqual([x + right, y + lower])
    }

    // It stops at the edge, and comes back from there at once.
    for (let i = 0; i < 12; i++) await page.keyboard.press('Shift+ArrowLeft')
    await expect.poll(place).toEqual([0, y])
    await page.keyboard.press('ArrowRight')
    await expect.poll(place).toEqual([1, y])
    await expect(page).toHaveURL(link((await picked(page).textContent())!))
    expect(await pages(page)).toBe(before)
  })
}

test('in a large image the arrow keys move by a whole square of the loupe', async ({ page }) => {
  // At this size a square is three pixels wide, and so is every colour.
  await open(page, png(1800, 20, (x) => [Math.floor(x / 3) % 256, 0, 128]))
  await press(page, 0.5)
  const red = async () => rgb((await picked(page).textContent())!)[0]!
  const start = await red()
  await slider(page, 'Across').focus()
  await page.keyboard.press('ArrowRight')
  await expect.poll(red).toBe(start + 1)
  await page.keyboard.press('Shift+ArrowRight')
  await expect.poll(red).toBe(start + 11)
})

test('opens a file that is dropped or pasted', async ({ page }) => {
  // What the browser sends. Returns whether the page took the event for itself.
  const send = (type: 'dragover' | 'drop' | 'paste', { name, mimeType, buffer }: typeof stripes) => page.evaluate(([kind, title, format, data]) => {
    const files = new DataTransfer()
    files.items.add(new File([Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0))], title, { type: format }))
    const options = { bubbles: true, cancelable: true }
    const event = kind === 'paste'
      ? new ClipboardEvent(kind, { ...options, clipboardData: files })
      : new DragEvent(kind, { ...options, dataTransfer: files })
    ;(kind === 'paste' ? document.body : document.querySelector('header')!).dispatchEvent(event)
    return event.defaultPrevented
  }, [type, name, mimeType, btoa(String.fromCharCode(...buffer))] as const)

  await page.goto('/image')
  // Browsers only offer a drop where the page has taken this one. Otherwise they leave the app and show the file.
  expect(await send('dragover', stripes)).toBe(true)
  expect(await send('drop', stripes)).toBe(true)
  await expect(photo(page)).toBeVisible()
  await expect(uses(page)).toHaveCount(4)
  await send('paste', sign)
  await expect(uses(page)).toHaveCount(2)
  await expect(picked(page)).toHaveText(RED)
})

test('shares the picked colour, and exports it with the palette', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page)
  await press(page, 0.1)
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(page.getByText('Link copied')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/\?c=e03030$/)

  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Export' }).click()
  const panel = page.getByRole('dialog', { name: 'Export' })
  const code = panel.getByLabel('Code preview')
  await expect(code).toContainText('--color-main: #E03030;')
  const text = (await code.textContent())!
  expect(Array.from(text.matchAll(/--color-palette-\d+: (#\w+);/g), (match) => match[1]).sort()).toEqual([...COLORS].sort())
  expect(text).toContain('--color-palette-1: ')
  await panel.getByLabel('Palette').uncheck({ force: true })
  await expect(code).toHaveText(':root { --color-main: #E03030; }')
  await panel.getByLabel('Palette').check({ force: true })
  await panel.getByLabel('Picked color').uncheck({ force: true })
  await expect(code).not.toContainText('--color-main')
})

test('keeps the image while other screens are open, but not after a reload', async ({ page }) => {
  await open(page)
  await press(page, 0.4)
  await expect(page).toHaveURL(link(GREEN))
  const place = (await slider(page, 'Across').getAttribute('aria-valuetext'))!
  const unchanged = async () => {
    await expect(photo(page)).toBeVisible()
    await expect(picked(page)).toHaveText(GREEN)
    await expect(uses(page)).toHaveCount(4)
    await expect(slider(page, 'Across')).toHaveAttribute('aria-valuetext', place)
  }

  await page.getByRole('link', { name: 'Color', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(GREEN)
  await page.getByRole('button', { name: 'Tools' }).click()
  await page.getByRole('link', { name: 'Image', exact: true }).click()
  await unchanged()
  await page.getByRole('button', { name: 'Tools' }).click()
  await page.getByRole('link', { name: 'Contrast', exact: true }).click()
  await expect(page).toHaveURL('/contrast?t=309030&b=ffffff')
  await page.goBack()
  await unchanged()
  await page.getByRole('link', { name: 'Open in Color' }).click()
  await expect(page).toHaveURL('/?c=309030')
  await page.goBack()
  await unchanged()

  await page.reload()
  await expect(page.getByRole('heading', { level: 2, name: 'Pick colors from an image' })).toBeVisible()
  await expect(photo(page)).toBeHidden()
  await expect(page.locator('.hero')).toHaveCSS('background-color', 'rgb(48, 144, 48)')
})

test('opens drawings', async ({ page }) => {
  await open(page, file('logo.svg', 'image/svg+xml', `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20">
      <path fill="${RED}" d="M0 0h20v20H0z"/><path fill="${BLUE}" d="M20 0h20v20H20z"/>
    </svg>`))
  await expect(uses(page)).toHaveCount(2)
  await press(page, 0.45)
  await expect(picked(page)).toHaveText(RED)
  await press(page, 0.55)
  await expect(picked(page)).toHaveText(BLUE)
})

test('reads a turned photo the way it is shown', async ({ page }) => {
  await page.goto('/image')
  const jpeg = await page.evaluate(async (colors) => {
    const canvas = document.createElement('canvas')
    canvas.width = 400
    canvas.height = 200
    const context = canvas.getContext('2d')!
    for (const [i, color] of colors.entries()) {
      context.fillStyle = color
      context.fillRect(i * 100, 0, 100, 200)
    }
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 1))
    return Array.from(new Uint8Array(await blob!.arrayBuffer()))
  }, COLORS)
  // The note a camera adds when it is held upright, right after the first two bytes. The 6 means "turn a quarter to the right".
  const note = [0xff, 0xe1, 0, 34, ...new TextEncoder().encode('Exif\0\0MM\0*'), 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0]
  await page.getByLabel('Choose image').setInputFiles(
    file('photo.jpg', 'image/jpeg', new Uint8Array([...jpeg.slice(0, 2), ...note, ...jpeg.slice(2)])),
  )

  // The stripes stand side by side in the file, and lie below each other on screen.
  expect(await photo(page).evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([200, 400])
  await expect(uses(page)).toHaveCount(4)
  for (const [i, hex] of COLORS.entries()) {
    await press(page, 0.5, (i + 0.5) / 4)
    // JPEG changes colours a little.
    const off = async () => Math.max(...rgb((await picked(page).textContent())!).map((part, j) => Math.abs(part - rgb(hex)[j]!)))
    await expect.poll(off, `stripe ${i + 1}`).toBeLessThan(4)
  }
})

test.describe('where a worker cannot read exact colours', () => {
  // The service worker would answer before the test can change the file.
  test.use({ serviceWorkers: 'block' })

  test('reads the image on the page instead', async ({ page }) => {
    // Private windows in Safari do something like this.
    const noise = `
      const { prototype } = OffscreenCanvasRenderingContext2D
      const read = prototype.getImageData
      prototype.getImageData = function (...area) {
        const image = read.apply(this, area)
        for (let i = 2; i < image.data.length; i += 4) image.data[i] ^= 1
        return image
      }
    `
    let changed = false
    await page.route('**/image.worker*', async (route) => {
      const response = await route.fetch()
      await route.fulfill({ response, body: `${noise}\n${await response.text()}` })
      changed = true
    })
    await open(page, map)
    expect(changed).toBe(true)
    await press(page, 0.5)
    // Blue is 128 everywhere, which is 80 in the code.
    await expect(picked(page)).toHaveText(/^#[0-9A-F]{4}80$/)
  })
})

test.describe('phone at 320 px', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true })

  const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  test('fits, and leaves room to scroll past a tall image', async ({ page }) => {
    await page.goto('/image')
    await fits(page)
    await page.getByLabel('Choose image').setInputFiles(stripes)
    await expect(uses(page)).toHaveCount(4)
    await fits(page)
    await page.getByLabel('Change image').setInputFiles(png(100, 400, (_, y) => rgb(y < 200 ? RED : BLUE)))
    await expect(uses(page)).toHaveCount(2)
    await fits(page)
    // A finger on the image picks a colour, so it can only scroll beside or below it.
    expect((await photo(page).boundingBox())!.height).toBeLessThan(480)
  })

  test('a finger picks a colour without moving the page', async ({ page }) => {
    await open(page)
    await expect(page.locator('html')).not.toHaveAttribute('data-moving')
    const box = (await photo(page).boundingBox())!
    const place = (across: number, down: number) => ({ x: box.x + box.width * across, y: box.y + box.height * down })
    const tap = place(0.9, 0.5)
    await page.touchscreen.tap(tap.x, tap.y)
    await expect(page).toHaveURL(link(YELLOW))
    await expect(loupe(page)).toHaveCount(0)

    const client = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...touchPoints: { x: number; y: number }[]) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints })
    const lens = page.locator('.loupe-lens')
    await touch('touchStart', place(0.1, 0.95))
    await expect(loupe(page)).toContainText(RED)
    await expect(lens).toBeInViewport({ ratio: 1 })
    // Anywhere else, moving a finger up scrolls down.
    for (const down of [0.8, 0.6, 0.4, 0.2, 0.05]) await touch('touchMove', place(0.4, down))
    await expect(loupe(page)).toContainText(GREEN)
    await expect(lens).toBeInViewport({ ratio: 1 })
    await expect(picked(page)).toHaveText(GREEN)
    await expect(page).toHaveURL(link(YELLOW))
    await touch('touchMove', place(0.6, 0.05))
    await expect(loupe(page)).toContainText(BLUE)
    await expect(lens).toBeInViewport({ ratio: 1 })
    await fits(page)
    await touch('touchEnd')
    await expect(loupe(page)).toHaveCount(0)
    await expect(page).toHaveURL(link(BLUE))
    expect(await page.evaluate(() => scrollY)).toBe(0)
  })

  test('a pinch zooms in and picks nothing, and the loupe keeps its size', async ({ page }) => {
    await open(page)
    await expect(page.locator('html')).not.toHaveAttribute('data-moving')
    const url = page.url()
    const box = (await photo(page).boundingBox())!
    const client = await page.context().newCDPSession(page)
    await client.send('Input.synthesizePinchGesture', { x: box.x + box.width / 2, y: box.y + box.height / 2, scaleFactor: 3 })
    await expect.poll(() => page.evaluate(() => visualViewport!.scale)).toBeCloseTo(3, 1)
    await expect(page).toHaveURL(url)

    // The part of the image that is still on the screen, measured from the corner of the screen.
    const part = await photo(page).evaluate((element) => {
      const [{ left, top, right, bottom }, view] = [element.getBoundingClientRect(), visualViewport!]
      return {
        left: Math.max(0, left - view.offsetLeft), right: Math.min(view.width, right - view.offsetLeft),
        top: Math.max(0, top - view.offsetTop), bottom: Math.min(view.height, bottom - view.offsetTop),
      }
    })
    for (const [x, y] of [[part.left, part.top], [part.right, part.top], [part.left, part.bottom], [part.right, part.bottom]] as const) {
      const place = { x: x === part.left ? x + 4 : x - 4, y: y === part.top ? y + 4 : y - 4 }
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [place] })
      const lens = await page.locator('.loupe-lens').evaluate((element, { x, y }) => {
        const [box, view] = [element.getBoundingClientRect(), visualViewport!]
        const [left, top, half] = [box.left - view.offsetLeft, box.top - view.offsetTop, box.width / 2]
        return { size: box.width * view.scale, space: Math.min(left, top, view.width - left - box.width), away: Math.hypot(left + half - x, top + half - y) * view.scale }
      }, place)
      expect(lens.size).toBeCloseTo(140, 0)
      expect(lens.space).toBeGreaterThan(0)
      // It floats 122 px from the finger, and a little more where the edge of the screen pushes it aside.
      expect(lens.away).toBeLessThan(150)
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await expect(loupe(page)).toHaveCount(0)
    }
  })
})
