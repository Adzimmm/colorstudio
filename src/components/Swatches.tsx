import { contrastRatio, type Hex } from '../engine'
import { useCopy } from './copy'

export interface Swatch {
  label: string
  hex: Hex
}

interface Props<T extends Swatch> {
  items: readonly T[]
  /** The colour in use. When given, each colour is a choice and says whether it is this one. */
  current?: Hex
  onUse: (item: T) => void
}

/** Colours side by side. Pressing one uses it, and pressing its code copies the code. */
export function Swatches<T extends Swatch>({ items, current, onUse }: Props<T>) {
  const copy = useCopy()
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,5.75rem),1fr))] gap-x-3 gap-y-5 min-[27rem]:grid-cols-3 sm:grid-cols-6">
      {items.map((item, i) => {
        const { label, hex } = item
        // A white choice would not show on the white sheet.
        const edge = current && contrastRatio(hex, '#FFFFFF') < 1.1 ? 'inset-ring inset-ring-black/10' : ''
        return (
          // Two colours can have the same label.
          <li key={i} className="min-w-0">
            {/* The focus ring replaces every other shadow, so there the ring of the current colour is drawn again, around it. */}
            <button type="button" title={`Use ${hex}`} aria-label={`Use ${hex}, ${label}`}
              aria-pressed={current && hex === current} onClick={() => onUse(item)}
              className={`block aspect-5/4 w-full rounded-[1.375rem] ring-ink ring-offset-3 aria-pressed:ring-2 aria-pressed:focus-visible:[box-shadow:0_0_0_4px_var(--color-focus),0_0_0_5px_var(--color-white),0_0_0_7px_var(--color-ink)]! ${edge}`}
              style={{ background: hex }} />
            <p className="mt-2 text-xs font-medium">{label}</p>
            <button type="button" aria-label={`Copy ${hex}`} onClick={() => copy(hex)}
              className="min-h-6 rounded-md text-xs text-soft tabular-nums hover:text-ink">
              {hex}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
