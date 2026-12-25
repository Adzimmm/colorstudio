import { useMemo, useRef, useState } from 'react'
import { Choice } from '../../components/Choice'
import { CONTRAST_TARGETS, contrastRatio, fixContrast, formatRatio, type Hex } from '../../engine'
import type { Pair } from './ContrastScreen'

const TARGETS = [
  { value: CONTRAST_TARGETS.large, label: '3', note: 'Large' },
  { value: CONTRAST_TARGETS.aa, label: '4.5', note: 'AA' },
  { value: CONTRAST_TARGETS.aaa, label: '7', note: 'AAA' },
]

type Side = keyof Pair
const SIDES = [{ value: 'text' as Side, label: 'Text' }, { value: 'background' as Side, label: 'Background' }]

interface Props extends Pair {
  onApply: (pair: Pair) => void
}

export function FixPanel({ text, background, onApply }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [target, setTarget] = useState<number>(CONTRAST_TARGETS.aa)
  const [side, setSide] = useState<Side>('text')

  const fix = useMemo(
    () => (side === 'text' ? fixContrast(text, background, target) : fixContrast(background, text, target)),
    [text, background, target, side],
  )
  const options = [
    ...(fix.darker ? [{ name: 'Darker', ...fix.darker }] : []),
    ...(fix.lighter ? [{ name: 'Lighter', ...fix.lighter }] : []),
  ]
  const pairWith = (hex: Hex): Pair => (side === 'text' ? { text: hex, background } : { text, background: hex })
  const place = side === 'text' ? 'on this background' : 'behind this text'

  return (
    <section aria-labelledby="fix" className="min-w-0">
      <h2 id="fix" ref={heading} tabIndex={-1} className="text-lg font-bold tracking-tight">Fix contrast</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
        <Choice legend="Target" name="target" options={TARGETS} value={target} onChange={setTarget} />
        <Choice legend="Change" name="side" options={SIDES} value={side} onChange={setSide} />
      </div>

      <p aria-live="polite" className="mt-5 text-sm empty:mt-1">
        {fix.alreadyPasses
          ? `This pair already meets ${target}:1.`
          : options.length === 0
            ? `No ${side} color can reach ${target}:1 ${place}. ${advice(text, background, target, side)}`
            : options.length === 1
              ? `No ${fix.darker ? 'lighter' : 'darker'} ${side} color can pass ${place}.`
              : ''}
      </p>

      {options.length > 0 && (
        <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
          <Sample name="Before" pair={{ text, background }} hex={side === 'text' ? text : background} />
          {options.map(({ name, hex }) => (
            <Sample key={name} name={name} pair={pairWith(hex)} hex={hex}
              onApply={() => {
                onApply(pairWith(hex))
                // The Apply button disappears once the pair passes.
                heading.current?.focus({ preventScroll: true })
              }} />
          ))}
        </ul>
      )}
    </section>
  )
}

function advice(text: Hex, background: Hex, target: number, side: Side): string {
  const other = side === 'text' ? fixContrast(background, text, target) : fixContrast(text, background, target)
  return other.darker || other.lighter
    ? `Try changing the ${side === 'text' ? 'background' : 'text'} instead.`
    : 'Try a lower target, or change both colors.'
}

function Sample({ name, pair, hex, onApply }: { name: string; pair: Pair; hex: Hex; onApply?: () => void }) {
  const ratio = contrastRatio(pair.text, pair.background)
  return (
    <li className="min-w-0">
      <h3 className="mb-2 text-xs text-soft">{name}</h3>
      <p data-sample className="flex h-24 items-end truncate rounded-[1.375rem] px-4 py-3.5 font-semibold ring-1 ring-black/10 ring-inset" style={{ color: pair.text, background: pair.background }}>Sample text</p>
      <p className="mt-2 flex flex-wrap gap-x-2 text-xs tabular-nums"><span className="font-medium">{hex}</span><span className="text-soft">{formatRatio(ratio)}:1</span></p>
      {onApply && <button type="button" aria-label={`Apply ${hex}`} onClick={onApply} className="button button-primary mt-3 w-full">Apply</button>}
    </li>
  )
}
