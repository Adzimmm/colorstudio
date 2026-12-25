import { converter } from 'culori'
import type { Hex } from './color'

/** An image as raw RGBA bytes. ImageData has this shape. */
export interface Pixels {
  width: number
  height: number
  data: Uint8ClampedArray
}

/** A colour, and where it is in image pixels. */
export interface Spot {
  hex: Hex
  x: number
  y: number
}

/** Pixels less opaque than this count as empty, so a logo keeps its own colours and not those of its background. */
const OPAQUE = 128

/** How many cells fit along the longer side of a large image. */
const CELLS = 600

/**
 * Colours are read in square cells, each about one point on screen. A single pixel of a photo is mostly noise,
 * and nobody can aim at one pixel of a large image that is shown small.
 */
export function cellSize({ width, height }: Pixels): number {
  return Math.max(1, Math.min(Math.round(Math.max(width, height) / CELLS), width, height))
}

const toRgb = (data: Uint8ClampedArray, i: number) => (data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!
const toHex = (rgb: number) => `#${rgb.toString(16).padStart(6, '0').toUpperCase()}` as Hex

/**
 * The colour that fills at least half of a cell, or else the average. So flat colours stay exact right up to
 * an edge, and noise evens out. Null when all of the cell is empty or outside the image.
 */
function cellColor({ width, height, data }: Pixels, left: number, top: number, size: number): number | null {
  const [x0, x1] = [Math.max(0, left), Math.min(width, left + size)]
  const [y0, y1] = [Math.max(0, top), Math.min(height, top + size)]
  let [red, green, blue, opaque] = [0, 0, 0, 0]
  // This pass finds the only colour that can fill more than half, or one of two that share the cell. The next one checks it.
  let [common, lead] = [-1, 0]
  for (let y = y0; y < y1; y++) {
    for (let i = (y * width + x0) * 4, end = (y * width + x1) * 4; i < end; i += 4) {
      if (data[i + 3]! < OPAQUE) continue
      const color = toRgb(data, i)
      if (lead === 0) common = color
      lead += color === common ? 1 : -1
      red += data[i]!
      green += data[i + 1]!
      blue += data[i + 2]!
      opaque++
    }
  }
  if (opaque === 0) return null

  let count = 0
  for (let y = y0; y < y1; y++) {
    for (let i = (y * width + x0) * 4, end = (y * width + x1) * 4; i < end; i += 4) {
      if (data[i + 3]! >= OPAQUE && toRgb(data, i) === common) count++
    }
  }
  if (count * 2 >= opaque) return common
  return (Math.round(red / opaque) << 16) | (Math.round(green / opaque) << 8) | Math.round(blue / opaque)
}

/** A square of cells around a point, as RGBA with one pixel for each cell. `count` is odd, so the point is in the middle one. */
export function readCells(pixels: Pixels, x: number, y: number, count: number): Uint8ClampedArray<ArrayBuffer> {
  const size = cellSize(pixels)
  const start = (at: number, length: number) =>
    Math.max(0, Math.min(Math.round(at - size / 2), length - size)) - size * ((count - 1) / 2)
  const [left, top] = [start(x, pixels.width), start(y, pixels.height)]
  const cells = new Uint8ClampedArray(count * count * 4)
  for (let row = 0; row < count; row++) {
    for (let column = 0; column < count; column++) {
      const color = cellColor(pixels, left + column * size, top + row * size, size)
      if (color === null) continue
      const i = (row * count + column) * 4
      cells[i] = color >> 16
      cells[i + 1] = (color >> 8) & 255
      cells[i + 2] = color & 255
      cells[i + 3] = 255
    }
  }
  return cells
}

/** The colour of the middle cell, or null where the image is empty. */
export function middleColor(cells: Uint8ClampedArray): Hex | null {
  const i = ((cells.length / 4 - 1) / 2) * 4
  return cells[i + 3] === 0 ? null : toHex(toRgb(cells, i))
}

export const colorAt = (pixels: Pixels, x: number, y: number) => middleColor(readCells(pixels, x, y, 1))

/** How many pixels to look at along the longer side. More finds the same colours, only slower. */
const SAMPLES = 160
/** Groups to sort the pixels into, before the best of them are chosen. */
const GROUPS = 16
const ROUNDS = 10
/** Two palette colours look at least this different, so each one adds something. */
const APART = 0.09
/** The smallest share of the image that can become a palette colour. */
const SMALLEST = 0.004

/** Where a colour sits among others by how different they look. See `lookOf`. */
type Look = readonly [number, number, number]
interface Sample { x: number; y: number; rgb: number }
interface Group { look: Look; samples: Sample[] }
/** A group that looks like the colour at the place that shows it best. */
interface Shown extends Group { spot: Spot }

const toOklab = converter('oklab')

/**
 * OKLab, changed for telling the colours of a picture apart. Hue counts for more than shading, or one blue sky
 * would fill the palette. Dark colours sit closer together, because next to brighter ones they all look black.
 */
function lookOf(red: number, green: number, blue: number): Look {
  const { l, a, b } = toOklab({ mode: 'rgb', r: red / 255, g: green / 255, b: blue / 255 })
  const light = l ** 0.7
  return [l * light, 2 * a * light, 2 * b * light]
}
const lookOfRgb = (rgb: number) => lookOf(rgb >> 16, (rgb >> 8) & 255, rgb & 255)
const lookOfHex = (hex: Hex) => lookOfRgb(Number.parseInt(hex.slice(1), 16))
const gap = (x: Look, y: Look) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])

