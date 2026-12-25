import { fromLch, isNeutral, toLch, type Hex } from './color'
import { fromHsb, toHsb } from './hsb'

/**
 * The classic colour harmonies, as degrees to turn from the main colour on the colour wheel.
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

/**
 * Returns null for colours without a hue to turn: the neutral ones, and 18 that are almost black, such as `#010102`.
 * Those are so few steps from black that two colours of one harmony would be the same.
 */
export function relatedColors(hex: Hex): RelatedColors | null {
  if (isNeutral(hex)) return null
  // Only the hue turns, so the share of black and white in the colour stays, and a vivid colour gets vivid partners.
  const own = toHsb(hex)
  const related = {} as RelatedColors
  for (const [name, turns] of Object.entries(HARMONY_TURNS) as [Harmony, readonly number[]][]) {
    const colors = turns.map((degrees) => fromHsb({ ...own, hue: own.hue + degrees }))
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
 * The edge of the colour wheel, as colours at equal angles from red. Pale and equally light, so that only the user's
 * own colours are strong, and the same for every colour, so that it works like a map.
 */
export const HUE_WHEEL: readonly Hex[] = Array.from({ length: 24 }, (_, i) =>
  fromLch({ l: 0.82, c: 0.1, h: toLch(fromHsb({ hue: i * 15, saturation: 100, brightness: 100 })).h }))

/** 255 minus each RGB channel. Unlike the complementary colour, this also turns light into dark. */
export function inverse(hex: Hex): Hex {
  const value = 0xffffff - Number.parseInt(hex.slice(1), 16)
  return `#${value.toString(16).padStart(6, '0').toUpperCase()}`
}
