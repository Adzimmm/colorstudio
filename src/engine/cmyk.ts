import { converter, formatHex } from 'culori'
import type { Hex } from './color'

/** Amounts of the four printing inks, each 0 to 100. */
export interface Cmyk {
  /** Cyan */
  c: number
  /** Magenta */
  m: number
  /** Yellow */
  y: number
  /** Black */
  k: number
}

const toRgb = converter('rgb')

/**
 * The inks for a colour, by the usual formula without a colour profile. Black is what the strongest channel lacks,
 * and the others are what each channel lacks next to that one.
 * Only an estimate, because real print colours depend on the printer, the ink and the paper.
 */
export function toCmyk(hex: Hex): Cmyk {
  const { r, g, b } = toRgb(hex)!
  const strongest = Math.max(r, g, b)
  // On full black no other ink shows, so it needs none.
  const ink = (channel: number) => (strongest === 0 ? 0 : (1 - channel / strongest) * 100)
  return { c: ink(r), m: ink(g), y: ink(b), k: (1 - strongest) * 100 }
}

/** The colour that these inks give, by the same formula. */
export function fromCmyk({ c, m, y, k }: Cmyk): Hex {
  const channel = (ink: number) => (1 - ink / 100) * (1 - k / 100)
  return formatHex({ mode: 'rgb', r: channel(c), g: channel(m), b: channel(y) }).toUpperCase() as Hex
}