/** True for a pixel that only mixes the two on either side of it, as along the smooth edge of a letter. */
function isBlend(data: Uint8ClampedArray, at: number, one: number, other: number): boolean {
  if (data[one + 3]! < OPAQUE || data[other + 3]! < OPAQUE) return false
  let [across, toOne, toOther] = [0, 0, 0]
  for (let channel = 0; channel < 3; channel++) {
    const [value, a, b] = [data[at + channel]!, data[one + channel]!, data[other + channel]!]
    if (value < Math.min(a, b) - 8 || value > Math.max(a, b) + 8) return false
    across += Math.abs(a - b)
    toOne += Math.abs(value - a)
    toOther += Math.abs(value - b)
  }
  return across > 60 && toOne > 20 && toOther > 20
}

/** Pixels spread evenly over the image, without empty ones and blends. */
function takeSamples({ width, height, data }: Pixels): Sample[] {
  const step = Math.max(1, Math.max(width, height) / SAMPLES)
  const [columns, rows] = [Math.ceil(width / step), Math.ceil(height / step)]
  // Each one is shifted a little. Otherwise a thin bar or a fine pattern could hide between them.
  const place = (i: number, count: number, length: number, shift: number) => Math.floor(((i + (shift % 1)) * length) / count)

  const samples: Sample[] = []
  const blends: Sample[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = place(column, columns, width, column * 0.618 + row * 0.755)
      const y = place(row, rows, height, row * 0.618 + column * 0.755)
      const at = (y * width + x) * 4
      if (data[at + 3]! < OPAQUE) continue
      const blend = (x > 0 && x < width - 1 && isBlend(data, at, at - 4, at + 4))
        || (y > 0 && y < height - 1 && isBlend(data, at, at - width * 4, at + width * 4))
      ;(blend ? blends : samples).push({ x, y, rgb: toRgb(data, at) })
    }
  }
  return samples.length > 0 ? samples : blends
}

/** Puts nearly equal pixels together first, so the slow part has far fewer to compare. */
function roughGroups(samples: Sample[]): Group[] {
  const boxes = new Map<number, Sample[]>()
  for (const sample of samples) {
    const key = sample.rgb & 0xf8f8f8
    const box = boxes.get(key)
    if (box) box.push(sample)
    else boxes.set(key, [sample])
  }
  return Array.from(boxes.values(), (box) => {
    let [red, green, blue] = [0, 0, 0]
    for (const { rgb } of box) {
      red += rgb >> 16
      green += (rgb >> 8) & 255
      blue += rgb & 255
    }
    return { look: lookOf(red / box.length, green / box.length, blue / box.length), samples: box }
  })
}

function join(groups: Group[]): Group {
  const samples = groups.flatMap((group) => group.samples)
  const mean = (i: 0 | 1 | 2) => groups.reduce((sum, group) => sum + group.look[i] * group.samples.length, 0) / samples.length
  return { look: [mean(0), mean(1), mean(2)], samples }
}

