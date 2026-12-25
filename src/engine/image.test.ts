import { describe, expect, it } from 'vitest'
import { cellSize, colorAt, imagePalette, middleColor, readCells, type Hex, type Pixels } from './index'

type Color = readonly [red: number, green: number, blue: number, alpha?: number]

const RED: Color = [224, 48, 48]
const GREEN: Color = [48, 144, 48]
const BLUE: Color = [48, 80, 208]
const YELLOW: Color = [240, 208, 64]
const WHITE: Color = [255, 255, 255]
const CLEAR: Color = [0, 0, 0, 0]

const hex = ([r, g, b]: Color) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}` as Hex

function paint(width: number, height: number, color: (x: number, y: number) => Color): Pixels {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b, alpha = 255] = color(x, y)
      data.set([r, g, b, alpha], (y * width + x) * 4)
    }
  }
  return { width, height, data }
}

/** The same numbers every time, from 0 to 1. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff
    return state / 0x7fffffff
  }
}

const mix = (a: Color, b: Color, amount: number): Color =>
  [0, 1, 2].map((i) => Math.round(a[i]! + (b[i]! - a[i]!) * amount)) as unknown as Color

/** Moves each channel by up to `by`, as the noise in a photo does. */
const shake = ([r, g, b]: Color, by: number, random: () => number): Color =>
  [r, g, b].map((v) => v + Math.round((random() * 2 - 1) * by)) as unknown as Color

/** A disc with smooth edges. */
const disc = (centerX: number, centerY: number, radius: number, inside: Color, outside: Color) => (x: number, y: number) =>
  mix(inside, outside, Math.max(0, Math.min(1, Math.hypot(x + 0.5 - centerX, y + 0.5 - centerY) - radius + 0.5)))

const colors = (pixels: Pixels, count?: number) => imagePalette(pixels, count).map((spot) => spot.hex)

describe('reading a colour', () => {
  it('reads single pixels of a small image, and small squares of a large one', () => {
    expect(cellSize(paint(40, 30, () => RED))).toBe(1)
    expect(cellSize(paint(4032, 30, () => RED))).toBe(7)
    expect(cellSize(paint(4032, 2, () => RED))).toBe(2)
    const small = paint(2, 2, (x, y) => (x === y ? RED : BLUE))
    expect([colorAt(small, 0.5, 0.5), colorAt(small, 1.5, 0.5), colorAt(small, 1.9, 1.9)]).toEqual([RED, BLUE, RED].map(hex))
  })

  it('stays exact up to an edge, where an average would invent a colour', () => {
    const image = paint(1800, 20, (x) => (x < 900 ? RED : BLUE))
    for (const x of [896, 898, 899.4]) expect(colorAt(image, x, 10), `${x}`).toBe(hex(RED))
    for (const x of [900.6, 902, 904]) expect(colorAt(image, x, 10), `${x}`).toBe(hex(BLUE))
  })

  it('never mixes two colours, also where each fills half of a square', () => {
    const image = paint(2400, 8, (x) => (x % 40 < 2 ? RED : WHITE))
    expect(cellSize(image)).toBe(4)
    const read = Array.from({ length: 120 }, (_, x) => colorAt(image, 100 + x + 0.5, 4))
    expect([...new Set(read)].sort()).toEqual([hex(RED), '#FFFFFF'].sort())
  })

  it('evens out noise', () => {
    const random = seeded(1)
    const image = paint(6000, 40, () => shake([100, 150, 200], 20, random))
    const read = colorAt(image, 3000, 20)!
    ;[100, 150, 200].forEach((expected, i) =>
      expect(Math.abs(Number.parseInt(read.slice(1 + i * 2, 3 + i * 2), 16) - expected)).toBeLessThanOrEqual(6))
  })

  it('reads corners and points outside as the nearest place inside', () => {
    const image = paint(3000, 2000, (x, y) => (x < 100 && y < 100 ? RED : x >= 2900 && y >= 1900 ? BLUE : WHITE))
    expect([colorAt(image, 0, 0), colorAt(image, -50, -50)]).toEqual([hex(RED), hex(RED)])
    expect([colorAt(image, 3000, 2000), colorAt(image, 9999, 9999)]).toEqual([hex(BLUE), hex(BLUE)])
  })

  it('finds nothing where the image is mostly transparent', () => {
    const image = paint(30, 10, (x) => (x < 10 ? CLEAR : x < 20 ? [224, 48, 48, 100] : [224, 48, 48, 200]))
    expect([5, 15, 25].map((x) => colorAt(image, x, 5))).toEqual([null, null, hex(RED)])
    // A line that is much thinner than one square can still be picked.
    const line = paint(3000, 10, (x) => (x === 1500 ? RED : CLEAR))
    expect([1490, 1500.5, 1510].map((x) => colorAt(line, x, 5))).toEqual([null, hex(RED), null])
  })

  it('puts the same colour in the middle of the magnified square, and nothing past the edge', () => {
    const image = paint(1200, 800, (x, y) => [x % 256, y % 256, 90])
    for (const [x, y] of [[0, 0], [600, 400], [1199, 799], [321.7, 45.2]] as const) {
      expect(middleColor(readCells(image, x, y, 9))).toBe(colorAt(image, x, y))
    }
    const corner = readCells(image, 0, 0, 3)
    expect(Array.from({ length: 9 }, (_, i) => corner[i * 4 + 3])).toEqual([0, 0, 0, 0, 255, 255, 0, 255, 255])
  })
})

describe('imagePalette', () => {
  it('keeps every large area, exactly', () => {
    const stripes = [RED, GREEN, BLUE, YELLOW]
    expect(colors(paint(400, 100, (x) => stripes[Math.floor(x / 100)]!)).sort()).toEqual(stripes.map(hex).sort())
  })

  it('does not count the smooth edges of a drawing', () => {
    expect(colors(paint(90, 90, disc(45, 45, 20, [0, 0, 0], WHITE)))).toEqual(['#FFFFFF', '#000000'])
    expect(colors(paint(900, 900, disc(450, 450, 200, RED, WHITE)))).toEqual(['#FFFFFF', hex(RED)])
  })

  it('leaves out a transparent background', () => {
    const logo = paint(200, 200, (x, y) => (Math.hypot(x - 100, y - 100) > 60 ? CLEAR : x < 100 ? RED : YELLOW))
    expect(colors(logo).sort()).toEqual([hex(RED), hex(YELLOW)].sort())
    expect(colors(paint(50, 50, () => CLEAR))).toEqual([])
  })

  it('finds a small striking colour in a photo', () => {
    const random = seeded(2)
    const noisy = (color: Color): Color => mix(color, random() < 0.5 ? [0, 0, 0] : WHITE, random() * 0.12)
    // A sea that fades from top to bottom, with a red boat that covers 1% of it.
    const sea = paint(640, 480, (x, y) =>
      noisy(x >= 300 && x < 356 && y >= 200 && y < 255 ? [214, 40, 40] : mix([150, 190, 220], [30, 80, 130], y / 480)))
    const boat = imagePalette(sea).find(({ hex: color }) => Number.parseInt(color.slice(1, 3), 16) > 180 && Number.parseInt(color.slice(3, 5), 16) < 90)
    expect(boat).toBeDefined()
    expect(boat!.x).toBeGreaterThan(300)
    expect(boat!.x).toBeLessThan(356)
    expect(boat!.y).toBeGreaterThan(200)
    expect(boat!.y).toBeLessThan(255)
  })

  it('never mixes a grey with a colour', () => {
    const random = seeded(3)
    const image = paint(300, 300, (x) => shake(x < 150 ? RED : [128, 128, 128], 8, random))
    const palette = colors(image, 2)
    expect(palette).toHaveLength(2)
    for (const color of palette) {
      const [r, g] = [1, 3].map((i) => Number.parseInt(color.slice(i, i + 2), 16)) as [number, number]
      expect(r - g < 20 || r - g > 156, color).toBe(true)
    }
  })

  it('gives each colour a place that really shows it, the largest area first', () => {
    const image = paint(1500, 1000, (x, y) => (y < 600 ? mix(BLUE, WHITE, x / 1500) : x < 1200 ? GREEN : YELLOW))
    const palette = imagePalette(image)
    expect(palette.length).toBeGreaterThanOrEqual(5)
    expect(palette.length).toBeLessThanOrEqual(6)
    for (const { hex: color, x, y } of palette) expect(colorAt(image, x, y)).toBe(color)
    expect(palette.findIndex((spot) => spot.hex === hex(GREEN))).toBeLessThan(palette.findIndex((spot) => spot.hex === hex(YELLOW)))
    expect(imagePalette(image)).toEqual(palette)
  })

  it('finds a thin bar wherever it is, lying or standing', () => {
    for (let at = 1; at < 178; at += 10) {
      const bar = (i: number) => (i >= at && i < at + 2 ? RED : WHITE)
      expect(colors(paint(320, 180, (_, y) => bar(y))), `lying at ${at}`).toEqual(['#FFFFFF', hex(RED)])
      expect(colors(paint(180, 320, (x) => bar(x))), `standing at ${at}`).toEqual(['#FFFFFF', hex(RED)])
    }
  })

  it('leaves out lines that are too thin to pick, unless there is nothing around them', () => {
    expect(colors(paint(1500, 3, (x) => (x % 20 === 10 ? RED : WHITE)))).toEqual(['#FFFFFF'])
    expect(colors(paint(1500, 3, (x) => (x === 700 ? RED : CLEAR)))).toEqual([hex(RED)])
  })

  it('only gives colours that differ, and that can be picked where it says', () => {
    const random = seeded(4)
    const up = (to: number) => Math.floor(random() * to)
    for (let i = 0; i < 60; i++) {
      const parts = Array.from({ length: 1 + up(8) }, (): Color => [up(256), up(256), up(256), random() < 0.15 ? 0 : 255])
      const [wide, high, noise] = [1 + up(40), 1 + up(20), up(3) * 12]
      const image = paint(1 + up(1800), 1 + up(60), (x, y) => {
        const [r, g, b, alpha] = parts[(Math.floor(x / wide) + 3 * Math.floor(y / high)) % parts.length]!
        return [...(shake([r, g, b], noise, random) as [number, number, number]), alpha!]
      })
      const palette = imagePalette(image)
      expect(new Set(palette.map((spot) => spot.hex)).size, `image ${i}`).toBe(palette.length)
      for (const { hex: color, x, y } of palette) expect(colorAt(image, x, y), `image ${i}`).toBe(color)
    }
  })

  it('works on tiny and very thin images', () => {
    expect(imagePalette(paint(1, 1, () => RED))).toEqual([{ hex: hex(RED), x: 0.5, y: 0.5 }])
    expect(colors(paint(5000, 1, (x) => (x < 3000 ? RED : BLUE)))).toEqual([hex(RED), hex(BLUE)])
    expect(colors(paint(3, 4000, () => GREEN))).toEqual([hex(GREEN)])
  })
})
