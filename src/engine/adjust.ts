import { fromLch, isNeutral, maxChroma, toLch, type Hex } from './color'

/** A colour as four slider positions. */
export interface Mix {
  /** OKLCH hue, 0 to 360 */
  hue: number
  /**
   * Share of the strongest chroma that sRGB can show at this lightness and hue, 0 to 100.
   * Pure blue reads a little above 100, because it sits on a corner that the search for the strongest stops short of.
   */
  saturation: number
  /** OKLab lightness, 0 to 100 */
  lightness: number
  /** Added on top of the rest: -100 is coolest, 0 leaves the colour alone, 100 is warmest */
  temperature: number
}

/** Warm light pulls colours toward this hue, an orange. Cool light pulls them the opposite way, toward blue. */
const WARM_HUE = 65
/** How far the ends of the temperature slider move a colour, in OKLab. */
const TEMPERATURE_REACH = 0.12

const radians = (degrees: number) => (degrees * Math.PI) / 180

/** The slider positions for a colour. Its warmth is already in the other three, so temperature is 0. */
export function readMix(hex: Hex): Mix {
  const { l, c, h } = toLch(hex)
  const neutral = isNeutral(hex)
  return {
    hue: neutral ? 0 : h,
    saturation: neutral ? 0 : (c / maxChroma(l, h)) * 100,
    lightness: l * 100,
    temperature: 0,
  }
}

/** The colour at these slider positions. */
export function mixColor({ hue, saturation, lightness, temperature }: Mix): Hex {
  const l = lightness / 100
  const c = maxChroma(l, hue) * (saturation / 100)
  if (temperature === 0) return fromLch({ l, c, h: hue })
  const shift = (temperature / 100) * TEMPERATURE_REACH
  const a = c * Math.cos(radians(hue)) + shift * Math.cos(radians(WARM_HUE))
  const b = c * Math.sin(radians(hue)) + shift * Math.sin(radians(WARM_HUE))
  return fromLch({ l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 })
}
