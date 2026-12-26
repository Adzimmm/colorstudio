import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { fromHsb, toHsb, toHsbNear, type Hex, type Hsb } from '../engine'
import { hueRing } from './hueRing'
import { ResetIcon } from './icons'
import type { Commit } from './useSliderCommit'

/** Between two of these, red, green and blue change in a straight line, so the gradient of the browser is exact. */
const HUES = [0, 60, 120, 180, 240, 300]
/** From the edge of the wheel to where the marker stops, so that it never hangs over the edge. */
const MARGIN = 14
const WHITE = '#FFFFFF' as Hex

/** With less than this, the wheel would look black all over. */
const usable = (brightness: number) => Math.max(40, brightness)

interface Props {
  hex: Hex
  /** Called while the wheel is being dragged. */
  onPreview: (hex: Hex) => void
  onCommit: Commit
}

/**
 * The classic wheel, as in the Colors panel of macOS: hue goes around, and saturation goes from the middle to the edge.
 * It is as bright as the colour itself, so a press gives exactly what the wheel shows there.
 * The wheel itself is for the mouse and for fingers only. Keyboards and screen readers have the sliders and the text field.
 */
export function ColorWheel({ hex, onPreview, onCommit }: Props) {
  // Kept apart from the colour, because HEX rounds, and the middle of the wheel has no hue to read back.
  const [state, setState] = useState(() => ({ hex, spot: toHsb(hex) }))
  if (state.hex !== hex) setState({ hex, spot: toHsbNear(hex, state.spot) })
  /** The colour before and after the drag that is going on. */
  const drag = useRef<{ from: Hex; to: Hex } | null>(null)

  const brightness = usable(state.spot.brightness)
  const background = useMemo(() => {
    const middle = fromHsb({ hue: 0, saturation: 0, brightness })
    const edge = HUES.map((hue) => fromHsb({ hue, saturation: 100, brightness }))
    return `radial-gradient(closest-side, ${middle}, ${middle}00 calc(100% - ${MARGIN}px)), ${hueRing(edge)}`
  }, [brightness])

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - box.left - box.width / 2
    const y = event.clientY - box.top - box.height / 2
    const spot: Hsb = {
      hue: ((Math.atan2(-y, x) * 180) / Math.PI + 360) % 360,
      saturation: Math.min(100, (Math.hypot(x, y) / (box.width / 2 - MARGIN)) * 100),
      brightness,
    }
    const next = fromHsb(spot)
    drag.current!.to = next
    setState({ hex: next, spot })
    onPreview(next)
  }

  // One drag adds one history entry.
  const finish = () => {
    if (drag.current && drag.current.to !== drag.current.from) onCommit(drag.current.to)
    drag.current = null
  }

  const angle = (state.spot.hue * Math.PI) / 180
  const place = (part: number) => `calc(50% + (50% - ${MARGIN}px) * ${((part * state.spot.saturation) / 100).toFixed(4)})`

  return (
    <div className="relative">
      <div data-wheel aria-hidden="true" style={{ background }}
        className="relative mx-auto aspect-square w-full max-w-52 cursor-crosshair touch-none rounded-full inset-ring inset-ring-black/10 select-none"
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = { from: hex, to: hex }
          pick(event)
        }}
        onPointerMove={(event) => {
          if (drag.current && event.isPrimary) pick(event)
        }}
        onPointerUp={finish} onPointerCancel={finish}>
        <span className="marker" style={{ left: place(Math.cos(angle)), top: place(-Math.sin(angle)), background: hex }} />
      </div>
      {/* In the corner that the round wheel leaves free. */}
      <button type="button" title="Reset to white" onClick={() => hex !== WHITE && onCommit(WHITE)}
        className="absolute right-0 bottom-0 grid size-11 place-items-center rounded-full bg-black/6 transition hover:bg-black/10 active:scale-92">
        <ResetIcon /><span className="sr-only">Reset to white</span>
      </button>
    </div>
  )
}
