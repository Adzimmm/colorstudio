import { converter, formatHex } from 'culori'
import { describe, expect, it } from 'vitest'
import {
  CONTRAST_TARGETS, checkContrast, contrastRatio, fixContrast, formatCodes, formatRatio, fromLch,
  inverse, mixColor, parseColor, readMix, relatedColors, scale, shades, tints, toLch, tones, type Hex,
} from './index'

/** Seeded, so a failure can be repeated. */
function randomColors(count: number, seed: number): Hex[] {
  let state = seed
  return Array.from({ length: count }, () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    const value = ((t ^ (t >>> 14)) >>> 0) & 0xffffff
    return `#${value.toString(16).padStart(6, '0').toUpperCase()}` as Hex
  })
}

const channels = (hex: Hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
const hueGap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)

/** Written from the WCAG definition, without culori. */
function referenceRatio(a: Hex, b: Hex): number {
  const luminance = (hex: Hex) => {
    const [r, g, bl] = channels(hex).map((v) => {
      const s = v / 255
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    }) as [number, number, number]
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

describe('parseColor', () => {
  it.each([
    ['#70E6D2', '#70E6D2'], ['70e6d2', '#70E6D2'], ['  #0f8 ', '#00FF88'],
    ['rgb(112, 230, 210)', '#70E6D2'], ['RGB(112 230 210)', '#70E6D2'],
    ['hsl(0, 100%, 50%)', '#FF0000'], ['hsl(-120deg 100% 50%)', '#0000FF'],
    ['hsl(480, 100%, 50%)', '#00FF00'],
  ])('reads %s', (input, expected) => expect(parseColor(input)).toBe(expected))

  it.each([
    '', '#', 'red', '#12', '#1234', '#12345678', '#GGGGGG', 'rgb(300, 0, 0)', 'rgb(-1, 0, 0)',
    'rgb(1, 2)', 'rgba(1, 2, 3, 0.5)', 'rgb(1 2 3 / 50%)', 'hsl(0, 101%, 50%)', 'hsl(0, 50, 50)',
  ])('rejects %j', (input) => expect(parseColor(input)).toBeNull())
})

describe('conversion', () => {
  it('matches published OKLCH values', () => {
    const red = toLch('#FF0000')
    expect(red.l).toBeCloseTo(0.628, 3)
    expect(red.c).toBeCloseTo(0.2577, 3)
    expect(red.h).toBeCloseTo(29.23, 1)
    expect(toLch('#0000FF').h).toBeCloseTo(264.05, 1)
  })

  it('survives a round trip through every code', () => {
    const toRgb = converter('rgb')
    const extremes: Hex[] = ['#000000', '#FFFFFF', '#808080', '#808081', '#FF0001', '#010000', '#FFFFFE']
    for (const hex of [...extremes, ...randomColors(20000, 1)]) {
      const codes = formatCodes(hex)
      expect(fromLch(toLch(hex))).toBe(hex)
      expect(parseColor(codes.rgb)).toBe(hex)
      expect(parseColor(codes.hsl), codes.hsl).toBe(hex)
      expect(formatHex(toRgb(codes.oklch))?.toUpperCase(), codes.oklch).toBe(hex)
    }
  })
})

describe('ramps', () => {
  it('matches the blueprint for #70E6D2', () => {
    expect(shades('#70E6D2')).toEqual(
      ['#70E6D2', '#60C8B6', '#51AA9B', '#428D81', '#347267', '#26574F', '#193E38', '#0D2722'])
    expect(tints('#70E6D2')).toEqual(
      ['#70E6D2', '#86E9D8', '#9AEDDD', '#ADF0E3', '#BFF3E8', '#CFF6EE', '#E0F9F4', '#EFFCF9'])
    expect(tones('#70E6D2')).toEqual(
      ['#70E6D2', '#80E3D1', '#8EE0D1', '#9BDED0', '#A7DBD0', '#B1D7CF', '#BBD4CF', '#C5D1CE'])
  })

  it('keeps blue tints blue', () => {
    const { h } = toLch('#0000FF')
    for (const tint of tints('#0000FF')) expect(hueGap(toLch(tint).h, h)).toBeLessThan(5)
  })

  it('moves lightness one way and starts at the main colour', () => {
    for (const hex of randomColors(2000, 2)) {
      const light = tints(hex).map((x) => toLch(x).l)
      const dark = shades(hex).map((x) => toLch(x).l)
      expect(tints(hex)[0]).toBe(hex)
      for (let i = 1; i < light.length; i++) {
        expect(light[i]!, hex).toBeGreaterThanOrEqual(light[i - 1]! - 0.002)
        expect(dark[i]!, hex).toBeLessThanOrEqual(dark[i - 1]! + 0.002)
      }
    }
  })

  it('handles black and white', () => {
    expect(new Set(shades('#000000'))).toEqual(new Set(['#000000']))
    expect(new Set(tints('#FFFFFF'))).toEqual(new Set(['#FFFFFF']))
  })
})

describe('scale', () => {
  it('has the Tailwind steps, with the main colour at the nearest one', () => {
    expect(scale('#70E6D2').map(({ step }) => step)).toEqual([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950])
    expect(scale('#70E6D2')[3]).toEqual({ step: 300, hex: '#70E6D2' })
    expect(scale('#3366CC')[7]).toEqual({ step: 700, hex: '#3366CC' })
    expect(scale('#FFFFFF')[0]!.hex).toBe('#FFFFFF')
    expect(scale('#000000')[10]!.hex).toBe('#000000')
  })

  it('keeps the main colour, gets darker at every step, and is never stronger than the main colour', () => {
    for (const hex of randomColors(2000, 5)) {
      const steps = scale(hex)
      expect(steps.filter((step) => step.hex === hex).length, hex).toBe(1)
      const lch = steps.map((step) => toLch(step.hex))
      for (let i = 1; i < lch.length; i++) expect(lch[i]!.l, hex).toBeLessThan(lch[i - 1]!.l)
      for (const { c } of lch) expect(c, hex).toBeLessThan(toLch(hex).c + 0.006)
    }
  })
})

describe('sliders', () => {
  it('start at the colour itself', () => {
    for (const hex of randomColors(2000, 6)) expect(mixColor(readMix(hex))).toBe(hex)
    for (const hex of ['#FFFFFF', '#000000', '#808080', '#0000FF', '#FFFF00'] as const) expect(mixColor(readMix(hex))).toBe(hex)
  })

  it('make a colour warmer or cooler, including grey', () => {
    for (const hex of ['#808080', '#70E6D2', '#3366CC'] as const) {
      const mix = readMix(hex)
      const [r, , b] = channels(hex) as [number, number, number]
      const [warmR, , warmB] = channels(mixColor({ ...mix, temperature: 60 })) as [number, number, number]
      const [coolR, , coolB] = channels(mixColor({ ...mix, temperature: -60 })) as [number, number, number]
      expect(warmR - warmB, hex).toBeGreaterThan(r - b)
      expect(coolR - coolB, hex).toBeLessThan(r - b)
    }
  })

  it('end at grey, black and white', () => {
    const mix = readMix('#3366CC')
    expect(toLch(mixColor({ ...mix, saturation: 0 })).c).toBeLessThan(0.005)
    expect(mixColor({ ...mix, lightness: 0 })).toBe('#000000')
    expect(mixColor({ ...mix, lightness: 100 })).toBe('#FFFFFF')
  })
})

describe('related colours', () => {
  it('rotates hue for #70E6D2', () => {
    expect(relatedColors('#70E6D2')).toEqual({
      complementary: '#FFB6CB', analogous: ['#97E3A9', '#69E2F7'], triadic: ['#D7C1FF', '#FFBF89'],
    })
    expect(inverse('#70E6D2')).toBe('#8F192D')
    expect(inverse('#FFFFFF')).toBe('#000000')
  })

  it.each<Hex>(['#000000', '#808080', '#FFFFFF'])('has none for %s', (hex) =>
    expect(relatedColors(hex)).toBeNull())
})

describe('contrast', () => {
  it('does not round a failing pair into a pass', () => {
    expect(checkContrast('#777777', '#FFFFFF')).toMatchObject({ label: '4.47', large: true, aa: false })
    expect(checkContrast('#767676', '#FFFFFF')).toMatchObject({ label: '4.54', aa: true, aaa: false })
    expect(formatRatio(6.9999)).toBe('6.99')
    expect(checkContrast('#000000', '#FFFFFF').label).toBe('21.00')
  })

  it('agrees with the WCAG formula', () => {
    const a = randomColors(5000, 3)
    const b = randomColors(5000, 4)
    a.forEach((hex, i) => expect(contrastRatio(hex, b[i]!)).toBeCloseTo(referenceRatio(hex, b[i]!), 6))
  })
})

describe('fixContrast', () => {
  it('fixes the blueprint example', () => {
    const { darker, lighter } = fixContrast('#70E6D2', '#FFFFFF', 4.5)
    expect(darker!.ratio).toBeGreaterThanOrEqual(4.5)
    expect(darker!.ratio).toBeLessThan(4.6)
    expect(lighter).toBeNull()
  })

  it('leaves a passing pair alone', () => {
    expect(fixContrast('#000000', '#FFFFFF', 7)).toEqual({ alreadyPasses: true, darker: null, lighter: null })
  })

  it('reports when neither direction can pass', () => {
    expect(fixContrast('#777777', '#777777', 7)).toMatchObject({ darker: null, lighter: null })
  })

  it('never labels a failing result as a pass, over 10,000 random pairs', () => {
    const colors = randomColors(10000, 5)
    const others = randomColors(10000, 6)
    const targets = Object.values(CONTRAST_TARGETS)
    colors.forEach((color, i) => {
      const other = others[i]!
      const target = targets[i % 3]!
      const result = fixContrast(color, other, target)
      if (result.alreadyPasses) return
      for (const fix of [result.darker, result.lighter]) {
        if (fix) expect(referenceRatio(fix.hex, other), `${color} on ${other}`).toBeGreaterThanOrEqual(target)
      }
      // A direction is null only when black or white itself fails.
      expect(result.darker === null).toBe(referenceRatio('#000000', other) < target)
      expect(result.lighter === null).toBe(referenceRatio('#FFFFFF', other) < target)
    })
  }, 60000)

  it('finds the nearest passing colour', () => {
    const others = randomColors(150, 8)
    randomColors(150, 7).forEach((color, i) => {
      const other = others[i]!
      const base = toLch(color)
      const result = fixContrast(color, other, 4.5)
      if (result.alreadyPasses) return
      for (const [fix, step] of [[result.darker, -0.001], [result.lighter, 0.001]] as const) {
        if (!fix) continue
        let l = base.l
        while (l > 0 && l < 1 && referenceRatio(fromLch({ ...base, l }), other) < 4.5) l += step
        // Compare the final HEX values, because rounding to 8 bits shifts dark colours noticeably.
        const firstPassing = toLch(fromLch({ ...base, l })).l
        const extra = Math.abs(toLch(fix.hex).l - base.l) - Math.abs(firstPassing - base.l)
        expect(extra, `${color} on ${other}`).toBeLessThan(0.002)
      }
    })
  }, 60000)
})
