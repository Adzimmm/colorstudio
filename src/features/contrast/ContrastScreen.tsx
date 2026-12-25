import { useMemo, type ReactNode } from 'react'
import { ColorInput } from '../../components/ColorInput'
import { Link } from '../../components/Link'
import { CheckIcon, ChevronIcon, CrossIcon, SwapIcon } from '../../components/icons'
import { checkContrast, type Hex } from '../../engine'
import { colorUrl } from '../../state/link'
import { FixPanel } from './FixPanel'

export interface Pair {
  text: Hex
  background: Hex
}

interface Props extends Pair {
  onPreview: (pair: Pair) => void
  onCommit: (pair: Pair, options?: { replace?: boolean }) => void
}

export function ContrastScreen({ text, background, onPreview, onCommit }: Props) {
  const result = useMemo(() => checkContrast(text, background), [text, background])
  const levels = [
    ['Large text and UI', '3:1', result.large],
    ['Normal text, AA', '4.5:1', result.aa],
    ['Normal text, AAA', '7:1', result.aaa],
  ] as const

  return (
    <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2 lg:gap-x-16">
      <h1 className="sr-only">Contrast</h1>
      <div className="@container min-w-0">
        <div className="grid grid-cols-1 items-end gap-2 @min-[20rem]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Field name="Text" hex={text}>
            <ColorInput label="Text" hex={text}
              onPreview={(hex) => onPreview({ text: hex, background })} onCommit={(hex, options) => onCommit({ text: hex, background }, options)} />
          </Field>
          <button type="button" title="Swap" onClick={() => onCommit({ text: background, background: text })}
            className="mx-auto mb-0.5 grid size-11 place-items-center rounded-full bg-fill transition hover:bg-fill-strong active:scale-92">
            <SwapIcon /><span className="sr-only">Swap</span>
          </button>
          <Field name="Background" hex={background}>
            <ColorInput label="Background" hex={background}
              onPreview={(hex) => onPreview({ text, background: hex })} onCommit={(hex, options) => onCommit({ text, background: hex }, options)} />
          </Field>
        </div>

        <section aria-labelledby="result" className="mt-7">
          <h2 id="result" aria-live="polite" className="text-[3.25rem] leading-none font-bold tracking-[-0.04em]">{result.label}:1</h2>
          <ul className="mt-4 divide-y divide-line rounded-3xl bg-fill px-4">
            {levels.map(([name, minimum, passes]) => (
              <li key={name} className="flex min-h-12.5 flex-wrap items-center gap-x-2 py-2 text-sm">
                <span className="flex-1">{name} <span className="text-soft tabular-nums">{minimum}</span></span>
                <span className={`flex items-center gap-1 font-medium ${passes ? 'text-pass' : 'text-fail'}`}>
                  {passes ? <CheckIcon className="size-[1.1em]" /> : <CrossIcon className="size-[1.1em]" />}{passes ? 'Pass' : 'Fail'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <FixPanel text={text} background={background} onApply={onCommit} />
    </div>
  )
}

function Field({ name, hex, children }: { name: string; hex: Hex; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 pr-1 pl-3 text-xs text-soft">
        <span>{name}</span>
        <Link href={colorUrl(hex)} title="Open in Color" className="flex min-h-7 items-center rounded-lg hover:text-ink">
          Open<span className="sr-only"> {name.toLowerCase()} in Color</span><ChevronIcon className="size-[1.1em]" />
        </Link>
      </div>
      <div className="flex">{children}</div>
    </div>
  )
}
