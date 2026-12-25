import { converter } from 'culori'
import type { Hex } from './color'
import type { NamedColor } from './names'

export const TONES = ['light', 'soft', 'medium', 'vivid', 'dark'] as const
export type Tone = (typeof TONES)[number]

const toOklab = converter('oklab')

type Place = readonly [number, number, number]
const place = (hex: Hex): Place => {
  const { l, a, b } = toOklab(hex)!
  return [l, a, b]
}
const distance = (x: Place, y: Place) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])

/** How far a colour is from grey, 0 to 1, compared with the strongest one of the same brightness. */
function saturation(hex: Hex): number {
  const parts = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16))
  const most = Math.max(...parts)
  return most && (most - Math.min(...parts)) / most
}

/** Neutral colours are never soft or vivid, so only their lightness counts. */
export function toneOf({ hex, family }: Pick<NamedColor, 'hex' | 'family'>): Tone {
  const [l] = place(hex)
  if (family === 'neutral') return l > 0.85 ? 'light' : l > 0.45 ? 'medium' : 'dark'
  if (l < 0.45) return 'dark'
  const strength = saturation(hex)
  if (l > 0.8 && strength < 0.45) return 'light'
  return strength < 0.7 ? 'soft' : 'vivid'
}

/**
 * Orders colours so that neighbours look alike, from the lightest to the darkest one.
 * Sorting by one number cannot do that, because colours differ in three ways. So each colour
 * goes to the place in the row where it stands out the least.
 */
export function smooth<T extends { hex: Hex }>(colors: readonly T[]): T[] {
  const items = colors.map((color) => ({ color, at: place(color.hex) })).sort((x, y) => y.at[0] - x.at[0])
  if (items.length < 3) return items.map((item) => item.color)
  const row = [items[0]!, items.at(-1)!]
  for (const item of items.slice(1, -1)) {
    let best = 1
    let least = Infinity
    for (let i = 1; i < row.length; i++) {
      const [before, after] = [row[i - 1]!.at, row[i]!.at]
      const extra = distance(before, item.at) + distance(item.at, after) - distance(before, after)
      if (extra < least) [best, least] = [i, extra]
    }
    row.splice(best, 0, item)
  }
  return row.map((item) => item.color)
}

/** Splits colours by tone, leaving out the tones that none of them has. */
export function byTone<T extends NamedColor>(colors: readonly T[]): { tone: Tone; colors: T[] }[] {
  return TONES
    .map((tone) => ({ tone, colors: smooth(colors.filter((color) => toneOf(color) === tone)) }))
    .filter((group) => group.colors.length > 0)
}
