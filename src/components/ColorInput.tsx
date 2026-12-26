import { useId, useMemo, useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react'
import { readColor, searchNames, type Hex } from '../engine'
import { refract } from './glass'
import { Suggestions } from './Suggestions'
import type { Commit } from './useSliderCommit'
import { WheelButton } from './WheelButton'

const ERROR = 'Enter a color like #70E6D2, rgb(112, 230, 210), hsl(170, 70%, 67%) or a name like Coral'

/** Few enough to stay above the keyboard of a phone. */
const SUGGESTED = 5

interface Props {
  /** Accessible name; the wheel, if any, is called `<label> color wheel`. */
  label: string
  hex: Hex
  /** For a field that floats over colour. */
  glass?: boolean
  /** For a field on the right, so that its suggestions stay on the page. */
  alignEnd?: boolean
  /** Called while the wheel behind the circle is being dragged. Without this the circle only shows the colour. */
  onPreview?: (hex: Hex) => void
  /** Called once a colour is chosen. `replace` updates the current history entry instead of adding one. */
  onCommit: Commit
}

export function ColorInput({ label, hex, glass, alignEnd, onPreview, onCommit }: Props) {
  const [draft, setDraft] = useState<string>(hex)
  const [shownHex, setShownHex] = useState(hex)
  const [error, setError] = useState(false)
  /** Open while typing. `chosen` is the suggestion that the arrow keys are on. */
  const [typing, setTyping] = useState<{ chosen: number | null } | null>(null)
  /** True while a suggestion is being pressed. */
  const pressing = useRef(false)
  const errorId = useId()
  const listId = useId()
  const field = useRef<HTMLInputElement>(null)

  // Follow colour changes made elsewhere, such as the wheel, a swatch or Back.
  if (shownHex !== hex) {
    setShownHex(hex)
    setDraft(hex)
    setError(false)
    setTyping(null)
  }

  const colors = useMemo(() => (typing && draft.trim() ? searchNames(draft).colors.slice(0, SUGGESTED) : []), [typing, draft])
  const open = colors.length > 0
  // Enter takes the text itself where that is a colour, and otherwise the first suggestion.
  const active = !open ? -1 : typing?.chosen ?? (readColor(draft) ? -1 : 0)

  const submit = (text: string): boolean => {
    setTyping(null)
    // An emptied field is not a mistake: the colour is still there, so its code returns.
    if (!text.trim()) {
      setError(false)
      setDraft(hex)
      return true
    }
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
    if (submit(colors[active]?.hex ?? draft)) closeKeyboard()
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter') return finish(event)
    if (!open) return
    if (event.key === 'Escape') setTyping(null)
    else if (event.key === 'ArrowDown') setTyping({ chosen: (active + 1) % colors.length })
    else if (event.key === 'ArrowUp') setTyping({ chosen: active > 0 ? active - 1 : colors.length - 1 })
    else return
    event.preventDefault()
  }

  return (
    <form className="relative min-w-0 flex-1" onSubmit={finish}>
      <div ref={glass ? refract : undefined} data-guide="field"
        className={`focus-host flex h-12 items-center gap-2 rounded-full pr-3 pl-2 ${glass ? 'glass' : 'bg-fill'}`}>
        <span className="relative size-8 shrink-0 rounded-full ring-1 ring-black/45 ring-inset" style={{ background: hex }}>
          {onPreview && <WheelButton label={label} hex={hex} onPreview={onPreview} onCommit={onCommit} />}
        </span>
        <input
          ref={field} type="text" role="combobox" aria-label={label} value={draft} placeholder={hex}
          spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" enterKeyHint="done"
          aria-autocomplete="list" aria-expanded={open} aria-controls={open ? listId : undefined}
          aria-activedescendant={active < 0 ? undefined : `${listId}-${active}`}
          aria-invalid={error} aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setDraft(event.target.value)
            setError(false)
            setTyping({ chosen: null })
          }}
          onKeyDown={onKeyDown}
          onFocus={(event) => event.target.select()}
          // Safari on iOS takes the focus away before a press on a suggestion is complete.
          onBlur={() => {
            if (!pressing.current) submit(draft)
          }}
          className="h-full min-w-0 flex-1 bg-transparent font-medium tabular-nums"
        />
      </div>
      {open && (
        <Suggestions id={listId} label={`${label} suggestions`} colors={colors} active={active} alignEnd={alignEnd}
          onPress={() => {
            pressing.current = true
          }}
          onCancel={() => {
            pressing.current = false
            if (document.activeElement !== field.current) submit(draft)
          }}
          onChoose={(chosen) => {
            submit(chosen)
            closeKeyboard()
            pressing.current = false
          }} />
      )}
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
