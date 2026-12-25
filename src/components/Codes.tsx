import { useId, useMemo } from 'react'
import { COLOR_NAMES, formatCodes, type Hex } from '../engine'
import { useCopy } from './copy'
import { CopyIcon } from './icons'

/** Every code for one colour. Pressing a code copies it. */
export function Codes({ hex }: { hex: Hex }) {
  const copy = useCopy()
  const note = useId()
  const codes = useMemo(() => {
    const { hex: code, rgb, hsl, cmyk, oklch } = formatCodes(hex)
    const css = COLOR_NAMES.filter((color) => color.hex === hex && color.css)
    return [
      ['HEX', code], ['RGB', rgb], ['HSL', hsl], ['CMYK', cmyk], ['OKLCH', oklch],
      ...css.map((color) => ['CSS name', color.css!] as const),
    ] as const
  }, [hex])

  return (
    <>
      <ul aria-label="Codes" className="divide-y divide-line rounded-3xl bg-fill px-4">
        {codes.map(([name, code], i) => (
          // Some colours have two CSS names.
          <li key={i}>
            <button type="button" onClick={() => copy(code)} aria-describedby={name === 'CMYK' ? note : undefined}
              className="flex min-h-12.5 w-full items-center gap-3 rounded-lg py-[0.3125rem] text-left text-sm">
              {/* A long code gets two even lines beside its label, or the whole width below it when the text is large. */}
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
                <span className="text-soft"><span className="sr-only">Copy </span>{name} </span>
                <span className="min-w-0 flex-[1_1_9rem] text-right font-medium tracking-[-0.01em] text-balance wrap-anywhere tabular-nums">{code}</span>
              </span>
              <CopyIcon className="size-[1.2em] text-soft" />
            </button>
          </li>
        ))}
      </ul>
      <p id={note} className="mt-2 px-4 text-xs text-soft">CMYK is an estimate. Printed colors depend on the printer and the paper.</p>
    </>
  )
}
