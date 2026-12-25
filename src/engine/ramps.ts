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

/**
 * The steps that Tailwind users expect. Lightness and strength follow the average of Tailwind's own
 * colours, so a scale made here sits well next to them.
 */
const SCALE = [
  { step: 50, l: 0.977, strength: 0.08 },
  { step: 100, l: 0.95, strength: 0.2 },
  { step: 200, l: 0.905, strength: 0.38 },
  { step: 300, l: 0.84, strength: 0.63 },
  { step: 400, l: 0.754, strength: 0.86 },
  { step: 500, l: 0.683, strength: 0.95 },
  { step: 600, l: 0.598, strength: 0.93 },
  { step: 700, l: 0.515, strength: 0.81 },
  { step: 800, l: 0.446, strength: 0.67 },
  { step: 900, l: 0.395, strength: 0.54 },
  { step: 950, l: 0.278, strength: 0.38 },
] as const

export interface ScaleStep {
  step: number
  hex: Hex
}

/**
 * A scale from 50 to 950. The main colour stays exact, at the step nearest to its lightness,
 * and the other steps are stretched to stay even around it. None is stronger than the main colour.
 */
export function scale(hex: Hex): ScaleStep[] {
  const { l, c, h } = toLch(hex)
  const distance = (i: number) => Math.abs(SCALE[i]!.l - l)
  const main = SCALE.reduce((best, _, i) => (distance(i) < distance(best) ? i : best), 0)
  const anchor = SCALE[main]!

  return SCALE.map(({ step, l: usual, strength }, i) => {
    if (i === main) return { step, hex }
    const end = SCALE[i < main ? 0 : SCALE.length - 1]!.l
    return {
      step,
      hex: fromLch({
        l: end + ((usual - end) / (anchor.l - end)) * (l - end),
        c: c * Math.min(1, strength / anchor.strength),
        h,
      }),
    }
  })
}