/** Weighted k-means. It starts from colours that are far apart, so the same image always gives the same result. */
function sortIntoGroups(rough: Group[]): Group[] {
  const nearest = rough.map(() => Infinity)
  const centers: Look[] = []
  let next: Group | null = rough.reduce((best, group) => (group.samples.length > best.samples.length ? group : best))
  while (next && centers.length < GROUPS) {
    const center: Look = next.look
    centers.push(center)
    next = null
    let best = 0
    for (const [i, group] of rough.entries()) {
      nearest[i] = Math.min(nearest[i]!, gap(group.look, center))
      const score = nearest[i]! ** 2 * Math.sqrt(group.samples.length)
      if (score > best) [best, next] = [score, group]
    }
  }

  let groups: Group[] = centers.map((look) => ({ look, samples: [] }))
  for (let round = 0; round < ROUNDS; round++) {
    const members = new Map<Group, Group[]>()
    for (const group of rough) {
      let [home, distance] = [groups[0]!, Infinity]
      for (const candidate of groups) {
        const here = gap(group.look, candidate.look)
        if (here < distance) [home, distance] = [candidate, here]
      }
      const list = members.get(home)
      if (list) list.push(group)
      else members.set(home, [group])
    }
    groups = Array.from(members.values(), join)
  }
  return groups
}

/** Starts with the largest group, then prefers those that are both large and unlike the ones chosen before. */
function choose(groups: Shown[], total: number, count: number): Shown[] {
  const share = (group: Shown) => group.samples.length / total
  const rest = new Set(groups.filter((group) => share(group) >= SMALLEST).sort((a, b) => share(b) - share(a)))
  const chosen: Shown[] = []
  let next = rest.values().next().value ?? null
  while (next) {
    chosen.push(next)
    rest.delete(next)
    next = null
    let best = 0
    if (chosen.length === count) break
    for (const group of rest) {
      const distance = Math.min(...chosen.map((other) => gap(group.look, other.look)))
      const score = distance < APART ? 0 : share(group) ** 0.4 * Math.min(distance, 0.4) ** 1.5
      if (score > best) [best, next] = [score, group]
    }
  }

  // Largest first, where the groups left out count toward the chosen one they look most like.
  const areas = new Map(chosen.map((group) => [group, 0]))
  for (const { look, samples } of groups) {
    const home = chosen.reduce((best, group) => (gap(group.look, look) < gap(best.look, look) ? group : best))
    areas.set(home, areas.get(home)! + samples.length)
  }
  return chosen.sort((a, b) => areas.get(b)! - areas.get(a)!)
}

/** How many places to try for each palette colour. */
const TRIES = 48

/** The place in the image that shows a group best, with the colour that is really there. Fine lines read as what is around them. */
function bestSpot(pixels: Pixels, { look, samples }: Group): Spot {
  const counts = new Map<number, number>()
  for (const { rgb } of samples) counts.set(rgb, (counts.get(rgb) ?? 0) + 1)
  const [common, times] = [...counts].reduce((best, entry) => (entry[1] > best[1] ? entry : best))
  // Drawings are full of one exact colour. In a photo nearly every pixel differs, so there the middle one is better.
  const flat = times > samples.length * 0.2
  const target = flat ? lookOfRgb(common) : look
  const candidates = flat
    ? samples.filter(({ rgb }) => rgb === common)
    : samples.map((sample) => ({ ...sample, distance: gap(lookOfRgb(sample.rgb), target) }))
      .sort((a, b) => a.distance - b.distance).slice(0, TRIES)

  // Of equal places, the most central one is the least likely to touch an edge.
  const middle = (axis: 'x' | 'y') => candidates.reduce((sum, sample) => sum + sample[axis], 0) / candidates.length
  const [middleX, middleY] = [middle('x'), middle('y')]
  const off = ({ x, y }: Sample) => Math.hypot(x - middleX, y - middleY) / Math.hypot(pixels.width, pixels.height)
  let best: Spot | null = null
  let lowest = Infinity
  for (const sample of candidates.sort((a, b) => off(a) - off(b)).slice(0, TRIES)) {
    const [x, y] = [sample.x + 0.5, sample.y + 0.5]
    // Never empty, because the pixel itself is there.
    const hex = colorAt(pixels, x, y)!
    const score = gap(lookOfHex(hex), target) + off(sample) * 0.01
    if (score < lowest) [lowest, best] = [score, { hex, x, y }]
  }
  return best!
}

/**
 * The main colours of an image, largest area first, each with a place that shows it. Small but striking colours
 * are included. A simple logo gives fewer than `count`, and an empty image gives none.
 */
export function imagePalette(pixels: Pixels, count = 6): Spot[] {
  const samples = takeSamples(pixels)
  if (samples.length === 0) return []
  const groups = sortIntoGroups(roughGroups(samples)).map((group): Shown => {
    const spot = bestSpot(pixels, group)
    return { ...group, spot, look: lookOfHex(spot.hex) }
  })
  return choose(groups, samples.length, count).map(({ spot }) => spot)
}
