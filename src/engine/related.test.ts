import { describe, expect, it } from 'vitest'
import { HARMONY_TURNS, HUE_WHEEL, inverse, isNeutral, monochromatic, relatedColors, toLch, type Harmony, type Hex } from './index'

const SAMPLES: Hex[] = ['#70E6D2', '#3366CC', '#FFFF00', '#0000FF', '#FF0000', '#0035FD', '#1A0033', '#F8C8DC', '#A8A29E']

/** Steps of the golden ratio spread evenly over all 16.7 million colours. */
const spread = (count: number): Hex[] =>
  Array.from({ length: count }, (_, i) => `#${((i * 0x9e3779) % 0x1000000).toString(16).padStart(6, '0').toUpperCase()}` as Hex)

const channels = (hex: Hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
/** How far two angles are apart, 0 to 180. */
const apart = (a: number, b: number) => Math.abs(((a - b + 900) % 360) - 180)

describe('harmonies', () => {
  it('give the pairs that colour theory is known for', () => {
    // Yellow and violet, blue and amber, red and cyan
    expect(relatedColors('#FFFF00')?.complementary).toEqual(['#FFFF00', '#7300FF'])
    expect(relatedColors('#0000FF')?.complementary).toEqual(['#0000FF', '#FFBF00'])
    expect(relatedColors('#FF0000')?.complementary).toEqual(['#FF0000', '#00E5FF'])
  })

  it('are complete palettes for #70E6D2', () => {
    expect(relatedColors('#70E6D2')).toEqual({
      complementary: ['#70E6D2', '#E67097'],
      split: ['#70E6D2', '#E670DB', '#E68270'],
      analogous: ['#70E692', '#70E6D2', '#70D4E6'],
      triadic: ['#70E6D2', '#A170E6', '#E6A670'],
      square: ['#70E6D2', '#7088E6', '#E67097', '#E6C870'],
      tetradic: ['#70E6D2', '#70B5E6', '#E67097', '#E6A670'],
    })
  })

  it.each(SAMPLES)('turn the hue of %s by the angles on the wheel', (hex) => {
    const main = toLch(hex).h
    const related = relatedColors(hex)!
    for (const [name, turns] of Object.entries(HARMONY_TURNS) as [Harmony, readonly number[]][]) {
      expect(related[name], name).toHaveLength(turns.length)
      expect(related[name][(turns as number[]).indexOf(0)], name).toBe(hex)
      // A colour this weak has few codes to choose from.
      const least = toLch(hex).c < 0.02 ? 8 : 1.5
      related[name].forEach((color, i) => expect(apart(toLch(color).h, main + turns[i]!), `${name} ${color}`).toBeLessThan(least))
    }
  })

  it('keep the strongest and the weakest channel, and never repeat a colour', () => {
    let checked = 0
    for (const hex of spread(2000)) {
      const related = relatedColors(hex)
      if (!related) {
        expect(isNeutral(hex), hex).toBe(true)
        continue
      }
      checked++
      const own = channels(hex)
      for (const colors of Object.values(related)) {
        expect(new Set(colors).size, hex).toBe(colors.length)
        for (const color of colors) {
          expect([Math.min(...channels(color)), Math.max(...channels(color))], `${hex} ${color}`).toEqual([Math.min(...own), Math.max(...own)])
        }
      }
    }
    expect(checked).toBeGreaterThan(1900)
  })

  it.each<Hex>(['#000000', '#808080', '#FFFFFF', '#FEFEFE', '#010102'])('do not exist for %s', (hex) =>
    expect(relatedColors(hex)).toBeNull())
})

describe('monochromatic', () => {
  it.each<Hex>([...SAMPLES, '#808080', '#FFFFFF', '#000000'])('has five steps of %s from light to dark', (hex) => {
    const colors = monochromatic(hex)
    expect(colors).toHaveLength(5)
    expect(colors.filter((color) => color === hex)).toHaveLength(1)
    const lightness = colors.map((color) => toLch(color).l)
    lightness.slice(1).forEach((l, i) => expect(lightness[i]! - l, colors.join(' ')).toBeGreaterThan(0.06))
  })

  it('always differs clearly from step to step', () => {
    for (const hex of spread(2000)) {
      const lightness = monochromatic(hex).map((color) => toLch(color).l)
      for (let i = 1; i < 5; i++) expect(lightness[i - 1]! - lightness[i]!, hex).toBeGreaterThan(0.06)
    }
  })
})

it('inverse is not the complementary colour', () => {
  expect(inverse('#70E6D2')).toBe('#8F192D')
  expect(inverse('#FFFFFF')).toBe('#000000')
  expect(inverse('#7F7F7F')).toBe('#808080')
})

it('the hue wheel goes round once, equally light all the way', () => {
  expect(HUE_WHEEL).toHaveLength(24)
  HUE_WHEEL.forEach((color, i) => {
    expect(apart(toLch(color).h, i * 15), color).toBeLessThan(2)
    expect(Math.abs(toLch(color).l - 0.82), color).toBeLessThan(0.01)
  })
})
