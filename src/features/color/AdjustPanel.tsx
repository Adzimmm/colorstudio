import { useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Commit } from '../../components/usePickerCommit'
import { mixColor, readMix, type Hex, type Mix } from '../../engine'
import { useSliderCommit } from './useSliderCommit'

interface Slider {
  key: keyof Mix
  label: string
  min: number
  max: number
  /** Colours drawn along the track. Hue changes the most, so it needs the most. */
  stops: number
  show: (value: number) => string
  /** For screen readers, where the short form is not clear. */
  say?: (value: number) => string
}

const percent = (value: number) => `${value}%`

const SLIDERS: Slider[] = [
  { key: 'hue', label: 'Hue', min: 0, max: 360, stops: 25, show: (value) => `${value}°` },
  { key: 'saturation', label: 'Saturation', min: 0, max: 100, stops: 7, show: percent },
  { key: 'lightness', label: 'Lightness', min: 0, max: 100, stops: 11, show: percent },
  {
    key: 'temperature', label: 'Temperature', min: -100, max: 100, stops: 9,
    show: (value) => (value > 0 ? `+${value}` : `${value}`.replace('-', '−')),
    say: (value) => (value === 0 ? 'Unchanged' : `${Math.abs(value)} ${value > 0 ? 'warmer' : 'cooler'}`),
  },
]

interface Props {
  hex: Hex
  onPreview: (hex: Hex) => void
  onCommit: Commit
}

/** Sliders for finding a colour by eye. Each track shows the colours that its slider would give. */
export function AdjustPanel({ hex, onPreview, onCommit }: Props) {
  const group = useRef<HTMLUListElement>(null)
  // Kept apart from the colour, because HEX rounds, and grey and black have no hue to read back.
  const [state, setState] = useState(() => ({ hex, mix: readMix(hex) }))
  // The colour was changed elsewhere, such as in the input or with Back.
  if (state.hex !== hex) setState({ hex, mix: readMix(hex) })

  const latest = useRef(hex)
  useSliderCommit(group, () => latest.current, onCommit)

  const move = (key: keyof Mix, value: number) => {
    const mix = { ...state.mix, [key]: value }
    const next = mixColor(mix)
    latest.current = next
    setState({ hex: next, mix })
    onPreview(next)
  }

  const tracks = useMemo(() => SLIDERS.map(({ key, min, max, stops }) => {
    const colors = Array.from({ length: stops }, (_, i) => {
      const position = i / (stops - 1)
      const color = mixColor({ ...state.mix, [key]: min + (max - min) * position })
      // The middle of the thumb never reaches the ends of the track.
      return `${color} calc(var(--thumb) / 2 + (100% - var(--thumb)) * ${position})`
    })
    return `linear-gradient(to right, ${colors.join(', ')})`
  }), [state.mix])

  return (
    <section aria-labelledby="adjust" className="min-w-0">
      <h2 id="adjust" className="mb-3 font-semibold">Adjust color</h2>
      <ul ref={group} className="@container rounded-3xl bg-fill px-4 py-1.5">
        {SLIDERS.map(({ key, label, min, max, show, say }, i) => {
          const value = Math.min(max, Math.round(state.mix[key]))
          return (
            <li key={key}>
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
        })}
      </ul>
    </section>
  )
}
