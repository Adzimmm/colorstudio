import { fromLch, toLch, type Hex } from './color'
import { fromHsb, toHsb, type Hsb } from './hsb'

/** A colour as four slider positions: its place on the colour wheel, and a temperature. */
export interface Mix extends Hsb {
  /** Added on top of the rest: -100 is coolest, 0 leaves the colour alone, 100 is warmest */
  temperature: number
}

/** Warm light pulls colours toward this hue, an orange. Cool light pulls them the opposite way, toward blue. */
const WARM_HUE = 65
/** How far the ends of the temperature slider move a colour, in OKLab. */
const TEMPERATURE_REACH = 0.12

const radians = (degrees: number) => (degrees * Math.PI) / 180

/** The slider positions for a colour. Its warmth is already in the other three, so temperature is 0. */
export const readMix = (hex: Hex): Mix => ({ ...toHsb(hex), temperature: 0 })

/** The colour at these slider positions. */
export function mixColor({ temperature, ...place }: Mix): Hex {
  const hex = fromHsb(place)
  if (temperature === 0) return hex
  const { l, c, h } = toLch(hex)
  const shift = (temperature / 100) * TEMPERATURE_REACH
  const a = c * Math.cos(radians(h)) + shift * Math.cos(radians(WARM_HUE))
  const b = c * Math.sin(radians(h)) + shift * Math.sin(radians(WARM_HUE))
  return fromLch({ l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 })
}
