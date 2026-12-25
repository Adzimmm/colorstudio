import { useState, type ReactNode } from 'react'
import type { Hex } from '../engine'
import { useCopy } from './copy'
import { refract } from './glass'

interface Props {
  /** Plural name, such as "Tints" */
  name: string
  colors: Hex[]
  onUse: (hex: Hex) => void
}

/** One strip of colour. Wide screens show every code; phones show the tapped one. */
export function Ramp({ name, colors, onUse }: Props) {
  const copy = useCopy()
  const [selected, setSelected] = useState<number | null>(null)
  /** The step under the pointer or the keyboard focus. */
  const [pointed, setPointed] = useState<number | null>(null)
  const [base, setBase] = useState(colors[0])
  if (base !== colors[0]) {
    setBase(colors[0])
    setSelected(null)
  }
  const chosen = selected === null ? undefined : colors[selected]
  const step = (i: number) => `${name} ${i + 1} of ${colors.length}`
  const swatch = 'block w-full group-first:rounded-l-2xl group-last:rounded-r-2xl focus-visible:relative focus-visible:z-20'

  return (
    <section aria-label={name}>
      <h2 className="mb-2 font-semibold">{name}</h2>

      <div className="relative hidden sm:block" onPointerLeave={() => setPointed(null)}>
        <ul className="grid grid-cols-8">
          {colors.map((hex, i) => (
            <li key={i} className="group min-w-0">
              <button
                type="button" title={`Use ${hex}`} aria-label={`Use ${hex}, ${step(i)}`} onClick={() => onUse(hex)}
                onPointerEnter={() => setPointed(i)} className={`${swatch} h-16`} style={{ background: hex }}
              />
              <button
                type="button" title={`Copy ${hex}`} aria-label={`Copy ${hex}`} onClick={() => copy(hex)}
                className="w-full rounded-full py-1.5 text-center text-xs tabular-nums text-soft hover:text-ink"
              >
                {hex.slice(1)}
              </button>
            </li>
          ))}
        </ul>
        <Lens at={pointed} count={colors.length}><div className="h-16" /></Lens>
      </div>

      <div className="sm:hidden">
        <div className="relative">
          <ul className="grid grid-cols-8">
            {colors.map((hex, i) => (
              <li key={i} className="group">
                <button
                  type="button" aria-label={`${hex}, ${step(i)}`} aria-pressed={selected === i}
                  onClick={() => setSelected(selected === i ? null : i)} className={`${swatch} h-14`} style={{ background: hex }}
                />
              </li>
            ))}
          </ul>
          <Lens at={selected} count={colors.length}><div className="h-14" /></Lens>
        </div>
        {chosen && (
          <div className="mt-3 flex items-center gap-2">
            <code className="flex-1 font-sans font-medium tabular-nums">{chosen}</code>
            <button type="button" className="button" onClick={() => copy(chosen)}>Copy</button>
            <button type="button" className="button" onClick={() => onUse(chosen)}>Use</button>
          </div>
        )}
      </div>
    </section>
  )
}

/** A clear glass ring that glides along the strip to the chosen step. `children` sets its height. */
function Lens({ at, count, children }: { at: number | null; count: number; children: ReactNode }) {
  // Remembers its last step, so it fades out in place and never glides in from an old one.
  const [last, setLast] = useState({ at, step: at ?? 0, glides: false })
  if (last.at !== at) setLast({ at, step: at ?? last.step, glides: last.at !== null && at !== null })
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute top-0 left-0 z-10 ${last.glides ? 'transition duration-400 ease-spring' : 'transition-opacity duration-150'} ${at === null ? 'opacity-0' : ''}`}
      style={{ width: `${100 / count}%`, transform: `translateX(${last.step * 100}%)` }}>
      {children}
      <div ref={refract} className="lens absolute -inset-x-1 -inset-y-1.5" />
    </div>
  )
}
