import type { Hex, NamedColor } from '../engine'

interface Props {
  /** The option at index `i` has the id `<id>-<i>`. */
  id: string
  label: string
  colors: readonly NamedColor[]
  /** Which one Enter would choose, or -1. */
  active: number
  /** For a field at the right edge of a phone, where the list is wider than the field. */
  alignEnd?: boolean
  onChoose: (hex: Hex) => void
  /** A finger or mouse goes down on the list. */
  onPress: () => void
  /** The press became a scroll or was beside the names, so it chooses nothing. */
  onCancel: () => void
}

/** Names below a colour field, each with its colour. The field keeps the focus and handles the keys. */
export function Suggestions({ id, label, colors, active, alignEnd, onChoose, onPress, onCancel }: Props) {
  return (
    <ul id={id} role="listbox" aria-label={label}
      onPointerDown={onPress} onPointerCancel={onCancel}
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
      // Keeps the focus in the field.
      onMouseDown={(event) => event.preventDefault()}
      className={`absolute top-full z-20 mt-2 w-full min-w-60 rounded-3xl bg-white p-1.5 text-ink shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_8px_28px_rgb(0_0_0/0.18)] ${alignEnd ? 'right-0' : 'left-0'}`}>
      {colors.map(({ name, hex }, i) => (
        <li key={name} id={`${id}-${i}`} role="option" aria-selected={i === active} onClick={() => onChoose(hex)}
          className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-2 text-sm ${i === active ? 'bg-fill-strong' : 'hover:bg-fill'}`}>
          <span className="size-7 shrink-0 rounded-full inset-ring inset-ring-black/15" style={{ background: hex }} />
          <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
          <span className="text-xs text-soft tabular-nums">{hex}</span>
        </li>
      ))}
    </ul>
  )
}
