import { converter } from 'culori'
import { fromLch, isNeutral, toLch, type Hex } from './color'

/**
 * The classic colour harmonies, as degrees to turn from the main colour on the hue wheel.
 * 0 is the main colour itself, so each harmony is a complete palette.
 */
export const HARMONY_TURNS = {
  complementary: [0, 180],
  split: [0, 150, 210],
  // In the order of the wheel, so the main colour sits between its neighbours.
  analogous: [-30, 0, 30],
  triadic: [0, 120, 240],
  square: [0, 90, 180, 270],
  tetradic: [0, 60, 180, 240],
} as const satisfies Record<string, readonly number[]>

export type Harmony = keyof typeof HARMONY_TURNS

export type RelatedColors = Record<Harmony, Hex[]>

type Channels = readonly [red: number, green: number, blue: number]

const toOklch = converter('oklch')
const hueOf = ([r, g, b]: Channels) => toOklch({ mode: 'rgb', r: r / 255, g: g / 255, b: b / 255 }).h ?? 0

/**
 * Turns the hue in OKLCH, where equal angles look equally different. The strongest and the weakest of red, green
 * and blue stay as they are, which keeps the share of black and white in the colour. Keeping the lightness instead
 * would make the opposite of yellow nearly white, and the opposite of blue a dull brown.
 */
function turner(hex: Hex): (degrees: number) => Hex {
  const code = Number.parseInt(hex.slice(1), 16)
  const own: Channels = [code >> 16, (code >> 8) & 255, code & 255]
  const strong = Math.max(...own)
  const span = strong - Math.min(...own)

  // The colours that share these two channels form a circle, which starts at red. Each step changes one channel by 1.
  const at = (step: number): Channels => {
    const channel = (offset: number) => {
      const side = (offset + step / span) % 6
      return Math.round(strong - span * Math.max(0, Math.min(side, 4 - side, 1)))
    }
    return [channel(5), channel(3), channel(1)]
  }
  const red = hueOf(at(0))
  /** Degrees past red. They rise with every step. */
  const past = (hue: number) => (hue - red + 720) % 360
  const main = hueOf(own)

  return (degrees) => {
    const target = past(main + degrees)
    let low = 0
    let high = 6 * span
    while (high - low > 1) {
      const middle = (low + high) >> 1
      if (past(hueOf(at(middle))) <= target) low = middle
      else high = middle
    }
    const miss = (step: number) => Math.abs(((past(hueOf(at(step))) - target + 540) % 360) - 180)
    const [r, g, b] = at(miss(low) <= miss(high) ? low : high)
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0').toUpperCase()}`
  }
}

/**
 * Returns null for colours without a hue to turn: the neutral ones, and 11 that are almost black, such as `#010102`.
 * Those are so few steps from black that two colours of one harmony would be the same.
 */
export function relatedColors(hex: Hex): RelatedColors | null {
  if (isNeutral(hex)) return null
  const turn = turner(hex)
  // Harmonies share some of their colours.
  const turned = new Map<number, Hex>([[0, hex]])
  const colorAt = (degrees: number) => {
    const color = turned.get(degrees) ?? turn(degrees)
    turned.set(degrees, color)
    return color
  }

  const related = {} as RelatedColors
  for (const [name, turns] of Object.entries(HARMONY_TURNS) as [Harmony, readonly number[]][]) {
    const colors = turns.map(colorAt)
    if (new Set(colors).size < colors.length) return null
    related[name] = colors
  }
  return related
}

/** Colours in a monochromatic set, including the main colour. */
const MONO_STEPS = 5
/** The lightness of its two ends, where most hues can still be seen. */
const MONO_LIGHT = 0.93
const MONO_DARK = 0.27

/**
 * One hue from light to dark. The main colour keeps its place among the five, and the others are spread evenly
 * on both sides of it. A main colour that is light or dark already is the end itself, because a further step
 * past it would look nearly the same.
 */
export function monochromatic(hex: Hex): Hex[] {
  const { l, c, h } = toLch(hex)
  const light = l > 0.8 ? l : MONO_LIGHT
  const dark = l < 0.4 ? l : MONO_DARK
  const last = MONO_STEPS - 1
  const main = Math.round((last * (light - l)) / (light - dark))
  return Array.from({ length: MONO_STEPS }, (_, i) => {
    if (i === main) return hex
    const lightness = i < main ? light + ((l - light) * i) / main : dark + ((l - dark) * (last - i)) / (last - main)
    return fromLch({ l: lightness, c, h })
  })
}

/**
 * The hue wheel, as colours at equal angles from 0°. Pale, so that only the user's own colours are strong,
 * and the same for every colour, so that it works like a map.
 */
export const HUE_WHEEL: readonly Hex[] = Array.from({ length: 24 }, (_, i) => fromLch({ l: 0.82, c: 0.1, h: i * 15 }))

/** 255 minus each RGB channel. This is not the complementary colour. */
export function inverse(hex: Hex): Hex {
  const value = 0xffffff - Number.parseInt(hex.slice(1), 16)
  return `#${value.toString(16).padStart(6, '0').toUpperCase()}`
}
