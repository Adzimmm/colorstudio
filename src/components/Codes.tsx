import { useMemo } from 'react'
import { COLOR_NAMES, formatCodes, type Hex } from '../engine'
import { useCopy } from './copy'
import { CopyIcon } from './icons'

/** Every code for one colour. Pressing a code copies it. */
export function Codes({ hex }: { hex: Hex }) {
  const copy = useCopy()
  const codes = useMemo(() => {
    const { hex: code, rgb, hsl, oklch } = formatCodes(hex)
    const css = COLOR_NAMES.filter((color) => color.hex === hex && color.css)
    return [
      ['HEX', code], ['RGB', rgb], ['HSL', hsl], ['OKLCH', oklch],
      ...css.map((color) => ['CSS name', color.css!] as const),
    ] as const
  }, [hex])

  return (
    <ul aria-label="Codes" className="divide-y divide-line rounded-3xl bg-fill px-4">
      {codes.map(([name, code]) => (
        <li key={code}>
          <button type="button" onClick={() => copy(code)}
            className="flex min-h-12.5 w-full items-center gap-3 rounded-lg py-2 text-left text-sm">
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
              <span className="text-soft"><span className="sr-only">Copy </span>{name} </span>
              <span className="ml-auto min-w-0 text-right font-medium tracking-[-0.01em] wrap-anywhere tabular-nums">{code}</span>
            </span>
            <CopyIcon className="size-[1.2em] text-soft" />
          </button>
        </li>
      ))}
    </ul>
  )
}
