import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { cellSize, middleColor, readCells, type Pixels } from '../../engine'

/** The place the loupe shows. */
export interface Aim {
  /** In image pixels. */
  x: number
  y: number
  /** On the page, as in `pageX`. After a pinch, Safari and Chrome measure `clientX` from different corners. */
  left: number
  top: number
  /** How far the loupe floats from the place. A finger hides more of the screen than a mouse pointer. */
  distance: number
  /** How large one image pixel is on the page. */
  scale: number
}

const LENS = 140
/** Half of the loupe with its ring, plus the space it keeps from the edge of the screen. */
const REACH = LENS / 2 + 10 + 8
/** The smallest size of one cell inside the loupe. */
const ZOOM = 6
/** The loupe changes sides only for this much more room, so a finger in the middle does not flip it back and forth. */
const STEADY = 24

/** A round magnifier for choosing one exact place. It floats above that place, or beside it near the top of the screen. */
export function Loupe({ pixels, aim }: { pixels: Pixels; aim: Aim }) {
  const { x, y, left, top, distance, scale } = aim
  const canvas = useRef<HTMLCanvasElement>(null)
  const loupe = useRef<HTMLDivElement>(null)
  /** How much larger a pinch has made the page. The loupe itself keeps its size. */
  const pinch = visualViewport!.scale

  const zoom = Math.max(ZOOM, Math.round(3 * scale * pinch * cellSize(pixels)))
  const count = 2 * Math.ceil((LENS / zoom - 1) / 2) + 1
  const cells = useMemo(() => readCells(pixels, x, y, count), [pixels, x, y, count])
  const hex = middleColor(cells)
  useLayoutEffect(() => {
    canvas.current!.getContext('2d')!.putImageData(new ImageData(cells, count), 0, 0)
  }, [cells, count])

  /** 1 when the loupe goes around the right side, -1 for the left. */
  const side = useRef(1)
  const last = useRef<{ side: number; x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    // From here on in points on the screen, which shows only a part of the window after a pinch.
    const view = visualViewport!
    const [atX, atY, width] = [(left - view.pageLeft) * pinch, (top - view.pageTop) * pinch, view.width * pinch]
    const centerY = Math.max(REACH, atY - distance)
    const across = Math.sqrt(Math.max(0, distance ** 2 - (atY - centerY) ** 2))
    const room = (direction: number) => (direction > 0 ? width - atX : atX)
    const needed = across === 0 ? 0 : STEADY
    if ((across === 0 || room(side.current) < distance + REACH) && room(-side.current) > room(side.current) + needed) side.current *= -1
    const centerX = Math.max(REACH, Math.min(width - REACH, atX + side.current * across))

    const element = loupe.current!
    element.style.transform = `translate(${view.offsetLeft}px, ${view.offsetTop}px) scale(${1 / pinch}) translate(${centerX}px, ${centerY}px)`
    const from = last.current
    if (from && from.side !== side.current && across > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.animate({ translate: [`${(from.x - centerX) / pinch}px ${(from.y - centerY) / pinch}px`, '0px 0px'] }, { duration: 200, easing: 'ease-out' })
    }
    last.current = { side: side.current, x: centerX, y: centerY }
  }, [aim, pinch])

  return createPortal(
    <div ref={loupe} data-loupe aria-hidden="true" className="loupe" style={{ '--picked': hex ?? 'var(--color-soft)' } as CSSProperties}>
      <div className="loupe-lens checkerboard">
        <canvas ref={canvas} width={count} height={count} style={{ width: count * zoom, height: count * zoom }} />
        <span className="loupe-cell" style={{ width: zoom, height: zoom }} />
      </div>
      <span className="loupe-code">{hex ?? 'Transparent'}</span>
    </div>,
    document.body,
  )
}
