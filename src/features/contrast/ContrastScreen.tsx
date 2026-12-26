import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Choice } from '../../components/Choice'
import { ColorInput } from '../../components/ColorInput'
import { Link } from '../../components/Link'
import { CheckIcon, ChevronIcon, CrossIcon, SwapIcon, WarnIcon } from '../../components/icons'
import {
  adjustContrast, CONTRAST_TARGETS, contrastLimits, contrastRatio, formatRatio, fromLch, toLch, type Hex, type Pair, type Side,
} from '../../engine'
import { colorUrl } from '../../state/link'
import { glide } from '../../state/transition'
import { GoalChoice, GOALS, type Goal } from './GoalChoice'
import { Lightness, type Held } from './Lightness'
import { Samples } from './Samples'

/** A second press this soon, in milliseconds, is a double click. It would undo the change before anyone has seen it. */
const DOUBLE_PRESS = 600

const SIDES = [{ value: 'text' as Side, label: 'Text' }, { value: 'background' as Side, label: 'Background' }]

interface Props extends Pair {
  onPreview: (pair: Pair) => void
  onCommit: (pair: Pair, options?: { replace?: boolean }) => void
}

const hold = (hex: Hex): Held => ({ hex, lch: toLch(hex) })
const samePair = (a: Pair, b: Pair) => a.text === b.text && a.background === b.background

export function ContrastScreen({ text, background, onPreview, onCommit }: Props) {
  const pair: Pair = { text, background }
  const [goal, setGoal] = useState<Goal>(GOALS[1])
  const [side, setSide] = useState<Side>('text')
  const [adjusted, setAdjusted] = useState<{ from: Pair; to: Pair } | null>(null)

  // Kept apart from the codes, because black and white have no hue to come back to.
  const [held, setHeld] = useState({ text: hold(text), background: hold(background) })
  // A colour was changed elsewhere, such as in a field or with Back.
  if (held.text.hex !== text || held.background.hex !== background) {
    setHeld({
      text: held.text.hex === text ? held.text : hold(text),
      background: held.background.hex === background ? held.background : hold(background),
    })
  }

  const ratio = contrastRatio(text, background)
  const passes = ratio >= goal.minimum
  const other = side === 'text' ? background : text
  const { lch } = held[side]
  const limits = useMemo(() => contrastLimits(lch, other, goal.minimum), [lch.c, lch.h, other, goal])
  const fixed = useMemo(() => {
    if (passes) return null
    const next = adjustContrast({ text: held.text.lch, background: held.background.lch }, side, goal.minimum)
    return { text: fromLch(next.text), background: fromLch(next.background), lch: next }
  }, [passes, held, side, goal])
  const undo = !fixed && adjusted && samePair(adjusted.to, pair) ? adjusted.from : null

  const lastPress = useRef(-DOUBLE_PRESS)
  const adjust = (time: number) => {
    if (time - lastPress.current < DOUBLE_PRESS) return
    lastPress.current = time
    if (undo) return glide(() => onCommit(undo))
    if (!fixed) return
    const to: Pair = { text: fixed.text, background: fixed.background }
    setAdjusted({ from: pair, to })
    setHeld({ text: { hex: to.text, lch: fixed.lch.text }, background: { hex: to.background, lch: fixed.lch.background } })
    glide(() => onCommit(to))
  }

  const [Icon, tone] = passes ? [CheckIcon, 'text-pass'] : ratio >= CONTRAST_TARGETS.large ? [WarnIcon, 'text-warn'] : [CrossIcon, 'text-fail']
  return (
    <>
      <h1 className="sr-only">Contrast</h1>
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 md:grid-cols-2 lg:gap-x-16">
        <div className="@container min-w-0">
          <div data-guide="pair" className="grid grid-cols-1 items-end gap-2 @min-[20rem]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <Field name="Text" hex={text}>
              <ColorInput label="Text" hex={text}
                onPreview={(hex) => onPreview({ text: hex, background })} onCommit={(hex, options) => onCommit({ text: hex, background }, options)} />
            </Field>
            <button type="button" title="Swap" onClick={() => onCommit({ text: background, background: text })}
              className="mx-auto mb-0.5 grid size-11 place-items-center rounded-full bg-fill transition hover:bg-fill-strong active:scale-92">
              <SwapIcon /><span className="sr-only">Swap</span>
            </button>
            <Field name="Background" hex={background}>
              <ColorInput label="Background" hex={background} alignEnd
                onPreview={(hex) => onPreview({ text, background: hex })} onCommit={(hex, options) => onCommit({ text, background: hex }, options)} />
            </Field>
          </div>
        </div>

        <GoalChoice goal={goal} ratio={ratio} onChange={setGoal} />

        <section data-guide="result" aria-labelledby="result" className="min-w-0 md:self-center">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 id="result" aria-live="polite" className="text-xl font-bold tracking-tight sm:text-2xl">
              <Icon className={`mr-1.5 -ml-1 inline size-[0.95em] align-[-0.1em] ${tone}`} />{describe(ratio, passes)}
            </h2>
            <p className="text-xl font-bold tracking-tight text-soft tabular-nums sm:text-2xl">{formatRatio(ratio)}:1</p>
          </div>
          <p className="mt-1 text-sm text-soft">{goal.rule} at least {goal.minimum}:1 (WCAG&nbsp;{goal.level}). {fixed && !limits.darker && !limits.lighter && explain(side, fixed[side] === pair[side])}</p>
          {fixed || undo ? (
            <button type="button" onClick={(event) => adjust(event.timeStamp)} className={`button mt-4 w-full ${undo ? '' : 'button-calling'}`}>
              {undo ? 'Undo' : 'Auto adjust'}
            </button>
          ) : <p className="mt-4 flex min-h-11 items-center justify-center rounded-full bg-fill px-5 text-sm text-soft">Nothing to adjust</p>}
        </section>

        <Samples minimum={goal.minimum}
          samples={fixed ? [{ name: 'Before', pair }, { name: 'After', pair: fixed }]
            : undo ? [{ name: 'Before', pair: undo }, { name: 'After', pair }] : [{ name: 'Now', pair }]} />
      </div>

      <section aria-labelledby="how" className="mt-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <div className="max-w-[36rem]">
            <h2 id="how" className="text-lg font-bold tracking-tight">How it works</h2>
            <p className="mt-1 text-sm">Text is easy to read when it is much darker or much lighter than its background. Drag the circle to see it.</p>
          </div>
          <div className="w-full sm:w-64"><Choice legend="Change" name="side" options={SIDES} value={side} onChange={setSide} /></div>
        </div>
        <div data-guide="lightness">
          <Lightness side={side} color={held[side]} other={other} limits={limits}
            onMove={(moved) => {
              setHeld({ ...held, [side]: moved })
              onPreview({ ...pair, [side]: moved.hex })
            }}
            onCommit={(hex, options) => onCommit({ ...pair, [side]: hex }, options)} />
        </div>
      </section>
    </>
  )
}

