import { converter, formatHex } from 'culori'
import type { Hex } from './color'

/**
 * A colour by its place on the classic colour wheel, the one in the Colors panel of macOS. Hue goes around,
 * saturation goes from the middle to the edge, and brightness dims the whole wheel.
 */
export interface Hsb {
  /** 0 to 360, with red at 0, yellow at 60, green at 120 and blue at 240; 0 for greys */
  hue: number
  /** 0 to 100 */
  saturation: number
  /** 0 to 100 */
  brightness: number
}

const toHsv = converter('hsv')

export function toHsb(hex: Hex): Hsb {
  const { h = 0, s, v } = toHsv(hex)!
  return { hue: h, saturation: s * 100, brightness: v * 100 }
}

/** The hue can also be below 0 or above 360. */
export function fromHsb({ hue, saturation, brightness }: Hsb): Hex {
  // The last step is for a hue a hair below 0. That rounds to 360, which culori would turn into grey.
  const h = ((hue % 360) + 360) % 360
  return formatHex({ mode: 'hsv', h, s: saturation / 100, v: brightness / 100 }).toUpperCase() as Hex
}

const channels = (hex: Hex) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16))

/**
 * Like `toHsb`, but stays at the hue and saturation of `last` where the colour can have those too. HEX rounds, so
 * they cannot be read back exactly from a dark colour, and not at all from black. A marker would jump about.
 */
export function toHsbNear(hex: Hex, last: Hsb): Hsb {
  const own = toHsb(hex)
  const kept = { ...last, brightness: own.brightness }
  const code = channels(fromHsb(kept))
  return channels(hex).every((value, i) => Math.abs(value - code[i]!) <= 1) ? kept : own
}
