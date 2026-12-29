import { formatHex, interpolate } from 'culori'
import { fromLch, toLch, type Hex } from './color'
import { fromHsb, toHsb } from './hsb'
import { shades, tints } from './ramps'
import { relatedColors } from './related'

export const GRADIENT_KINDS = ['linear', 'radial', 'conic'] as const
export type GradientKind = (typeof GRADIENT_KINDS)[number]

export const MIN_GRADIENT_COLORS = 2
export const MAX_GRADIENT_COLORS = 5

/** The colours are always spread evenly, so no positions are needed. */
export interface Gradient {
  colors: readonly Hex[]
  kind: GradientKind
  /** In degrees as in CSS, 0 to 360: 0 points up, and 90 to the right. Radial gradients keep it, but do not use it. */
  angle: number
  /** Mixes in OKLab. Otherwise in sRGB, where the middle between two strong colours is often grey. */
  smooth: boolean
}

/** The CSS value. `smooth` can be left out for browsers that only mix in sRGB. */
export function gradientImage({ colors, kind, angle, smooth }: Gradient): string {
  const space = smooth ? ' in oklab' : ''
  if (kind === 'radial') return `radial-gradient(circle${space}, ${colors.join(', ')})`
  // Ends on the first colour, or there would be a hard line where the turn is complete.
  if (kind === 'conic') return `conic-gradient(from ${angle}deg${space}, ${[...colors, colors[0]].join(', ')})`
  return `linear-gradient(${angle}deg${space}, ${colors.join(', ')})`
}

/** Ready to paste. Browsers skip a line that they cannot read, so older ones use the first. */
export function gradientCss(gradient: Gradient): string {
  const images = gradient.smooth ? [{ ...gradient, smooth: false }, gradient] : [gradient]
  return images.map((each) => `background: ${gradientImage(each)};`).join('\n')
}

/** About the colour in the middle of the top edge, for what can only have a single colour. Exact for a square. */
export function gradientTop({ colors, kind, angle, smooth }: Gradient): Hex {
  const turn = (angle * Math.PI) / 180
  const across = Math.cos(turn) / (Math.abs(Math.sin(turn)) + Math.abs(Math.cos(turn)))
  const at = kind === 'radial' ? Math.SQRT1_2 : kind === 'conic' ? (1 - angle / 360) % 1 : (1 + across) / 2
  const stops = kind === 'conic' ? [...colors, colors[0]!] : [...colors]
  return formatHex(interpolate(stops, smooth ? 'oklab' : 'rgb')(at)).toUpperCase() as Hex
}

const turned = (hex: Hex, degrees: number): Hex => {
  const own = toHsb(hex)
  return fromHsb({ ...own, hue: own.hue + degrees })
}

/** A colour that goes well after the last one, and that clearly differs from it. Never one that is there already. */
export function nextColor(colors: readonly Hex[]): Hex {
  const last = colors.at(-1)!
  const { l, c, h } = toLch(last)
  const choices = relatedColors(last)
    ? [60, 90, 30, 120, 150, 180].map((degrees) => turned(last, degrees))
    : (l > 0.6 ? [-0.35, -0.2, -0.5, -0.1, -0.6] : [0.35, 0.2, 0.5, 0.1, 0.3]).map((step) => fromLch({ l: l + step, c, h }))
  return choices.find((hex) => !colors.includes(hex)) ?? choices[0]!
}

export const startGradient = (hex: Hex): Gradient => ({ colors: [hex, nextColor([hex])], kind: 'linear', angle: 90, smooth: true })

export interface ReadyMade {
  name: string
  colors: Hex[]
}

const lch = (l: number, c: number, h: number) => fromLch({ l, c, h })
const SUNSET = [lch(0.68, 0.2, 10), lch(0.83, 0.15, 75)]
const OCEAN = [lch(0.8, 0.12, 200), lch(0.5, 0.18, 260)]
const BERRY = [lch(0.7, 0.2, 350), lch(0.5, 0.22, 295)]
const MEADOW = [lch(0.88, 0.17, 125), lch(0.65, 0.13, 170)]

/** All start with the colour itself, so that using one does not change the others. */
export function readyMade(hex: Hex): ReadyMade[] {
  const { l } = toLch(hex)
  const related = relatedColors(hex)
  const made: ReadyMade[] = related
    ? [
        { name: 'Soft', colors: [hex, turned(hex, 30)] },
        { name: 'Bold', colors: related.complementary },
        { name: 'Trio', colors: related.triadic },
      ]
    // Without a hue there is nothing to turn.
    : [
        { name: 'Ocean', colors: [hex, ...OCEAN] },
        { name: 'Berry', colors: [hex, ...BERRY] },
        { name: 'Meadow', colors: [hex, ...MEADOW] },
      ]
  // Near white or black, one of these two would look like a single colour.
  if (l < 0.95) made.push({ name: 'Light', colors: [hex, tints(hex)[6]!] })
  if (l > 0.15) made.push({ name: 'Deep', colors: [hex, shades(hex)[6]!] })
  return [...made, { name: 'Sunset', colors: [hex, ...SUNSET] }]
}
