import { useMemo } from 'react'
import { Link } from '../../components/Link'
import { Ramp } from '../../components/Ramp'
import { useCopy } from '../../components/copy'
import { CheckIcon, ChevronIcon, CopyIcon, CrossIcon, WarnIcon } from '../../components/icons'
import {
  checkContrast, COLOR_NAMES, formatCodes, inverse, relatedColors, shades, tints, tones,
  type ContrastResult, type Hex,
} from '../../engine'
import { contrastUrl, DEFAULT_BACKGROUND } from '../../state/link'

interface Props {
  hex: Hex
  onUse: (hex: Hex) => void
}

export function ColorScreen({ hex, onUse }: Props) {
  const copy = useCopy()
  const view = useMemo(() => {
    const related = relatedColors(hex)
    const codes = formatCodes(hex)
    const css = COLOR_NAMES.filter((color) => color.hex === hex && color.css)
    return {
      codes: [
        ['HEX', codes.hex], ['RGB', codes.rgb], ['HSL', codes.hsl], ['OKLCH', codes.oklch],
        ...css.map((color) => ['CSS name', color.css!] as const),
      ] as const,
      ramps: [['Tints', tints(hex)], ['Shades', shades(hex)], ['Tones', tones(hex)]] as const,
      neutral: related === null,
      related: [
        ...(related ? [['Complementary', related.complementary] as const] : []),
        ['Inverse', inverse(hex)] as const,
        ...(related
          ? ([
              ['Analogous −30°', related.analogous[0]], ['Analogous +30°', related.analogous[1]],
              ['Triadic 120°', related.triadic[0]], ['Triadic 240°', related.triadic[1]],
            ] as const)
          : []),
      ],
    }
  }, [hex])

  return (
    <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-x-8 lg:grid-cols-[23.5rem_minmax(0,1fr)] lg:gap-x-12">
      <ul aria-label="Codes" className="self-start divide-y divide-line rounded-3xl bg-fill px-4">
        {view.codes.map(([name, code]) => (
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

      <div className="min-w-0 space-y-6 md:col-span-2 md:row-start-2 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {view.ramps.map(([name, colors]) => <Ramp key={name} name={name} colors={colors} onUse={onUse} />)}
      </div>

      <section aria-labelledby="contrast" className="min-w-0 md:col-start-2 md:row-start-1 lg:col-start-1 lg:row-start-2">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
          <h2 id="contrast" className="font-semibold">Contrast as text</h2>
          <Link href={contrastUrl(hex, DEFAULT_BACKGROUND)} className="-mr-1 flex min-h-8 items-center gap-0.5 rounded-lg text-sm text-soft hover:text-ink">
            Check contrast<ChevronIcon className="size-[1em]" />
          </Link>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
          <ContrastTile hex={hex} background="#FFFFFF" name="On white" />
          <ContrastTile hex={hex} background="#000000" name="On black" />
        </ul>
      </section>

      <section aria-labelledby="related" className="min-w-0 md:col-span-2">
        <h2 id="related" className="mb-3 font-semibold">Related colors</h2>
        {view.neutral && <p className="mb-3 text-sm text-soft">No related hues for a neutral color</p>}
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,5.75rem),1fr))] gap-x-3 gap-y-5 md:grid-cols-6 md:gap-x-5">
          {view.related.map(([name, color]) => (
            <li key={name} className="min-w-0">
              <button type="button" title={`Use ${color}`} aria-label={`Use ${color}, ${name}`} onClick={() => onUse(color)}
                className="block aspect-5/4 w-full rounded-[1.375rem]" style={{ background: color }} />
              <p className="mt-2 text-xs font-medium">{name}</p>
              <button type="button" aria-label={`Copy ${color}`} onClick={() => copy(color)}
                className="min-h-6 rounded-md text-xs text-soft tabular-nums hover:text-ink">
                {color}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function describeContrast(result: ContrastResult): string {
  if (result.aaa) return 'Pass AAA'
  if (result.aa) return 'Pass AA'
  if (result.large) return 'Large text only'
  return 'Fail'
}

function ContrastTile({ hex, background, name }: { hex: Hex; background: Hex; name: string }) {
  const result = checkContrast(hex, background)
  const Icon = result.aa ? CheckIcon : result.large ? WarnIcon : CrossIcon
  const tone = result.aa ? 'text-pass' : result.large ? 'text-warn' : 'text-fail'
  return (
    <li>
      <div data-sample aria-hidden="true" className="flex h-28 items-end rounded-[1.375rem] px-5 py-4 text-2xl font-semibold tracking-tight ring-1 ring-black/10 ring-inset" style={{ background, color: hex }}>
        Aa
      </div>
      <p className="mt-2 flex flex-wrap gap-x-2 text-sm font-medium">
        {name} <span className="font-normal text-soft tabular-nums">{result.label}:1</span>
      </p>
      <p className={`mt-0.5 flex items-center gap-1 text-sm font-medium ${tone}`}><Icon className="size-[1.1em]" />{describeContrast(result)}</p>
    </li>
  )
}
