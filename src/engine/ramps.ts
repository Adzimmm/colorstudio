import { fromLch, toLch, type Hex, type Lch } from './color'

/** Steps in each ramp, including the main colour at index 0. */
export const RAMP_STEPS = 8

/** Tints and tones stop short of pure white or grey. */
const MIX_LIMIT = 7 / 8
/** Shades stop here so the last step still shows its hue. */
const SHADE_FLOOR = 0.25
/** For main colours that are already dark, shades stop at this share of their lightness. */
const DARK_SHADE_RATIO = 0.4

function ramp(hex: Hex, at: (base: Lch, position: number) => Lch): Hex[] {
  const base = toLch(hex)
  return Array.from({ length: RAMP_STEPS }, (_, i) =>
    i === 0 ? hex : fromLch(at(base, i / (RAMP_STEPS - 1))),
  )
}

// White, black and grey have no chroma, so mixing with them in OKLab scales
// chroma and leaves hue unchanged. That lets each ramp work in OKLCH directly.

/** Mixes toward white. */
export function tints(hex: Hex): Hex[] {
  return ramp(hex, ({ l, c, h }, position) => {
    const amount = position * MIX_LIMIT
    return { l: l + (1 - l) * amount, c: c * (1 - amount), h }
  })
}

/** Mixes toward black. */
export function shades(hex: Hex): Hex[] {
  return ramp(hex, ({ l, c, h }, position) => {
    const floor = Math.min(SHADE_FLOOR, l * DARK_SHADE_RATIO)
    const scale = l === 0 ? 0 : 1 - (1 - floor / l) * position
    return { l: l * scale, c: c * scale, h }
  })
}

/** Mixes toward a grey of equal lightness. */
export function tones(hex: Hex): Hex[] {
  return ramp(hex, ({ l, c, h }, position) => ({ l, c: c * (1 - position * MIX_LIMIT), h }))
}
