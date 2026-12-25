import { describe, expect, it } from 'vitest'
import { byTone, COLOR_NAMES, FAMILIES, smooth, toneOf, type Hex } from './index'

const named = (name: string) => COLOR_NAMES.find((color) => color.name === name)!

describe('toneOf', () => {
  it.each([
    ['Baby blue', 'light'], ['Dusty blue', 'soft'], ['Azure', 'light'], ['Tomato', 'vivid'], ['Navy', 'dark'],
    ['White', 'light'], ['Silver', 'medium'], ['Black', 'dark'],
  ])('calls %s %s', (name, tone) => expect(toneOf(named(name))).toBe(tone))
})

describe('byTone', () => {
  it('keeps every colour once', () => {
    for (const family of FAMILIES) {
      const colors = COLOR_NAMES.filter((color) => color.family === family)
      const sorted = byTone(colors).flatMap((group) => group.colors)
      expect(sorted).toHaveLength(colors.length)
      expect(new Set(sorted)).toEqual(new Set(colors))
    }
  })
})

describe('smooth', () => {
  const step = (row: readonly { hex: Hex }[]) => {
    const parts = row.map(({ hex }) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)))
    return parts.slice(1).reduce((sum, part, i) => sum + Math.hypot(...part.map((value, k) => value - parts[i]![k]!)), 0) / (row.length - 1)
  }

  it('makes neighbours much more alike than sorting by lightness does', () => {
    for (const family of ['green', 'blue'] as const) {
      const colors = COLOR_NAMES.filter((color) => color.family === family && toneOf(color) === 'vivid')
      expect(step(smooth(colors))).toBeLessThan(step(colors) / 1.5)
    }
  })

  it('goes from light to dark, also for very short lists', () => {
    const grays = (['#808080', '#000000', '#FFFFFF', '#C0C0C0'] as const).map((hex) => ({ hex }))
    expect(smooth(grays).map((color) => color.hex)).toEqual(['#FFFFFF', '#C0C0C0', '#808080', '#000000'])
    expect(smooth(grays.slice(0, 1))).toHaveLength(1)
    expect(smooth([])).toEqual([])
  })
})
