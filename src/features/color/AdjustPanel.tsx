import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { Choice } from '../../components/Choice'
import type { Commit } from '../../components/usePickerCommit'
import { useSliderCommit } from '../../components/useSliderCommit'
import { fromCmyk, mixColor, readMix, toCmyk, type Cmyk, type Hex, type Mix } from '../../engine'
import { ColorWheel } from './ColorWheel'

interface Slider<T> {
  key: keyof T
  label: string
  min: number
  max: number
  /** Colours drawn along the track. Hue changes the most, so it needs the most. */
  stops: number
  show: (value: number) => string
  /** For screen readers, where the short form is not clear. */
  say?: (value: number) => string
}

interface SliderSet<T> {
  sliders: readonly Slider<T>[]
  /** The positions for a colour. */
  read: (hex: Hex) => T
  /** The colour at these positions. */
  mix: (values: T) => Hex
}

const percent = (value: number) => `${value}%`

const BASIC: SliderSet<Mix> = {
  read: readMix,
  mix: mixColor,
  sliders: [
    { key: 'hue', label: 'Hue', min: 0, max: 360, stops: 25, show: (value) => `${value}°` },
    { key: 'saturation', label: 'Saturation', min: 0, max: 100, stops: 7, show: percent },
    { key: 'lightness', label: 'Lightness', min: 0, max: 100, stops: 11, show: percent },
    {
      key: 'temperature', label: 'Temperature', min: -100, max: 100, stops: 9,
      show: (value) => (value > 0 ? `+${value}` : `${value}`.replace('-', '−')),
      say: (value) => (value === 0 ? 'Unchanged' : `${Math.abs(value)} ${value > 0 ? 'warmer' : 'cooler'}`),
    },
  ],
}

/** Each step of ink changes red, green and blue by the same amount, so the two ends make an exact track. */
const ink = (key: keyof Cmyk, label: string): Slider<Cmyk> => ({ key, label, min: 0, max: 100, stops: 2, show: percent })

const CMYK: SliderSet<Cmyk> = {
  read: toCmyk,
  mix: fromCmyk,
  sliders: [ink('c', 'Cyan'), ink('m', 'Magenta'), ink('y', 'Yellow'), ink('k', 'Black')],
}

const KINDS = [{ value: 'basic', label: 'Basic' }, { value: 'cmyk', label: 'CMYK', note: 'for print' }] as const
type Kind = (typeof KINDS)[number]['value']

interface Props {
  hex: Hex
  onPreview: (hex: Hex) => void
  onCommit: Commit
}

/** A wheel and sliders for finding a colour by eye, or by its inks. */
export function AdjustPanel({ hex, onPreview, onCommit }: Props) {
  // Without the choice of sliders, because that changes no colour.
  const group = useRef<HTMLUListElement>(null)
  const [kind, setKind] = useState<Kind>('basic')

  const latest = useRef(hex)
  useSliderCommit(group, () => latest.current, onCommit)

  const move = (next: Hex) => {
    latest.current = next
    onPreview(next)
  }

  return (
    <section aria-labelledby="adjust" className="min-w-0">
      <h2 id="adjust" className="mb-3 font-semibold">Adjust color</h2>
      <div className="rounded-3xl bg-fill px-4 pt-4 pb-2 [&_legend]:sr-only">
        <ColorWheel hex={hex} onPreview={onPreview} onCommit={onCommit} />
        <Choice legend="Sliders" name="sliders" options={KINDS} value={kind} onChange={setKind} />
        <ul ref={group} className="@container mt-2.5">
          <Sliders set={BASIC} shown={kind === 'basic'} hex={hex} onMove={move} />
          <Sliders set={CMYK} shown={kind === 'cmyk'} hex={hex} onMove={move} />
        </ul>
      </div>
    </section>
  )
}

interface SlidersProps<T> {
  set: SliderSet<T>
  /** A set that is not shown keeps its positions, for when it returns to the same colour. */
  shown: boolean
  hex: Hex
  onMove: (hex: Hex) => void
}

/** Each track shows the colours that its slider would give. */
function Sliders<T extends Record<keyof T, number>>({ set, shown, hex, onMove }: SlidersProps<T>) {
  // Kept apart from the colour, because HEX rounds, grey and black have no hue to read back, and black hides its inks.
  const [state, setState] = useState(() => ({ hex, values: set.read(hex) }))
  // The colour was changed elsewhere, such as in the input, with Back or with the other sliders.
  if (shown && state.hex !== hex) setState({ hex, values: set.read(hex) })

  const move = (key: keyof T, value: number) => {
    const values = { ...state.values, [key]: value }
    const next = set.mix(values)
    setState({ hex: next, values })
    onMove(next)
  }

  const tracks = useMemo(() => set.sliders.map(({ key, min, max, stops }) => {
    const colors = Array.from({ length: stops }, (_, i) => {
      const position = i / (stops - 1)
      const color = set.mix({ ...state.values, [key]: min + (max - min) * position })
      // The middle of the thumb never reaches the ends of the track.
      return `${color} calc(var(--thumb) / 2 + (100% - var(--thumb)) * ${position})`
    })
    return `linear-gradient(to right, ${colors.join(', ')})`
  }), [set, state.values])

  if (!shown) return null

  return set.sliders.map(({ key, label, min, max, show, say }, i) => {
    const value = Math.min(max, Math.round(state.values[key]))
    return (
      <li key={label}>
        <label className="flex flex-wrap items-center gap-x-3 text-sm">
          <span className="flex-1 text-soft @min-[19rem]:w-[5.75rem] @min-[19rem]:flex-none">{label}</span>
          <input
            type="range" min={min} max={max} value={value} aria-label={label} aria-valuetext={(say ?? show)(value)}
            onChange={(event) => move(key, event.target.valueAsNumber)}
            className="slider order-last min-w-0 basis-full @min-[19rem]:order-none @min-[19rem]:flex-1 @min-[19rem]:basis-0" style={{ '--track': tracks[i], '--color': hex } as CSSProperties}
          />
          <span aria-hidden="true" className="text-right @min-[19rem]:w-[2.75rem] font-medium tabular-nums">{show(value)}</span>
        </label>
      </li>
    )
  })
}
