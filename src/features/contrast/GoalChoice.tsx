import type { CSSProperties } from 'react'
import { CheckIcon, CrossIcon } from '../../components/icons'
import { CONTRAST_TARGETS } from '../../engine'

const { large, aa, aaa } = CONTRAST_TARGETS

export const GOALS = [
  { minimum: large, name: 'Headings', level: 'AA', rule: 'Headings, from 24 px, and icons need' },
  { minimum: aa, name: 'Body text', level: 'AA', rule: 'Body text needs' },
  { minimum: aaa, name: 'Extra clear', level: 'AAA', rule: 'Extra clear text, for people with low vision, needs' },
] as const

export type Goal = (typeof GOALS)[number]

interface Props {
  goal: Goal
  /** The contrast of the pair in use. Every goal shows whether it is reached. */
  ratio: number
  onChange: (goal: Goal) => void
}

/** What the text is for. The same three levels as in WCAG, named by use. */
export function GoalChoice({ goal, ratio, onChange }: Props) {
  return (
    <fieldset data-guide="goal" className="@container min-w-0">
      <legend className="mb-1 flex min-h-7 items-center pl-3 text-xs text-soft">Goal</legend>
      <div className="choice" style={{ '--count': GOALS.length, '--index': GOALS.indexOf(goal) } as CSSProperties}>
        <span className="thumb rounded-[1.2rem]" />
        {GOALS.map((option) => {
          const passes = ratio >= option.minimum
          const Icon = passes ? CheckIcon : CrossIcon
          return (
            <label key={option.name}
              className="focus-host relative flex min-h-10.5 flex-col items-center justify-center rounded-[1.2rem] px-1 text-center text-sm leading-tight has-checked:font-semibold">
              <input type="radio" name="goal" className="sr-only" checked={option === goal} onChange={() => onChange(option)} />
              {option.name}
              <span className="flex items-center gap-1 text-xs font-normal text-soft tabular-nums">
                <Icon className={`size-[1.1em] ${passes ? 'text-pass' : 'text-fail'}`} />
                <span className="sr-only">{passes ? 'Pass' : 'Fail'} </span>{option.minimum}:1
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
