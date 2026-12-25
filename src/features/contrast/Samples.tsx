import { CheckIcon, CrossIcon } from '../../components/icons'
import { CONTRAST_TARGETS, contrastRatio, formatRatio, type Pair } from '../../engine'

export interface Sample {
  name: string
  pair: Pair
}

interface Props {
  samples: Sample[]
  /** The ratio to reach. */
  minimum: number
}

/** The same words in each pair, side by side. One sample alone takes all the room, so nothing below it moves. */
export function Samples({ samples, minimum }: Props) {
  // The lowest ratio is only enough for large letters, so it is judged on those.
  const size = minimum === CONTRAST_TARGETS.large ? 'text-xl leading-[1.15] tracking-tight' : 'text-base'
  return (
    <ul className="grid auto-cols-[minmax(0,1fr)] grid-flow-col gap-3">
      {samples.map(({ name, pair }) => {
        const ratio = contrastRatio(pair.text, pair.background)
        const passes = ratio >= minimum
        const Icon = passes ? CheckIcon : CrossIcon
        return (
          <li key={name} className="min-w-0">
            <h3 className="mb-1 flex min-h-7 items-center pl-3 text-xs text-soft">{name}</h3>
            <p data-sample className={`flex min-h-24 items-end rounded-[1.375rem] px-4 py-3.5 font-semibold ring-1 ring-black/10 ring-inset ${size}`}
              style={{ color: pair.text, background: pair.background }}>
              Sample text
            </p>
            <p className="mt-2 flex flex-wrap gap-x-2 pl-3 text-xs tabular-nums">
              <span className={`flex items-center gap-1 font-medium ${passes ? 'text-pass' : 'text-fail'}`}>
                <Icon className="size-[1.1em]" /><span className="sr-only">{passes ? 'Pass' : 'Fail'} </span>{formatRatio(ratio)}:1
              </span>
              <span className="text-soft">{pair.text} on {pair.background}</span>
            </p>
          </li>
        )
      })}
    </ul>
  )
}
