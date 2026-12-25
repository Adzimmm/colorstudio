import { describe, expect, it } from 'vitest'
import {
  fromHsb, HARMONY_TURNS, HUE_WHEEL, inverse, isNeutral, monochromatic, relatedColors, toHsb, toLch, type Harmony, type Hex,
} from './index'

const SAMPLES: Hex[] = ['#70E6D2', '#3366CC', '#FFFF00', '#0000FF', '#FF0000', '#0035FD', '#1A0033', '#F8C8DC', '#A8A29E']

/** Steps of the golden ratio spread evenly over all 16.7 million colours. */
const spread = (count: number): Hex[] =>
  Array.from({ length: count }, (_, i) => `#${((i * 0x9e3779) % 0x1000000).toString(16).padStart(6, '0').toUpperCase()}` as Hex)

const channels = (hex: Hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
/** How far two angles are apart, 0 to 180. */
const apart = (a: number, b: number) => Math.abs(((a - b + 900) % 360) - 180)

describe('harmonies', () => {
  it('give the pairs that are opposite on the colour wheel', () => {
    // Yellow and blue, red and cyan, green and magenta
    expect(relatedColors('#FFFF00')?.complementary).toEqual(['#FFFF00', '#0000FF'])
    expect(relatedColors('#FF0000')?.complementary).toEqual(['#FF0000', '#00FFFF'])
    expect(relatedColors('#00FF00')?.complementary).toEqual(['#00FF00', '#FF00FF'])
    expect(relatedColors('#3366CC')?.complementary).toEqual(['#3366CC', '#CC9933'])
  })

  it('are complete palettes for #70E6D2', () => {
    expect(relatedColors('#70E6D2')).toEqual({
      complementary: ['#70E6D2', '#E67084'],
      split: ['#70E6D2', '#E670BF', '#E69770'],
      analogous: ['#70E697', '#70E6D2', '#70BFE6'],
      triadic: ['#70E6D2', '#D270E6', '#E6D270'],
      square: ['#70E6D2', '#9770E6', '#E67084', '#BFE670'],
      tetradic: ['#70E6D2', '#7084E6', '#E67084', '#E6D270'],
    })
  })

  it.each(SAMPLES)('turn the hue of %s by the angles on the wheel', (hex) => {
    const main = toHsb(hex).hue
    const related = relatedColors(hex)!
    // Between two hues of the wheel that are 60 degrees apart, a weak colour has few codes to choose from.
    const oneCode = 60 / (Math.max(...channels(hex)) - Math.min(...channels(hex)))
    for (const [name, turns] of Object.entries(HARMONY_TURNS) as [Harmony, readonly number[]][]) {
      expect(related[name], name).toHaveLength(turns.length)
      expect(related[name][(turns as number[]).indexOf(0)], name).toBe(hex)
      related[name].forEach((color, i) => expect(apart(toHsb(color).hue, main + turns[i]!), `${name} ${color}`).toBeLessThan(oneCode))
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

it('inverse also turns light into dark, which the complementary colour does not', () => {
  expect(inverse('#70E6D2')).toBe('#8F192D')
  expect(relatedColors('#70E6D2')?.complementary[1]).toBe('#E67084')
  // Halfway between light and dark they are the same.
  expect(inverse('#3366CC')).toBe(relatedColors('#3366CC')?.complementary[1])
  expect(inverse('#FFFFFF')).toBe('#000000')
  expect(inverse('#7F7F7F')).toBe('#808080')
})

it('the pale wheel has the hues of the colour wheel, equally light all the way', () => {
  expect(HUE_WHEEL).toHaveLength(24)
  HUE_WHEEL.forEach((color, i) => {
    const pure = fromHsb({ hue: i * 15, saturation: 100, brightness: 100 })
    expect(apart(toLch(color).h, toLch(pure).h), color).toBeLessThan(2)
    expect(Math.abs(toLch(color).l - 0.82), color).toBeLessThan(0.01)
  })
})
