import type { ReactNode } from 'react'
import { hueRing } from '../../components/hueRing'
import { HARMONY_TURNS, HUE_WHEEL, type Harmony, type Hex } from '../../engine'

// In the drawing, 0, 0 is the middle of the wheel and 50 is the edge of the picture.
const RADIUS = 42
const MAIN_DOT = 8.2
const DOT = 5.9
const SMALL_DOT = 4.4

interface Dot {
  x: number
  y: number
  r: number
}

/** Hue 0 is at the right and the others follow counterclockwise, as on the large wheel. */
function dotAt(degrees: number): Dot {
  const angle = (degrees * Math.PI) / 180
  return { x: RADIUS * Math.cos(angle), y: -RADIUS * Math.sin(angle), r: degrees === 0 ? MAIN_DOT : DOT }
}

const point = ({ x, y }: Dot) => `${x.toFixed(2)} ${y.toFixed(2)}`

interface Picture {
  /** One for each colour, in the same order. */
  dots: Dot[]
  /** All that no colour changes: what joins the dots, and their white edges. */
  frame: ReactNode
}

function picture(dots: Dot[], shape: ReactNode): Picture {
  return {
    dots,
    frame: (
      <>
        {shape}
        {dots.map((dot, i) => <circle key={i} cx={dot.x} cy={dot.y} r={dot.r} className="fill-white stroke-black/45" strokeWidth="0.9" />)}
      </>
    ),
  }
}

/** A line for two dots, a triangle for three and a square or a rectangle for four. */
function polygon(harmony: Harmony): Picture {
  const dots = HARMONY_TURNS[harmony].map(dotAt)
  return picture(dots, <path d={`M${dots.map(point).join('L')}Z`} className="fill-black/5 stroke-current" strokeWidth="1.6" strokeLinejoin="round" />)
}

/** An arc along the wheel, with the slice it cuts from it. */
function slice(harmony: Harmony): Picture {
  const dots = HARMONY_TURNS[harmony].map(dotAt)
  const arc = `M${point(dots[0]!)}A${RADIUS} ${RADIUS} 0 0 0 ${point(dots.at(-1)!)}`
  return picture(dots, (
    <>
      <path d={`${arc}L0 0Z`} className="fill-black/5" />
      <path d={arc} className="fill-none stroke-current" strokeWidth="2.6" />
    </>
  ))
}

/** One hue is one direction: the main colour is on the wheel, and the other four are on the way to the middle. */
function spoke(): Picture {
  const dots = [dotAt(0), ...[27, 18, 9, 0].map((x) => ({ x, y: 0, r: SMALL_DOT }))]
  return picture(dots, <path d={`M${point(dots[0]!)}H0`} className="stroke-current" strokeWidth="1.6" />)
}

const PICTURES: Record<Harmony | 'monochromatic', Picture> = {
  complementary: polygon('complementary'),
  split: polygon('split'),
  analogous: slice('analogous'),
  triadic: polygon('triadic'),
  square: polygon('square'),
  tetradic: polygon('tetradic'),
  monochromatic: spoke(),
}

const RING = (
  <div className="absolute inset-[4.5%] rounded-full [mask:radial-gradient(closest-side,#0000_calc(100%-7.2px),#000_calc(100%-6.4px))]"
    style={{ background: hueRing(HUE_WHEEL) }} />
)

interface Props {
  harmony: Harmony | 'monochromatic'
  /** The place of the main colour on the wheel, in degrees. */
  hue: number
  /** The main colour first for `monochromatic`, and in the order of `HARMONY_TURNS` for the others. */
  colors: readonly Hex[]
}

/** A small hue wheel with a dot for each colour. The shape between the dots tells one harmony from another. */
export function HueWheel({ harmony, hue, colors }: Props) {
  const { dots, frame } = PICTURES[harmony]
  return (
    <div aria-hidden="true" className="relative size-24 shrink-0">
      {RING}
      <svg viewBox="-50 -50 100 100" className="relative size-full overflow-visible">
        <g transform={`rotate(${(-hue).toFixed(2)})`}>
          {frame}
          {dots.map(({ x, y, r }, i) => <circle key={i} cx={x} cy={y} r={r * 0.72} fill={colors[i]} />)}
        </g>
      </svg>
    </div>
  )
}
