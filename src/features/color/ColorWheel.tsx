import { useMemo, useRef, useState, type PointerEvent } from 'react'
import type { Commit } from '../../components/usePickerCommit'
import { mixColor, readMix, type Hex, type Mix } from '../../engine'

const STOPS = 36
/** From the edge of the wheel to where the marker stops, so that it never hangs over the edge. */
const MARGIN = 14

/** Black and white have only one colour each, so for them the wheel shows the nearest lightness that has more. */
const usable = (lightness: number) => Math.min(94, Math.max(28, lightness))

interface Props {
  hex: Hex
  /** Called while the wheel is being dragged. */
  onPreview: (hex: Hex) => void
  onCommit: Commit
}

/**
 * Hue goes around, as on the wheels of the related colours, and saturation goes from the middle to the edge.
 * For the mouse and for fingers: keyboards and screen readers have the sliders for Hue and Saturation, which do the same.
 */
export function ColorWheel({ hex, onPreview, onCommit }: Props) {
  // Kept apart from the colour, because HEX rounds, and the middle of the wheel has no hue to read back.
  const [state, setState] = useState(() => ({ hex, mix: readMix(hex) }))
  if (state.hex !== hex) setState({ hex, mix: readMix(hex) })
  /** The colour before and after the drag that is going on. */
  const drag = useRef<{ from: Hex; to: Hex } | null>(null)

  const lightness = Math.round(usable(state.mix.lightness))
  const background = useMemo(() => {
    const at = (hue: number, saturation: number) => mixColor({ hue, saturation, lightness, temperature: 0 })
    const edge = Array.from({ length: STOPS + 1 }, (_, i) => at((i / STOPS) * 360, 100))
    const middle = at(0, 0)
    return `radial-gradient(closest-side, ${middle}, ${middle}00 calc(100% - ${MARGIN}px)), conic-gradient(${edge.join(', ')})`
  }, [lightness])

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - box.left - box.width / 2
    const y = event.clientY - box.top - box.height / 2
    const mix: Mix = {
      hue: ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360,
      saturation: Math.min(100, (Math.hypot(x, y) / (box.width / 2 - MARGIN)) * 100),
      lightness: usable(state.mix.lightness),
      temperature: 0,
    }
    const next = mixColor(mix)
    drag.current!.to = next
    setState({ hex: next, mix })
    onPreview(next)
  }

  // One drag adds one history entry.
  const finish = () => {
    if (drag.current && drag.current.to !== drag.current.from) onCommit(drag.current.to)
    drag.current = null
  }

  const angle = (state.mix.hue * Math.PI) / 180
  const distance = Math.min(100, state.mix.saturation) / 100
  const place = (part: number) => `calc(50% + (50% - ${MARGIN}px) * ${(part * distance).toFixed(4)})`

  return (
    <div data-wheel aria-hidden="true" style={{ background }}
      className="relative mx-auto mb-4 aspect-square w-full max-w-52 cursor-crosshair touch-none rounded-full inset-ring inset-ring-black/10 select-none"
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
      <span className="marker" style={{ left: place(Math.sin(angle)), top: place(-Math.cos(angle)), background: hex }} />
    </div>
  )
}
