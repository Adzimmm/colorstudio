import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { CheckIcon, CrossIcon } from '../../components/icons'
import type { Commit } from '../../components/usePickerCommit'
import { fromLch, toLch, type Hex, type Lch, type Limits, type Side } from '../../engine'
import { useSliderCommit } from '../../components/useSliderCommit'

/** A place on the track. The middle of the thumb never reaches the ends. */
const place = (l: number) => `calc(var(--thumb) / 2 + (100% - var(--thumb)) * ${l})`

const STOPS = Array.from({ length: 13 }, (_, i) => i / 12)

/** A colour, with the lightness, strength and hue it was made from. HEX rounds, and black and white have no hue to read back. */
export interface Held {
  hex: Hex
  lch: Lch
}

interface Props {
  side: Side
  color: Held
  /** The colour that stays. */
  other: Hex
  limits: Limits
  onMove: (color: Held) => void
  onCommit: Commit
}

/**
 * Every lightness of one colour, from black to white, and which of them are far enough from the other colour.
 * The real slider lies on top and cannot be seen, because a browser's own thumb cannot glide.
 */
export function Lightness({ side, color, other, limits, onMove, onCommit }: Props) {
  const { hex, lch } = color
  const { l, c, h } = lch
  const box = useRef<HTMLDivElement>(null)
  const latest = useRef(hex)
  useSliderCommit(box, () => latest.current, onCommit)

  const move = (value: number) => {
    const next = { l: value / 100, c, h }
    latest.current = fromLch(next)
    onMove({ hex: latest.current, lch: next })
  }

  const track = useMemo(
    () => `linear-gradient(to right, ${STOPS.map((stop) => `${fromLch({ l: stop, c, h })} ${place(stop)}`).join(', ')})`,
    [c, h],
  )

  // The lines are half a thumb further, so the color passes exactly when the whole circle is inside a clear zone.
  const { darker, lighter } = limits
  const start = darker ? `calc(var(--thumb) + (100% - var(--thumb)) * ${darker.l})` : '0%'
  const end = lighter ? `calc((100% - var(--thumb)) * ${lighter.l})` : '100%'
  const clear = (darker && l <= darker.l) || (lighter && l >= lighter.l)
  const otherName = side === 'text' ? 'background' : 'text'
  const otherPlace = toLch(other).l
  const value = Math.round(l * 100)

  return (
    <div style={{ '--thumb': '28px' } as CSSProperties}>
      <div aria-hidden="true" className="mb-1.5 grid" style={{ gridTemplateColumns: `${start} minmax(0, 1fr) calc(100% - ${end})` }}>
        <div>{darker && <Zone clear>Clear enough</Zone>}</div>
        <Zone>Too close<span className="hidden @min-[13rem]:inline"> to the {otherName}</span></Zone>
        <div>{lighter && <Zone clear>Clear enough</Zone>}</div>
      </div>

      <div ref={box} className="focus-host relative h-(--thumb) rounded-full">
        <div className="absolute inset-0 overflow-hidden rounded-full" style={{ background: track }}>
          <div className="hatch glides absolute inset-y-0" style={{ left: start, right: `calc(100% - ${end})` }} />
        </div>
        <div className="absolute inset-0 rounded-full ring-1 ring-black/10 ring-inset" />
        <span className="slider-thumb glides" style={{ left: place(l), background: hex }} />
        <input type="range" min={0} max={100} value={value}
          aria-label={`${side === 'text' ? 'Text' : 'Background'} lightness`}
          aria-valuetext={`${value}%, ${clear ? 'clear enough' : `too close to the ${otherName}`}`}
          onChange={(event) => move(event.target.valueAsNumber)}
          className="slider absolute inset-x-0 -top-2 w-full opacity-0" />
      </div>

      <div aria-hidden="true" className="relative mt-2 h-5 text-xs text-soft">
        <span className="glides absolute top-0.5 size-4 -translate-x-1/2 rounded-full ring-1 ring-black/45 ring-inset" style={{ left: place(otherPlace), background: other }}>
          <span className={`absolute top-1/2 -translate-y-1/2 px-2 ${otherPlace > 0.5 ? 'right-full' : 'left-full'}`}>{side === 'text' ? 'Background' : 'Text'}</span>
        </span>
      </div>
    </div>
  )
}

/** The words appear only where they fit. The icon always does. */
function Zone({ clear, children }: { clear?: boolean; children: ReactNode }) {
  const Icon = clear ? CheckIcon : CrossIcon
  return (
    <div className="@container px-0.5">
      <p className={`flex min-h-[1lh] items-center justify-center gap-1 text-xs font-medium ${clear ? 'text-pass' : 'text-fail'}`}>
        <Icon className="size-[1.1em]" /><span className="hidden @min-[6.75rem]:inline">{children}</span>
      </p>
      <div className={`mt-1 h-1 rounded-full ${clear ? 'bg-pass' : 'bg-fail'}`} />
    </div>
  )
}
