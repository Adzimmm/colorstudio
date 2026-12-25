import { wcagLuminance } from 'culori'
import { fromLch, toLch, type Hex } from './color'

/** WCAG 2 minimum ratios. */
export const CONTRAST_TARGETS = { large: 3, aa: 4.5, aaa: 7 } as const

export interface ContrastResult {
  /** Unrounded ratio. Pass or fail always comes from this. */
  ratio: number
  /** Ratio for display, cut to 2 decimals so a failing pair never looks like a pass. */
  label: string
  large: boolean
  aa: boolean
  aaa: boolean
}

export function contrastRatio(a: Hex, b: Hex): number {
  const [low, high] = [wcagLuminance(a), wcagLuminance(b)].sort((x, y) => x - y) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

/** Black or white, whichever is easier to read on `hex`. One of them always reaches 4.58:1. */
export function labelOn(hex: Hex): Hex {
  return contrastRatio('#000000', hex) >= contrastRatio('#FFFFFF', hex) ? '#000000' : '#FFFFFF'
}

/** Cuts to 2 decimals. The tiny offset only absorbs floating-point error, such as 20.999999999999996. */
export function formatRatio(ratio: number): string {
  return (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2)
}

export function checkContrast(text: Hex, background: Hex): ContrastResult {
  const ratio = contrastRatio(text, background)
  return {
    ratio,
    label: formatRatio(ratio),
    large: ratio >= CONTRAST_TARGETS.large,
    aa: ratio >= CONTRAST_TARGETS.aa,
    aaa: ratio >= CONTRAST_TARGETS.aaa,
  }
}

export interface Fix {
  hex: Hex
  ratio: number
}

export interface FixResult {
  alreadyPasses: boolean
  /** Nearest passing colour in each direction, or null when that direction cannot pass. */
  darker: Fix | null
  lighter: Fix | null
}

/** Small enough to move about one 8-bit step at a time. */
const NUDGE = 0.0005

function search(color: Hex, other: Hex, target: number, end: 0 | 1): Fix | null {
  const { l, c, h } = toLch(color)
  const otherLuminance = wcagLuminance(other)

  // Test the final 8-bit colour on the correct side of `other`, so that crossing
  // over `other` on the way cannot confuse the search.
  const attempt = (lightness: number): Fix | null => {
    const hex = fromLch({ l: lightness, c, h })
    const ratio = contrastRatio(hex, other)
    const luminance = wcagLuminance(hex)
    const correctSide = end === 0 ? luminance < otherLuminance : luminance > otherLuminance
    return correctSide && ratio >= target ? { hex, ratio } : null
  }

  let best = attempt(end)
  if (!best) return null

  let failing = l
  let passing: number = end
  while (Math.abs(passing - failing) > NUDGE) {
    const mid = (passing + failing) / 2
    const result = attempt(mid)
    if (result) {
      best = result
      passing = mid
    } else {
      failing = mid
    }
  }
  return best
}

/** Finds the nearest versions of `color` that reach `target` against `other`, keeping its hue. */
export function fixContrast(color: Hex, other: Hex, target: number): FixResult {
  if (contrastRatio(color, other) >= target) {
    return { alreadyPasses: true, darker: null, lighter: null }
  }
  return {
    alreadyPasses: false,
    darker: search(color, other, target, 0),
    lighter: search(color, other, target, 1),
  }
}
