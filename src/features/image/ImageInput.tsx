import type { ReactNode } from 'react'

interface Props {
  /** Accessible name. The text inside can change, for example while a file is opening. */
  label: string
  className?: string
  children: ReactNode
  onFile: (file: File) => void
}

/** The whole label opens the file picker. The input inside is only hidden from view, so the keyboard works too. */
export function ImageInput({ label, className = '', children, onFile }: Props) {
  return (
    <label className={`focus-host ${className}`}>
      <input
        type="file" accept="image/*" aria-label={label} className="sr-only"
        onChange={({ target }) => {
          const file = target.files?.[0]
          if (file) onFile(file)
          // Otherwise choosing the same file again would not count as a change.
          target.value = ''
        }}
      />
      {children}
    </label>
  )
}
