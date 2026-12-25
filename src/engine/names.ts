import { colorsNamed, converter } from 'culori'
import type { Hex } from './color'
import { CSS_NAMES, MORE_NAMES, SURVEY_NAMES } from './names-data'
import { parseColor } from './parse'

export const FAMILIES = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'brown', 'neutral'] as const
export type Family = (typeof FAMILIES)[number]

export interface NamedColor {
  name: string
  hex: Hex
  family: Family
  /** The word to use in CSS, for the names that CSS defines. */
  css?: string
}

interface Entry extends NamedColor {
  /** OKLab, for measuring distance. */
  lab: readonly [number, number, number]
  /** Plain lowercase letters, with "gray" spelling, for searching. */
  words: string
}

const toOklab = converter('oklab')
const lab = (hex: Hex) => {
  const { l, a, b } = toOklab(hex)!
  return [l, a, b] as const
}

/** Accents and apostrophes do not matter: "cafe" finds "Café noir", and "fools gold" finds "Fool's gold". */
const simplify = (text: string) => text.normalize('NFD').replace(/[\p{M}'’]/gu, '').toLowerCase()
  .replace(/grey/g, 'gray').replace(/[^a-z]+/g, ' ').trim()

/** Sorts a colour by eye. The limits were tuned on the names that say their own colour, such as "Dusty blue". */
function familyOf([l, a, b]: Entry['lab']): Family {
  const c = Math.hypot(a, b)
  const h = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
  // Off-whites keep their hue unless it is weak, and warm ones look neutral for longer.
  const warm = h >= 40 && h < 115
  const neutral = l > 0.9 ? (warm ? 0.038 : 0.022) : l > 0.8 ? 0.03 : l < 0.25 ? 0.05 : 0.045
  if (c < neutral) return 'neutral'

  if (h >= 330 || h < 2) return l > 0.55 ? 'pink' : 'purple'
  if (h < 36) {
    if (h >= 10 && l < 0.7 && c < 0.09) return 'brown'
    if (l > 0.7) return h >= 24 && c > 0.16 ? 'orange' : 'pink'
    return l > 0.6 && h < 8 ? 'pink' : 'red'
  }
  // Brown is orange or yellow that is dark or dull.
  const brown = l < 0.55 ? 0.15 : l < 0.66 ? 0.135 : h >= 50 && l < 0.86 ? 0.11 : 0
  if (h < 103 && c < brown) return 'brown'
  if (h < 80) return 'orange'
  if (h < (l > 0.9 ? 123 : l > 0.62 ? 117 : 103)) return 'yellow'
  if (h < 160) return 'green'
  if (h < 204) return 'teal'
  if (h < (l > 0.85 ? 283 : 287)) return 'blue'
  return 'purple'
}

function entry(name: string, hex: Hex, css?: string): Entry {
  // Pink and brown are shades of other hues, so the word is better evidence than any limit.
  const said = /(pink|brown)$/i.exec(name)?.[1]?.toLowerCase() as Family | undefined
  const place = lab(hex)
  return { name, hex, family: said ?? familyOf(place), css, lab: place, words: simplify(name) }
}

const split = (list: string) => list.replace(/\n/g, '').split('|')

const ENTRIES: readonly Entry[] = [
  ...split(CSS_NAMES).map((name) => {
    const css = name.replace(/ /g, '').toLowerCase() as keyof typeof colorsNamed
    return entry(name, `#${colorsNamed[css].toString(16).padStart(6, '0').toUpperCase()}`, css)
  }),
  ...[...split(SURVEY_NAMES), ...split(MORE_NAMES)].map((item) => entry(item.slice(6), `#${item.slice(0, 6).toUpperCase()}`)),
]
  // Light to dark, so each family reads as one long gradient.
  .sort((a, b) => b.lab[0] - a.lab[0])

export const COLOR_NAMES: readonly NamedColor[] = ENTRIES

export interface NameMatch {
  color: NamedColor
  /** OKLab distance: 0 is the same colour, and about 0.02 is the smallest difference most people notice. */
  distance: number
}

/** The named colours that look most like `hex`, nearest first. */
export function nearestNames(hex: Hex, count: number): NameMatch[] {
  const [l, a, b] = lab(hex)
  return ENTRIES
    .map((color) => ({ color, distance: Math.hypot(color.lab[0] - l, color.lab[1] - a, color.lab[2] - b) }))
    .sort((x, y) => x.distance - y.distance)
    .slice(0, count)
}

/** The one named colour that looks most like `hex`. Fast enough to follow a slider. */
export function nearestName(hex: Hex): NameMatch {
  const [l, a, b] = lab(hex)
  let best = ENTRIES[0]!
  let distance = Infinity
  for (const color of ENTRIES) {
    const next = Math.hypot(color.lab[0] - l, color.lab[1] - a, color.lab[2] - b)
    if (next < distance) [best, distance] = [color, next]
  }
  return { color: best, distance }
}

/** Finds a colour by its exact name, ignoring case, spaces and "grey" spelling. */
export function colorByName(text: string): Hex | null {
  const wanted = simplify(text).replace(/ /g, '')
  return wanted ? (ENTRIES.find((color) => color.words.replace(/ /g, '') === wanted)?.hex ?? null) : null
}

/** Reads a colour code or a colour name. */
export const readColor = (text: string): Hex | null => parseColor(text) ?? colorByName(text)

export type NameSearch =
  | { kind: 'names'; colors: readonly NamedColor[] }
  /** The text was a colour code, so these are the names nearest to it. */
  | { kind: 'nearest'; hex: Hex; colors: readonly NamedColor[] }

const NEAREST_SHOWN = 24

/** Searches names, or finds the nearest names when the text is a colour code. */
export function searchNames(text: string): NameSearch {
  const query = simplify(text)
  const code = parseColor(text)
  // "cad" is both a code and the start of "Cadet blue". A clear code has a digit, a # or brackets.
  if (code && /[\d#(]/.test(text)) return nearest(code)
  if (!query) return { kind: 'names', colors: text.trim() ? [] : ENTRIES }

  const words = query.split(' ')
  const rank = ({ words: name }: Entry) =>
    name === query ? 0 : name.startsWith(query) ? 1 : ` ${name}`.includes(` ${query}`) ? 2 : 3
  const colors = ENTRIES.filter((color) => words.every((word) => color.words.includes(word))).sort((a, b) => rank(a) - rank(b))
  return colors.length === 0 && code ? nearest(code) : { kind: 'names', colors }
}

const nearest = (hex: Hex): NameSearch => ({
  kind: 'nearest', hex, colors: nearestNames(hex, NEAREST_SHOWN).map((match) => match.color),
})
