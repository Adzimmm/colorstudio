import { memo, useId, useRef, useState, type SyntheticEvent } from 'react'
import { colorByName, COLOR_NAMES, parseColor, readColor, type Hex } from '../engine'
import { refract } from './glass'
import { usePickerCommit, type Commit } from './usePickerCommit'

const ERROR = 'Enter a color like #70E6D2, rgb(112, 230, 210), hsl(170, 70%, 67%) or a name like Coral'

const NAME_LIST = 'color-names'
const SORTED_NAMES = COLOR_NAMES.map((color) => color.name).toSorted()

/** The names that every ColorInput suggests while typing. Put it on the page once. */
export const NameSuggestions = memo(() => (
  <datalist id={NAME_LIST}>{SORTED_NAMES.map((name) => <option key={name} value={name} />)}</datalist>
))

interface Props {
  /** Accessible name; the picker, if any, is called `<label> picker`. */
  label: string
  hex: Hex
  /** For a field that floats over colour. */
  glass?: boolean
  /** Called while the picker is being dragged. Without this there is no picker, and the circle only shows the colour. */
  onPreview?: (hex: Hex) => void
  /** Called once a colour is chosen. `replace` updates the current history entry instead of adding one. */
  onCommit: Commit
}

export function ColorInput({ label, hex, glass, onPreview, onCommit }: Props) {
  const [draft, setDraft] = useState<string>(hex)
  const [shownHex, setShownHex] = useState(hex)
  const [error, setError] = useState(false)
  const errorId = useId()
  const field = useRef<HTMLInputElement>(null)

  // Follow colour changes made elsewhere, such as the picker, a swatch or Back.
  if (shownHex !== hex) {
    setShownHex(hex)
    setDraft(hex)
    setError(false)
  }

  const submit = (text: string): boolean => {
    const chosen = readColor(text)
    setError(!chosen)
    if (!chosen) return false
    setDraft(chosen)
    onCommit(chosen)
    return true
  }
  // Closes the on-screen keyboard, which would cover the result.
  const closeKeyboard = () => matchMedia('(pointer: coarse)').matches && field.current?.blur()
  const finish = (event: SyntheticEvent) => {
    event.preventDefault()
    if (submit(draft)) closeKeyboard()
  }

  return (
    <form className="relative min-w-0 flex-1" onSubmit={finish}>
      <div ref={glass ? refract : undefined}
        className={`focus-host flex h-12 items-center gap-2 rounded-full pr-3 pl-2 ${glass ? 'glass' : 'bg-fill'}`}>
        <span className="focus-host relative size-8 shrink-0 rounded-full ring-1 ring-black/45 ring-inset" style={{ background: hex }}>
          {onPreview && <Picker label={label} hex={hex} onPreview={onPreview} onCommit={onCommit} />}
        </span>
        <input
          ref={field} type="text" list={NAME_LIST} aria-label={label} value={draft}
          spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" enterKeyHint="done"
          aria-invalid={error} aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            const { value } = event.target
            setDraft(value)
            setError(false)
            // A name chosen from the suggestions needs no Enter. Typed letters have the type "insertText".
            const { inputType = 'insertReplacementText' } = event.nativeEvent as InputEvent
            if (inputType === 'insertReplacementText' && colorByName(value) && submit(value)) closeKeyboard()
          }}
          // Safari on iOS does not submit the form while it shows suggestions.
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) finish(event)
          }}
          onFocus={(event) => event.target.select()}
          onBlur={() => submit(draft)}
          className="h-full min-w-0 flex-1 bg-transparent font-medium tabular-nums"
        />
      </div>
      <div aria-live="polite" className={glass ? 'absolute inset-x-0 top-full z-10' : undefined}>
        {error && (
          <p id={errorId} className={`mt-2 text-sm text-fail ${glass ? 'rounded-2xl bg-white px-4 py-3 shadow-[0_0_0_0.5px_rgb(0_0_0/0.1),0_8px_24px_rgb(0_0_0/0.16)]' : ''}`}>
            {ERROR}
          </p>
        )}
      </div>
    </form>
  )
}

/** The browser's own colour picker, laid over the circle. */
function Picker({ label, hex, onPreview, onCommit }: Required<Pick<Props, 'label' | 'hex' | 'onPreview' | 'onCommit'>>) {
  const picker = useRef<HTMLInputElement>(null)
  usePickerCommit(picker, onCommit)
  return (
    <input
      ref={picker} type="color" aria-label={`${label} picker`} title="Pick a color" value={hex.toLowerCase()}
      onChange={(event) => onPreview(parseColor(event.target.value) ?? hex)}
      className="absolute inset-0 size-full cursor-pointer opacity-0"
    />
  )
}
