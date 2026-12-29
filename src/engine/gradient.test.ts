import { describe, expect, it } from 'vitest'
import { toLch, type Hex } from './color'
import { fromHsb } from './hsb'
import { FAVORITES, gradientCss, gradientImage, gradientTop, MAX_GRADIENT_COLORS, nextColor, randomColors, readyMade, startGradient, type Gradient } from './gradient'

const base: Gradient = { colors: ['#3366CC', '#FFCC00'], kind: 'linear', angle: 90, smooth: true }
const SAMPLES: Hex[] = ['#70E6D2', '#3366CC', '#FF0000', '#FFFF00', '#FFFFFF', '#000000', '#808080', '#010102', '#FAF0E6', '#1A0033']

describe('CSS', () => {
  it('has a line for older browsers before the smooth one', () =>
    expect(gradientCss(base)).toBe('background: linear-gradient(90deg, #3366CC, #FFCC00);\nbackground: linear-gradient(90deg in oklab, #3366CC, #FFCC00);'))
  it('is one plain line for Classic', () =>
    expect(gradientCss({ ...base, smooth: false })).toBe('background: linear-gradient(90deg, #3366CC, #FFCC00);'))
  it('leaves the angle out of radial gradients', () =>
    expect(gradientImage({ ...base, kind: 'radial' })).toBe('radial-gradient(circle in oklab, #3366CC, #FFCC00)'))
  it('closes the circle of conic gradients', () =>
    expect(gradientImage({ ...base, kind: 'conic', angle: 45 })).toBe('conic-gradient(from 45deg in oklab, #3366CC, #FFCC00, #3366CC)'))
})

it('Smooth keeps color in the middle where Classic turns gray', () => {
  const smooth = gradientTop({ ...base, colors: ['#0000FF', '#FFFF00'] })
  expect(toLch(smooth).c).toBeGreaterThan(0.06)
  expect(gradientTop({ ...base, colors: ['#0000FF', '#FFFF00'], smooth: false })).toBe('#808080')
})

it('finds the color at the top edge', () => {
  expect(gradientTop({ ...base, angle: 180 })).toBe('#3366CC')
  expect(gradientTop({ ...base, angle: 0 })).toBe('#FFCC00')
  expect(gradientTop({ ...base, kind: 'conic', angle: 0 })).toBe('#3366CC')
  expect(gradientTop({ ...base, kind: 'conic', angle: 360 })).toBe('#3366CC')
  expect(gradientTop({ ...base, kind: 'conic', angle: 180 })).toBe('#FFCC00')
})

it.each(SAMPLES)('starts from %s, with colors that clearly differ', (hex) => {
  expect(startGradient(hex).colors).toEqual([hex, nextColor([hex])])
  const made = readyMade(hex)
  expect(made).toHaveLength(6)
  expect(new Set(made.map(({ colors }) => colors.join())).size).toBe(made.length)
  for (const { colors } of [...made, startGradient(hex)]) {
    expect(colors[0]).toBe(hex)
    expect(new Set(colors).size).toBe(colors.length)
    for (const color of colors) expect(color).toMatch(/^#[0-9A-F]{6}$/)
  }
})

it('never passes through gray on the way between two ready-made colors', () => {
  const strong: Hex[] = Array.from({ length: 24 }, (_, i) => fromHsb({ hue: i * 15, saturation: 80, brightness: 85 }))
  // Pastel and Mist fade on purpose.
  const made = strong.flatMap(readyMade).filter(({ name }) => name !== 'Pastel' && name !== 'Mist')
  const random = Array.from({ length: 1000 }, () => ({ name: 'Random', colors: randomColors() }))
  for (const { name, colors } of [...FAVORITES, ...made, ...random]) {
    expect(new Set(colors).size, `${name} ${colors}`).toBe(colors.length)
    for (let i = 1; i < colors.length; i++) {
      const [from, to] = [colors[i - 1]!, colors[i]!]
      const middle = gradientTop({ ...base, colors: [from, to] })
      expect(toLch(middle).c, `${name} ${from} ${to}`).toBeGreaterThan(Math.min(toLch(from).c, toLch(to).c) * 0.75)
    }
  }
})

it('has no muddy yellow: every light hue stays light', () => {
  for (const hex of ['#FF0000', '#E64980', '#6B4226', '#FFCC00'] as Hex[]) {
    for (const color of readyMade(hex).filter(({ name }) => name !== 'Night').flatMap(({ colors }) => colors.slice(1))) {
      const { l, h } = toLch(color)
      if (h > 75 && h < 135) expect(l, `${hex} ${color}`).toBeGreaterThan(0.8)
    }
  }
})

it.each(SAMPLES)('adds colors after %s without repeating one', (hex) => {
  for (const { colors } of [startGradient(hex), ...readyMade(hex)]) {
    const all = [...colors]
    while (all.length < MAX_GRADIENT_COLORS) all.push(nextColor(all))
    expect(new Set(all).size).toBe(MAX_GRADIENT_COLORS)
  }
})
