import { converter } from 'culori'
import { toCmyk } from './cmyk'
import { toLch, type Hex } from './color'

export interface ColorCodes {
  hex: string
  rgb: string
  hsl: string
  cmyk: string
  oklch: string
}

const toRgb = converter('rgb')
const toHsl = converter('hsl')

const round = (value: number, digits: number) => Number(value.toFixed(digits))

/** The codes for one colour, with enough decimals to convert back to the same HEX. */
export function formatCodes(hex: Hex): ColorCodes {
  const rgb = toRgb(hex)!
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((v) => Math.round(v * 255))
  const hsl = toHsl(hex)!
  const ink = toCmyk(hex)
  const { l, c, h } = toLch(hex)
  const grey = r === g && g === b
  const chroma = grey ? 0 : round(c, 5)
  const hue = grey ? 0 : round(h, 3) % 360
  return {
    hex,
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${round(hsl.h ?? 0, 1) % 360}, ${round(hsl.s * 100, 1)}%, ${round(hsl.l * 100, 1)}%)`,
    cmyk: `cmyk(${[ink.c, ink.m, ink.y, ink.k].map((amount) => `${round(amount, 1)}%`).join(', ')})`,
    oklch: `oklch(${round(l, 5)} ${chroma} ${hue})`,
  }
}
