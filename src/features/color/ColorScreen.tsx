import { useMemo, type ReactNode } from 'react'
import { Codes } from '../../components/Codes'
import { Link } from '../../components/Link'
import { Ramp } from '../../components/Ramp'
import { CheckIcon, ChevronIcon, CrossIcon, WarnIcon } from '../../components/icons'
import { checkContrast, shades, tints, tones, type ContrastResult, type Hex } from '../../engine'
import type { Commit } from '../../components/useSliderCommit'
import { contrastUrl, DEFAULT_BACKGROUND } from '../../state/link'
import { AdjustPanel } from './AdjustPanel'
import { Harmonies } from './Harmonies'

interface Props {
  hex: Hex
  /** The input for the colour, when it is not in the header. */
  field: ReactNode
  /** Called while a slider is being dragged. */
  onPreview: (hex: Hex) => void
  onCommit: Commit
}

export function ColorScreen({ hex, field, onPreview, onCommit }: Props) {
  const onUse = (next: Hex) => onCommit(next)
  const ramps = useMemo(() => [['Tints', tints(hex)], ['Shades', shades(hex)], ['Tones', tones(hex)]] as const, [hex])

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[23.5rem_minmax(0,1fr)] lg:gap-x-12">
      <div className="grid min-w-0 grid-cols-1 content-start gap-x-8 gap-y-8 md:grid-cols-2 lg:grid-cols-1">
        {field && <div className="min-w-0 md:col-span-2 lg:col-span-1">{field}</div>}
        <AdjustPanel hex={hex} onPreview={onPreview} onCommit={onCommit} />

        <div className="self-start md:max-lg:mt-8.5"><Codes hex={hex} /></div>

        <section aria-labelledby="contrast" className="min-w-0 md:col-span-2 lg:col-span-1">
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
      </div>

      <div className="min-w-0 space-y-6">
        <div data-guide="ramps" className="space-y-6">
          {ramps.map(([name, colors]) => <Ramp key={name} name={name} colors={colors} onUse={onUse} />)}
        </div>
        <Harmonies hex={hex} onUse={onUse} />
      </div>
    </div>
  )
}

function describeContrast(result: ContrastResult): string {
  if (result.aaa) return 'Very easy to read'
  if (result.aa) return 'Easy to read'
  if (result.large) return 'Large text only'
  return 'Hard to read'
}

function ContrastTile({ hex, background, name }: { hex: Hex; background: Hex; name: string }) {
  const result = checkContrast(hex, background)
  const Icon = result.aa ? CheckIcon : result.large ? WarnIcon : CrossIcon
  // Body text needs 4.5:1. Headings, from 24 px, and icons need 3:1.
  const uses = [['Body text', result.aa], ['Headings', result.large], ['Icons', result.large]] as const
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
      <ul aria-label={`${name}, good for`} className="mt-2 space-y-0.5 text-sm">
        {uses.map(([use, works]) => {
          const UseIcon = works ? CheckIcon : CrossIcon
          return (
            <li key={use} className={`flex items-center gap-1 ${works ? '' : 'text-soft'}`}>
              <UseIcon className={`size-[1.1em] ${works ? 'text-pass' : 'text-fail'}`} /><span className="sr-only">{works ? 'Yes' : 'No'}: </span>{use}
            </li>
          )
        })}
      </ul>
    </li>
  )
}
