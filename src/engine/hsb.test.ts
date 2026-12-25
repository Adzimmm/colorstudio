import { describe, expect, it } from 'vitest'
import { fromHsb, mixColor, readMix, toHsb, toHsbNear, type Hex } from './index'

/** Steps of the golden ratio spread evenly over all 16.7 million colours. */
const spread = (count: number): Hex[] =>
  Array.from({ length: count }, (_, i) => `#${((i * 0x9e3779) % 0x1000000).toString(16).padStart(6, '0').toUpperCase()}` as Hex)

describe('the colour wheel', () => {
  it('has the pure colours at its edge, 60 degrees apart', () => {
    const edge = [0, 60, 120, 180, 240, 300].map((hue) => fromHsb({ hue, saturation: 100, brightness: 100 }))
    expect(edge).toEqual(['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF'])
  })

  it('has white in the middle, which becomes grey and black as it dims', () => {
    const middle = [100, 60, 0].map((brightness) => fromHsb({ hue: 200, saturation: 0, brightness }))
    expect(middle).toEqual(['#FFFFFF', '#999999', '#000000'])
    expect(toHsb('#FFFFFF')).toEqual({ hue: 0, saturation: 0, brightness: 100 })
    expect(toHsb('#000000')).toEqual({ hue: 0, saturation: 0, brightness: 0 })
  })

  it('has one place for each colour, which gives that colour back', () => {
    const { hue, saturation, brightness } = toHsb('#3366CC')
    expect([hue, saturation, brightness].map(Math.round)).toEqual([220, 75, 80])
    for (const hex of spread(20000)) expect(fromHsb(toHsb(hex))).toBe(hex)
  })

  it('goes on past a full turn', () => {
    const at = (hue: number) => fromHsb({ hue, saturation: 75, brightness: 80 })
    expect(at(400)).toBe(at(40))
    expect(at(-140)).toBe(at(220))
    expect(at(-1e-15)).toBe(at(0))
  })
})

describe('a marker on the wheel', () => {
  it('stays where it is while its colour goes to black and back', () => {
    for (const hex of spread(200)) {
      const mix = readMix(hex)
      const start = toHsb(hex)
      let place = start
      for (const brightness of [80, 40, 12, 5, 1, 0, 1, 5, 12, 40, 80, 100]) {
        place = toHsbNear(mixColor({ ...mix, brightness }), place)
        expect([place.hue, place.saturation], `${hex} at ${brightness}`).toEqual([start.hue, start.saturation])
      }
    }
  })

  it('goes to the place of any other colour', () => {
    const last = toHsb('#3366CC')
    for (const hex of ['#3369CC', '#CC9933', '#808080', '#FFFFFF'] as const) expect(toHsbNear(hex, last)).toEqual(toHsb(hex))
  })
})