function describe(ratio: number, passes: boolean): string {
  const { large, aa, aaa } = CONTRAST_TARGETS
  if (ratio >= aaa) return 'Very easy to read'
  if (ratio >= aa) return passes ? 'Easy to read' : 'Easy, but not extra clear'
  if (ratio >= large) return passes ? 'Clear as large text' : 'Only clear when large'
  return 'Hard to read'
}

/** Why Auto adjust does not change the chosen colour alone. */
function explain(side: Side, unchanged: boolean): string {
  if (!unchanged) return 'No single change can reach that, so Auto adjust changes both colors.'
  return side === 'text'
    ? 'No text color can reach that on this background, so Auto adjust changes the background.'
    : 'No background can reach that behind this text, so Auto adjust changes the text.'
}

function Field({ name, hex, children }: { name: string; hex: Hex; children: ReactNode }) {
  return (
    <div className="@container min-w-0">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 pr-1 pl-3 text-xs text-soft">
        <span>{name}</span>
        <Link href={colorUrl(hex)} title="Open in Color" className="flex min-h-7 min-w-6 items-center justify-end rounded-lg hover:text-ink">
          <span className="sr-only @min-[9rem]:not-sr-only">Open</span><span className="sr-only"> {name.toLowerCase()} in Color</span><ChevronIcon className="size-[1.1em]" />
        </Link>
      </div>
      <div className="flex">{children}</div>
    </div>
  )
}
