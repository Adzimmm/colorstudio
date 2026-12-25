import type { CSSProperties } from 'react'

interface ChoiceProps<T extends string | number> {
  legend: string
  name: string
  options: readonly { value: T; label: string; note?: string }[]
  value: T
  onChange: (value: T) => void
}

/** A segmented control built from radio buttons. */
export function Choice<T extends string | number>({ legend, name, options, value, onChange }: ChoiceProps<T>) {
  const index = options.findIndex((option) => option.value === value)
  return (
    <fieldset className="@container min-w-0">
      <legend className="mb-2 pl-3 text-xs text-soft">{legend}</legend>
      <div className="choice" style={{ '--count': options.length, '--index': index } as CSSProperties}>
        <span className="thumb" />
        {options.map((option) => (
          <label key={option.value}
            className="focus-host relative flex min-h-9.5 items-center justify-center gap-1 rounded-full px-1 text-center text-sm has-checked:font-semibold">
            <input type="radio" name={name} className="sr-only" checked={option.value === value} onChange={() => onChange(option.value)} />
            {option.label}{option.note && <span className="text-xs font-normal text-soft">{option.note}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
