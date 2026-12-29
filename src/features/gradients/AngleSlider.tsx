import { useId, useRef, type CSSProperties } from 'react'
import { useSliderCommit } from '../../components/useSliderCommit'

interface Props {
  angle: number
  onPreview: (angle: number) => void
  onCommit: (angle: number, options?: { replace?: boolean }) => void
}

export function AngleSlider({ angle, onPreview, onCommit }: Props) {
  const id = useId()
  const row = useRef<HTMLDivElement>(null)
  const latest = useRef(angle)
  useSliderCommit(row, () => latest.current, onCommit)

  return (
    <div className="@container">
      {/* Large text puts the slider on a line of its own. */}
      <div ref={row} className="flex flex-wrap items-center gap-x-3 pr-1 pl-3 text-sm">
        <label htmlFor={id} className="flex-1 text-soft @min-[15rem]:flex-none">Angle</label>
        <input id={id} type="range" min={0} max={360} value={angle} aria-valuetext={`${angle}°`}
          onChange={(event) => {
            latest.current = event.target.valueAsNumber
            onPreview(latest.current)
          }}
          className="slider order-last min-w-0 basis-full @min-[15rem]:order-none @min-[15rem]:flex-1 @min-[15rem]:basis-0" style={{ '--track': 'var(--color-fill-strong)', '--color': 'var(--color-white)' } as CSSProperties} />
        <span aria-hidden="true" className="w-[2.5rem] text-right font-medium tabular-nums">{angle}°</span>
      </div>
    </div>
  )
}
