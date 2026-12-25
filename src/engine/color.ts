import { converter, formatHex, type Oklch } from 'culori'

/** An opaque sRGB colour as uppercase `#RRGGBB`. Every engine function takes and returns this. */
export type Hex = `#${string}`

export interface Lch {
  /** OKLab lightness, 0 to 1 */
  l: number
  /** Chroma, 0 for greys */
  c: number
  /** Hue in degrees, 0 to 360; 0 for greys */
  h: number
}

const toOklch = converter('oklch')
const toRgb = converter('rgb')

/** Below this chroma a colour is treated as neutral, because its hue is only rounding noise. */
export const NEUTRAL_CHROMA = 0.005

/** Tolerance for floating-point error at the sRGB boundary, far below one 8-bit step. */
const GAMUT_EPSILON = 1e-4

export function toLch(hex: Hex): Lch {
  const { l, c, h } = toOklch(hex) as Oklch
  return { l, c, h: h ?? 0 }
}

export function isNeutral(hex: Hex): boolean {
  return toLch(hex).c < NEUTRAL_CHROMA
}

function inSrgb(l: number, c: number, h: number): boolean {
  const { r, g, b } = toRgb({ mode: 'oklch', l, c, h })
  return [r, g, b].every((v) => v >= -GAMUT_EPSILON && v <= 1 + GAMUT_EPSILON)
}

/** The strongest chroma up to `limit` that sRGB can show. No sRGB colour goes above 0.33. */
export function maxChroma(l: number, h: number, limit = 0.4): number {
  if (inSrgb(l, limit, h)) return limit
  let low = 0
  let high = limit
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2
    if (inSrgb(l, mid, h)) low = mid
    else high = mid
  }
  return low
}

/** Converts to HEX. A colour outside sRGB loses chroma, never lightness or hue. */
export function fromLch({ l, c, h }: Lch): Hex {
  return formatHex({ mode: 'oklch', l, c: maxChroma(l, h, c), h }).toUpperCase() as Hex
}
