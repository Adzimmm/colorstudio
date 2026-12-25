import { wcagLuminance } from 'culori'
import { fromLch, toLch, type Hex, type Lch } from './color'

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

/** Two colours that are used together. */
export interface Pair {
  text: Hex
  background: Hex
}

export type Side = keyof Pair

/** The colour with its lightness changed just enough. */
export interface Fix {
  hex: Hex
  ratio: number
  /** OKLab lightness, 0 to 1 */
  l: number
}

/** The nearest passing colours on both sides of another colour, or null where even black or white cannot pass. */
export interface Limits {
  darker: Fix | null
  lighter: Fix | null
}

/** Small enough to move about one 8-bit step at a time. */
const NUDGE = 0.0005

function search({ c, h }: Lch, other: Hex, target: number, end: 0 | 1): Fix | null {
  const otherLuminance = wcagLuminance(other)

  // Test the final 8-bit colour on the correct side of `other`, because close to it rounding can end up on the wrong one.
  const attempt = (l: number): Fix | null => {
    const hex = fromLch({ l, c, h })
    const ratio = contrastRatio(hex, other)
    const luminance = wcagLuminance(hex)
    const correctSide = end === 0 ? luminance < otherLuminance : luminance > otherLuminance
    return correctSide && ratio >= target ? { hex, ratio, l } : null
  }

  let best = attempt(end)
  if (!best) return null

  // Two colours of the same lightness never pass, whatever their hues are.
  let failing = toLch(other).l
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

/**
 * How much darker or lighter than `other` a colour has to be to reach `target`, keeping its hue.
 * Its own lightness does not matter: every lightness outside the two limits passes, and every one between them fails.
 */
export function contrastLimits(color: Lch, other: Hex, target: number): Limits {
  return { darker: search(color, other, target, 0), lighter: search(color, other, target, 1) }
}

/** The limit that changes a colour the least. */
export function nearestLimit({ l }: Lch, { darker, lighter }: Limits): Fix | null {
  if (!darker || !lighter) return darker ?? lighter
  return l - darker.l <= lighter.l - l ? darker : lighter
}

/**
 * Makes a pair reach `target` with the smallest change of lightness. It changes `side` where that is enough,
 * else the other colour, else both. Black on white reaches 21:1, so there is always an answer.
 */
export function adjustContrast(pair: Record<Side, Lch>, side: Side, target: number): Record<Side, Lch> {
  const other: Side = side === 'text' ? 'background' : 'text'
  for (const [changed, kept] of [[side, other], [other, side]] as const) {
    const fix = nearestLimit(pair[changed], contrastLimits(pair[changed], fromLch(pair[kept]), target))
    if (fix) return { ...pair, [changed]: { ...pair[changed], l: fix.l } }
  }

  const [textEnd, backgroundEnd] = pair.text.l <= pair.background.l ? [0, 1] : [1, 0]
  const toward = (color: Lch, end: number, share: number): Lch => ({ ...color, l: color.l + (end - color.l) * share })
  let failing = 0
  let passing = 1
  while (passing - failing > NUDGE) {
    const mid = (passing + failing) / 2
    const ratio = contrastRatio(fromLch(toward(pair.text, textEnd, mid)), fromLch(toward(pair.background, backgroundEnd, mid)))
    if (ratio >= target) passing = mid
    else failing = mid
  }
  return { text: toward(pair.text, textEnd, passing), background: toward(pair.background, backgroundEnd, passing) }
}
