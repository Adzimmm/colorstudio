import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { cellSize, colorAt, type Spot } from '../../engine'
import { Loupe, type Aim } from './Loupe'
import type { OpenedImage } from './openImage'

/** A held arrow key sends about 30 changes a second, and Safari allows about 100 link updates in 10 seconds. */
const KEY_DELAY = 200

const ARROWS: Partial<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
}

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

interface Props {
  image: OpenedImage
  /** The place that was picked last. */
  spot: Spot
  /** False when the colour was changed on another screen, so the marker would be wrong. */
  marked: boolean
  /** Called for every place under a press that is still going on. */
  onPreview: (spot: Spot) => void
  onPick: (spot: Spot) => void
  /** The press turned into something else, such as a pinch. */
  onCancel: () => void
}

/** The image itself. Press or drag on it to pick a colour, or move the marker with the arrow keys. */
export function ImagePicker({ image: { pixels, url }, spot, marked, onPreview, onPick, onCancel }: Props) {
  const { width, height } = pixels
  const frame = useRef<HTMLDivElement>(null)
  const across = useRef<HTMLInputElement>(null)
  const [aim, setAim] = useState<Aim | null>(null)

  /** The last colour found by the press that is going on. */
  const press = useRef<{ spot: Spot | null } | null>(null)

  const follow = ({ clientX, clientY, pageX, pageY, pointerType }: PointerEvent) => {
    const box = frame.current!.getBoundingClientRect()
    const x = clamp((clientX - box.left) / box.width, 0, 1) * width
    const y = clamp((clientY - box.top) / box.height, 0, 1) * height
    const scale = Math.min(box.width / width, box.height / height)
    setAim({ x, y, left: pageX, top: pageY, scale, distance: pointerType === 'mouse' ? 100 : 122 })
    const hex = press.current && colorAt(pixels, x, y)
    // Nothing is picked where the image is transparent.
    if (!press.current || !hex) return
    press.current.spot = { hex, x, y }
    onPreview(press.current.spot)
  }

  /** Where the arrow keys are. It can pass over transparent parts, which the marker cannot. */
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  const at = cursor ?? spot
  const pending = useRef<{ spot: Spot; timer: ReturnType<typeof setTimeout> } | null>(null)
  useEffect(() => () => clearTimeout(pending.current?.timer), [])

  const commitKeys = () => {
    if (!pending.current) return
    clearTimeout(pending.current.timer)
    onPick(pending.current.spot)
    pending.current = null
  }
  const showAt = ({ x, y }: { x: number; y: number }) => {
    const box = frame.current!.getBoundingClientRect()
    const scale = Math.min(box.width / width, box.height / height)
    setAim({ x, y, left: scrollX + box.left + (x / width) * box.width, top: scrollY + box.top + (y / height) * box.height, scale, distance: 100 })
  }
  const size = cellSize(pixels)
  const moveTo = (toX: number, toY: number) => {
    const [x, y] = [clamp(toX, size / 2, width - size / 2), clamp(toY, size / 2, height - size / 2)]
    setCursor({ x, y })
    showAt({ x, y })
    const hex = colorAt(pixels, x, y)
    if (!hex) return
    const next = { hex, x, y }
    onPreview(next)
    clearTimeout(pending.current?.timer)
    pending.current = { spot: next, timer: setTimeout(() => latestCommit.current(), KEY_DELAY) }
  }
  // The timer ends after later renders, whose callbacks it must use.
  const latestCommit = useRef(commitKeys)
  useEffect(() => {
    latestCommit.current = commitKeys
  })

  const pressKey = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key]
    if (!arrow || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const step = size * (event.shiftKey ? 10 : 1)
    moveTo(at.x + arrow[0] * step, at.y + arrow[1] * step)
  }

  const code = colorAt(pixels, at.x, at.y) ?? 'Transparent'
  const slider = {
    type: 'range', min: 0, step: 1, className: 'sr-only',
    onKeyDown: pressKey,
  } as const

  return (
    <div
      ref={frame}
      className="relative aspect-(--ratio) max-h-(--photo) min-h-12 w-[min(100%,calc(var(--photo)*var(--ratio)))] min-w-12 cursor-crosshair touch-pinch-zoom select-none [-webkit-touch-callout:none]"
      style={{ '--ratio': width / height } as CSSProperties}
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary) return
        commitKeys()
        setCursor(null)
        event.currentTarget.setPointerCapture(event.pointerId)
        press.current = { spot: null }
        follow(event)
      }}
      onPointerMove={(event) => {
        if (event.isPrimary && (press.current || event.pointerType === 'mouse')) follow(event)
      }}
      onPointerUp={(event) => {
        if (!press.current || !event.isPrimary) return
        // What the loupe showed, because a finger often slips a little as it lifts.
        if (press.current.spot) onPick(press.current.spot)
        press.current = null
        if (event.pointerType !== 'mouse') setAim(null)
        // After a click, the arrow keys can correct it by one step.
        else across.current!.focus({ preventScroll: true })
      }}
      onPointerCancel={() => {
        if (press.current) onCancel()
        press.current = null
        setAim(null)
      }}
      onPointerLeave={() => {
        if (!press.current) setAim(null)
      }}
    >
      <img data-guide="photo" src={url} alt="Your image" decoding="sync"
        className={`checkerboard pointer-events-none size-full rounded-2xl shadow-[0_0_0_0.5px_rgb(0_0_0/0.25),0_8px_30px_rgb(0_0_0/0.18)] ${Math.max(width, height) <= 160 ? '[image-rendering:pixelated]' : ''}`} />
      <div role="group" aria-label="Place in the image"
        className={`marker focus-host ${marked ? '' : 'not-focus-within:opacity-0'}`}
        style={{ left: `${(spot.x / width) * 100}%`, top: `${(spot.y / height) * 100}%`, background: spot.hex }}
        onFocus={(event) => {
          if (event.target.matches(':focus-visible')) showAt(at)
        }}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget)) return
          commitKeys()
          setCursor(null)
          // A press on the image also takes the focus away, and shows its own place.
          if (!press.current) setAim(null)
        }}
      >
        <input {...slider} ref={across} aria-label="Across" aria-valuetext={`${code}, ${Math.round((at.x / width) * 100)}% across`}
          max={Math.ceil(width / size) - 1} value={Math.floor(at.x / size)}
          onChange={(event) => moveTo((event.target.valueAsNumber + 0.5) * size, at.y)} />
        <input {...slider} aria-label="Down" aria-valuetext={`${code}, ${Math.round((at.y / height) * 100)}% down`}
          max={Math.ceil(height / size) - 1} value={Math.floor(at.y / size)}
          onChange={(event) => moveTo(at.x, (event.target.valueAsNumber + 0.5) * size)} />
      </div>
      {aim && <Loupe pixels={pixels} aim={aim} />}
    </div>
  )
}
