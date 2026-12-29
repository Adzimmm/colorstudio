import { useMemo, useRef } from 'react'
import { Choice } from '../../components/Choice'
import { ColorInput } from '../../components/ColorInput'
import { useCopy } from '../../components/copy'
import { CheckIcon, CopyIcon, CrossIcon, PlusIcon, ShuffleIcon, SwapIcon } from '../../components/icons'
import { FAVORITES, gradientCss, MAX_GRADIENT_COLORS, MIN_GRADIENT_COLORS, nextColor, randomColors, readyMade, type Gradient, type Hex, type ReadyMade } from '../../engine'
import { WithSamples } from '../export/ExportPanel'
import { AngleSlider } from './AngleSlider'
import { paint } from './paint'

const KINDS = [{ value: 'linear', label: 'Linear' }, { value: 'radial', label: 'Radial' }, { value: 'conic', label: 'Conic' }] as const
const BLENDS = [{ value: 'smooth', label: 'Smooth' }, { value: 'classic', label: 'Classic' }] as const

interface Props {
  gradient: Gradient
  onPreview: (gradient: Gradient) => void
  onCommit: (gradient: Gradient, options?: { replace?: boolean }) => void
}

export function GradientsScreen({ gradient, onPreview, onCommit }: Props) {
  const { colors, kind, angle, smooth } = gradient
  const copy = useCopy()
  const title = useRef<HTMLHeadingElement>(null)
  const made = useMemo(() => readyMade(colors[0]!), [colors[0]])
  const css = gradientCss(gradient)

  const withColor = (index: number, hex: Hex): Gradient => ({ ...gradient, colors: colors.with(index, hex) })
  /** For buttons that can disappear when pressed, and would take the keyboard focus with them. */
  const setColors = (next: readonly Hex[]) => {
    title.current!.focus({ preventScroll: true })
    onCommit({ ...gradient, colors: next })
  }

  return (
    <>
      <h1 className="sr-only">Gradients</h1>
      <div className="grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2 md:grid-rows-[auto_auto_1fr] lg:gap-x-16">
        <section aria-labelledby="gradient-colors" className="@container min-w-0">
          <div data-guide="gradient-colors">
            <div className="mb-2 flex min-h-11 flex-wrap items-center justify-between gap-x-3">
              <h2 ref={title} id="gradient-colors" tabIndex={-1} className="font-semibold">Colors</h2>
              <button type="button" onClick={() => onCommit({ ...gradient, colors: colors.toReversed() })}
                className="-mr-3 flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-soft hover:text-ink">
                <SwapIcon />Reverse
              </button>
            </div>
            <ol className="grid grid-cols-1 gap-2 @min-[27rem]:grid-cols-2">
              {colors.map((hex, i) => (
                <li key={i} className="flex min-w-0 items-start gap-1">
                  <ColorInput label={`Color ${i + 1}`} hex={hex} alignEnd={i % 2 === 1}
                    onPreview={(next) => onPreview(withColor(i, next))} onCommit={(next, options) => onCommit(withColor(i, next), options)} />
                  {colors.length > MIN_GRADIENT_COLORS && (
                    <button type="button" title={`Remove color ${i + 1}`} onClick={() => setColors(colors.toSpliced(i, 1))}
                      className="mt-0.5 grid size-11 shrink-0 place-items-center rounded-full text-soft hover:bg-fill hover:text-ink">
                      <CrossIcon className="size-[1em]" /><span className="sr-only">Remove color {i + 1}</span>
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {colors.length < MAX_GRADIENT_COLORS && (
              <button type="button" className="button" onClick={() => {
                const next = [...colors, nextColor(colors)]
                if (next.length === MAX_GRADIENT_COLORS) setColors(next)
                else onCommit({ ...gradient, colors: next })
              }}>
                <PlusIcon />Add color
              </button>
            )}
            <button type="button" className="button" onClick={() => onCommit({ ...gradient, colors: randomColors() })}><ShuffleIcon />Random</button>
          </div>
        </section>

        <section data-guide="ready-made" aria-labelledby="ready-made" className="min-w-0 self-start md:col-start-2 md:row-span-3 md:row-start-1">
          <h2 id="ready-made" className="flex min-h-11 items-center font-semibold">Ready-made</h2>
          <ReadyList id="favorites" title="Favorites" items={FAVORITES} gradient={gradient} onCommit={onCommit} />
          <ReadyList id="yours" title="From your first color" items={made} gradient={gradient} onCommit={onCommit} />
        </section>

        <section data-guide="gradient-style" aria-labelledby="gradient-style" className="min-w-0 self-start">
          <h2 id="gradient-style" className="mb-3 font-semibold">Style</h2>
          <div className="flex flex-col gap-4">
            <Choice legend="Type" name="kind" options={KINDS} value={kind} onChange={(next) => onCommit({ ...gradient, kind: next })} />
            {kind !== 'radial' && (
              <AngleSlider angle={angle} onPreview={(next) => onPreview({ ...gradient, angle: next })}
                onCommit={(next, options) => onCommit({ ...gradient, angle: next }, options)} />
            )}
            <div>
              <Choice legend="Blend" name="blend" options={BLENDS} value={smooth ? 'smooth' : 'classic'}
                onChange={(next) => onCommit({ ...gradient, smooth: next === 'smooth' })} />
              <p className="mt-2 pl-3 text-sm text-soft">
                {smooth ? 'The colors in between stay clear.' : 'The usual CSS blend. The colors in between can look gray.'}
              </p>
            </div>
          </div>
        </section>

        <section data-guide="gradient-code" aria-labelledby="gradient-code" className="min-w-0 self-start">
          <h2 id="gradient-code" className="mb-3 font-semibold">CSS</h2>
          <pre className="rounded-3xl bg-fill p-4 font-mono text-xs break-words whitespace-pre-wrap"><code><WithSamples text={css} /></code></pre>
          {smooth && <p className="mt-2 pl-3 text-sm text-soft">The first line is for older browsers.</p>}
          <button type="button" onClick={() => copy(css, 'CSS copied')} className="button button-primary mt-4 w-full"><CopyIcon />Copy CSS</button>
        </section>
      </div>
    </>
  )
}

interface ReadyListProps extends Pick<Props, 'gradient' | 'onCommit'> {
  id: string
  title: string
  items: readonly ReadyMade[]
}

/** Shows each one in the style that is chosen now, because using it keeps that style. */
function ReadyList({ id, title, items, gradient, onCommit }: ReadyListProps) {
  return (
    <>
      <h3 id={id} className="mt-3 mb-2 text-xs text-soft first-of-type:mt-0">{title}</h3>
      <ul aria-labelledby={id} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(5.5rem,30%)),1fr))] gap-x-3 gap-y-1">
        {items.map(({ name, colors }) => {
          const current = colors.join() === gradient.colors.join()
          return (
            <li key={name}>
              <button type="button" aria-pressed={current} onClick={() => onCommit({ ...gradient, colors })} className="group w-full rounded-2xl text-sm">
                <span className="block h-16 rounded-2xl inset-ring inset-ring-black/10 transition group-active:scale-97" style={{ background: paint({ ...gradient, colors }) }} />
                <span className="flex min-h-8 items-center justify-center gap-1 font-medium">{current && <CheckIcon />}{name}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
