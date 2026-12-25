import { fromLch, isNeutral, toLch, type Hex } from './color'

export interface RelatedColors {
  complementary: Hex
  analogous: [Hex, Hex]
  triadic: [Hex, Hex]
}

/** Hue rotations in OKLCH. Returns null for neutral colours, which have no hue to rotate. */
export function relatedColors(hex: Hex): RelatedColors | null {
  if (isNeutral(hex)) return null
  const { l, c, h } = toLch(hex)
  const rotate = (degrees: number) => fromLch({ l, c, h: (h + degrees + 360) % 360 })
  return {
    complementary: rotate(180),
    analogous: [rotate(-30), rotate(30)],
    triadic: [rotate(120), rotate(240)],
  }
}

/** 255 minus each RGB channel. This is not the complementary colour. */
export function inverse(hex: Hex): Hex {
  const value = 0xffffff - Number.parseInt(hex.slice(1), 16)
  return `#${value.toString(16).padStart(6, '0').toUpperCase()}`
}
