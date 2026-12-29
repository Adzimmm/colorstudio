import { formatHex, interpolate } from 'culori'
import { fromLch, toLch, type Hex } from './color'
import { fromHsb, toHsb } from './hsb'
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
  colors: readonly Hex[]
}

/** Chosen by eye, and the same for every colour. Neighbours stay close in hue, so nothing in between turns muddy. */
export const FAVORITES: readonly ReadyMade[] = [
  { name: 'Sunset', colors: ['#FFB45C', '#FF6B6B', '#C44BC1'] },
  { name: 'Peach', colors: ['#FFE0B8', '#FFB199', '#FF8FB1'] },
  { name: 'Candy', colors: ['#FF9ECF', '#C79BFF', '#8FB8FF'] },
  { name: 'Twilight', colors: ['#2B1B6B', '#7A3FC9', '#F07FC0'] },
  { name: 'Ocean', colors: ['#0B3C8C', '#1789D8', '#5FE0E6'] },
  { name: 'Lagoon', colors: ['#0FB5BA', '#5FE3A8', '#E3F97F'] },
  { name: 'Northern', colors: ['#5B5FEF', '#2FB6E8', '#4BE8B0'] },
  { name: 'Ember', colors: ['#7A0F3D', '#E8383F', '#FFAE3D'] },
  { name: 'Lilac', colors: ['#EADFFF', '#C3B5FF', '#9AA8FF'] },
  // Metal shines because light and dark bands take turns.
  { name: 'Gold', colors: ['#B07A1E', '#F9E29C', '#D9A53A', '#FFF4C9', '#B8842A'] },
  { name: 'Rose gold', colors: ['#B76E79', '#F7D3CC', '#D99A93', '#FFE9E3', '#BD7A7C'] },
  { name: 'Silver', colors: ['#8E959E', '#EEF1F5', '#B4BBC4', '#FFFFFF', '#959CA6'] },
]

/** For colours without a hue of their own: a clear sky blue. */
const NEUTRAL_HUE = 245
/** Gradients turn dark toward this violet, because dark yellow and orange look like mud. */
const NIGHT_HUE = 290

/** How light each hue is at its clearest, as `[hue, lightness]`. Yellow has to be light, or it turns olive. */
const CLEAREST = [[0, 0.68], [30, 0.67], [55, 0.77], [90, 0.88], [130, 0.88], [160, 0.85], [195, 0.84], [230, 0.74], [265, 0.63], [300, 0.67], [340, 0.7], [360, 0.68]] as const

const around = (hue: number) => ((hue % 360) + 360) % 360

/** The clear form of a hue. HEX has less room for some hues, so the chroma can come out lower. */
function clear(hue: number, chroma: number): Hex {
  const h = around(hue)
  const next = CLEAREST.findIndex(([end]) => end > h)
  const [[from, low], [to, high]] = [CLEAREST[next - 1]!, CLEAREST[next]!]
  return fromLch({ l: low + ((high - low) * (h - from)) / (to - from), c: chroma, h })
}

/**
 * All start with the colour itself, so that using one does not change the others. The hue moves a little at a time.
 * Jumping to the opposite of the wheel would pass through grey.
 */
export function readyMade(hex: Hex): ReadyMade[] {
  const { l, c, h: own } = toLch(hex)
  const h = relatedColors(hex) ? own : NEUTRAL_HUE
  /** The first step is between the strength of the colour and a strong one, so that it does not stand out as a stripe. */
  const near = Math.max(0.15, (c + 0.2) / 2)
  const at = (lightness: number, chroma: number, hue: number) => fromLch({ l: lightness, c: chroma, h: around(hue) })
  /** The short way round to the night, and no further than it. */
  const toNight = around(NIGHT_HUE - h + 180) - 180
  const dusk = (most: number) => h + Math.max(-most, Math.min(most, toNight))
  return [
    { name: 'Glow', colors: [hex, clear(h + 30, near), clear(h + 65, 0.2)] },
    { name: 'Fresh', colors: [hex, clear(h - 30, near), clear(h - 65, 0.2)] },
    { name: 'Vivid', colors: [hex, clear(h + 40, near), clear(h + 85, 0.22), clear(h + 130, 0.22)] },
    { name: 'Pastel', colors: [hex, at(0.88, 0.08, h - 25), at(0.93, 0.05, h - 60)] },
    { name: 'Mist', colors: l > 0.93 ? [hex, at(0.8, 0.1, h)] : [hex, at(0.97, 0.025, h)] },
    { name: 'Night', colors: l < 0.35 ? [hex, at(0.42, 0.16, dusk(40)), at(0.65, 0.18, dusk(40) + 30)] : [hex, at(0.48, 0.16, dusk(50)), at(0.25, 0.09, dusk(100))] },
  ]
}

/**
 * Two to four colours by chance, but never any colours: neighbours stay close in hue, and each hue is at its clearest.
 * Half of them are clear all over, and the others are pale or start in the dark. `random` gives numbers from 0 to 1.
 */
export function randomColors(random: () => number = Math.random): Hex[] {
  const between = (low: number, high: number) => low + (high - low) * random()
  const count = 2 + Math.floor(random() * 3)
  const mood = random()
  const turn = between(28, 50) * (random() < 0.5 ? -1 : 1)
  const deep = mood >= 0.75
  // Only blue, violet and plum look good when they are dark.
  const start = deep ? between(255, 355) : between(0, 360)
  return Array.from({ length: count }, (_, i) => {
    const hue = start + turn * i
    if (deep && i === 0) return fromLch({ l: 0.32, c: 0.16, h: around(hue) })
    if (mood >= 0.5 && !deep) return fromLch({ l: i % 2 === 0 ? 0.93 : 0.88, c: 0.09, h: around(hue) })
    return clear(hue, 0.2)
  })
}
