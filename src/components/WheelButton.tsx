import { useId, useRef } from 'react'
import type { Hex, Mix } from '../engine'
import { ColorWheel } from './ColorWheel'
import { BASIC, Sliders, type SliderSet } from './Sliders'
import { useSliderCommit, type Commit } from './useSliderCommit'

/** The wheel has the other two. */
const LIGHTNESS: SliderSet<Mix> = { ...BASIC, sliders: BASIC.sliders.filter(({ key }) => key === 'lightness') }

/** Between the panel and the field, and between the panel and the edges of the window. */
const GAP = 12

interface Props {
  label: string
  hex: Hex
  onPreview: (hex: Hex) => void
  onCommit: Commit
}

/** Covers the circle in a colour field, and opens a panel with a colour wheel. */
export function WheelButton({ label, hex, onPreview, onCommit }: Props) {
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const group = useRef<HTMLUListElement>(null)
  const latest = useRef(hex)
  useSliderCommit(group, () => latest.current, onCommit)

  /** Below the field, or above it where that has more room. It scrolls along with the page. */
  const place = () => {
    const { offsetWidth: width, offsetHeight: height, style } = panel.current!
    const field = button.current!.getBoundingClientRect()
    const { clientWidth, clientHeight } = document.documentElement
    const below = clientHeight - field.bottom
    const top = below < height + 2 * GAP && field.top > below ? Math.max(GAP, field.top - height - GAP) : field.bottom + GAP
    style.top = `${top + window.scrollY}px`
    style.left = `${Math.max(GAP, Math.min(field.left - GAP, clientWidth - width - GAP))}px`
    style.visibility = 'visible'
  }

  return (
    <>
      <button ref={button} type="button" popoverTarget={id} title="Pick a color" aria-label={`${label} color wheel`} className="absolute inset-0 rounded-full" />
      <div ref={panel} id={id} popover="auto" role="dialog" aria-label={`${label} color`} className="menu wheel-panel"
        // Its size is only known once it is open, so it shows after it has its place.
        onBeforeToggle={() => {
          panel.current!.style.visibility = 'hidden'
        }}
        onToggle={(event) => {
          if (event.newState === 'open') place()
        }}>
        <p className="mb-4 flex justify-between gap-3 text-sm font-semibold">{label}<span className="font-medium text-soft tabular-nums">{hex}</span></p>
        <ColorWheel hex={hex} onPreview={onPreview} onCommit={onCommit} />
        <ul ref={group} className="@container mt-3">
          <Sliders set={LIGHTNESS} shown hex={hex} onMove={(next) => {
            latest.current = next
            onPreview(next)
          }} />
        </ul>
      </div>
    </>
  )
}
