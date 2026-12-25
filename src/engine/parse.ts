import { formatHex } from 'culori'
import { fromCmyk } from './cmyk'
import type { Hex } from './color'

const NUMBER = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)`
const SEPARATOR = String.raw`(?:\s*,\s*|\s+)`
const RGB = new RegExp(
  String.raw`^rgb\(\s*(${NUMBER})${SEPARATOR}(${NUMBER})${SEPARATOR}(${NUMBER})\s*\)$`,
)
const HSL = new RegExp(
  String.raw`^hsl\(\s*(${NUMBER})(?:deg)?${SEPARATOR}(${NUMBER})%${SEPARATOR}(${NUMBER})%\s*\)$`,
)
const INK = `(${NUMBER}%?)`
const CMYK = new RegExp(String.raw`^(device-)?cmyk\(\s*${[INK, INK, INK, INK].join(SEPARATOR)}\s*\)$`)

/**
 * Reads HEX (3 or 6 digits, `#` optional), `rgb()`, `hsl()` or `cmyk()`, which CSS spells `device-cmyk()`.
 * Returns null for anything else, including transparency and out-of-range channels.
 */
export function parseColor(input: string): Hex | null {
  const text = input.trim().toLowerCase()

  const digits = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(text)?.[1]
  if (digits) {
    const full = digits.length === 3 ? digits.replace(/./g, '$&$&') : digits
    return `#${full.toUpperCase()}`
  }

  const rgb = RGB.exec(text)
  if (rgb) {
    const [r, g, b] = rgb.slice(1).map(Number) as [number, number, number]
    if ([r, g, b].some((v) => v < 0 || v > 255)) return null
    return formatHex({ mode: 'rgb', r: r / 255, g: g / 255, b: b / 255 }).toUpperCase() as Hex
  }

  const hsl = HSL.exec(text)
  if (hsl) {
    const [h, s, l] = hsl.slice(1).map(Number) as [number, number, number]
    if ([s, l].some((v) => v < 0 || v > 100)) return null
    const hue = ((h % 360) + 360) % 360
    return formatHex({ mode: 'hsl', h: hue, s: s / 100, l: l / 100 }).toUpperCase() as Hex
  }

  const cmyk = CMYK.exec(text)
  if (cmyk) {
    // In CSS, numbers without a percent sign go from 0 to 1.
    const full = cmyk[1] ? 100 : 1
    const [c, m, y, k] = cmyk.slice(2).map((ink) => Number.parseFloat(ink) * (ink.endsWith('%') ? 1 : full)) as [number, number, number, number]
    if ([c, m, y, k].some((v) => v < 0 || v > 100)) return null
    return fromCmyk({ c, m, y, k })
  }

  return null
}
