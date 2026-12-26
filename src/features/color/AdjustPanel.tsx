import { useRef, useState } from 'react'
import { Choice } from '../../components/Choice'
import { ColorWheel } from '../../components/ColorWheel'
import { BASIC, percent, Sliders, type Slider, type SliderSet } from '../../components/Sliders'
import { useSliderCommit, type Commit } from '../../components/useSliderCommit'
import { fromCmyk, toCmyk, type Cmyk, type Hex } from '../../engine'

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
    <section data-guide="adjust" aria-labelledby="adjust" className="min-w-0">
      <h2 id="adjust" className="mb-3 font-semibold">Adjust color</h2>
      <div className="rounded-3xl bg-fill px-4 pt-4 pb-2 [&_legend]:sr-only">
        <div className="mb-4"><ColorWheel hex={hex} onPreview={onPreview} onCommit={onCommit} /></div>
        <Choice legend="Sliders" name="sliders" options={KINDS} value={kind} onChange={setKind} />
        <ul ref={group} className="@container mt-2.5">
          <Sliders set={BASIC} shown={kind === 'basic'} hex={hex} onMove={move} />
          <Sliders set={CMYK} shown={kind === 'cmyk'} hex={hex} onMove={move} />
        </ul>
      </div>
    </section>
  )
}
