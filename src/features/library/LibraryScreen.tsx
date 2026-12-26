import { memo, useDeferredValue, useId, useLayoutEffect, useMemo, useRef, type ComponentPropsWithRef } from 'react'
import { useCopy } from '../../components/copy'
import { CrossIcon, SearchIcon } from '../../components/icons'
import { refract } from '../../components/glass'
import { byTone, COLOR_NAMES, FAMILIES, labelOn, searchNames, type Family, type NamedColor, type Tone } from '../../engine'

const LABELS: Record<Family, string> = {
  red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green', teal: 'Teal',
  blue: 'Blue', purple: 'Purple', pink: 'Pink', brown: 'Brown', neutral: 'Neutral',
}

const TONE_LABELS: Record<Tone, string> = { light: 'Light', soft: 'Soft', medium: 'Medium', vivid: 'Vivid', dark: 'Dark' }

/** One clear example of each family, for its button. */
const SAMPLES: Record<Family, string> = {
  red: '#E5342C', orange: '#FF9230', yellow: '#FFD02E', green: '#35B558', teal: '#19AFB5',
  blue: '#2A7DE1', purple: '#8F4FD6', pink: '#FF7FA8', brown: '#93663F', neutral: '#8E8E93',
}
const BY_FAMILY = FAMILIES.map((id) => ({ id, tones: byTone(COLOR_NAMES.filter((color) => color.family === id)) }))
const ALL_SAMPLE = `conic-gradient(${[...FAMILIES.slice(0, 8), FAMILIES[0]].map((family) => SAMPLES[family]).join(', ')})`

/** After a reload or Back, the browser looks for the old place in the page, so the page needs its full height at once. */
const RETURNING = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type !== 'navigate'

export function NameSearchField({ query, onQuery }: { query: string; onQuery: (query: string) => void }) {
  return (
    <form role="search" className="min-w-0 flex-1"
      onSubmit={(event) => {
        event.preventDefault()
        // Closes the on-screen keyboard, which would cover the results.
        if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement | null)?.blur()
      }}>
      <div ref={refract} data-guide="search" className="glass focus-host flex h-12 items-center gap-2 rounded-full pl-4">
        <SearchIcon />
        <input
          type="search" aria-label="Search names" placeholder="Name or code" value={query}
          spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" enterKeyHint="search"
          onChange={(event) => onQuery(event.target.value)}
          className="h-full min-w-0 flex-1 appearance-none bg-transparent font-medium placeholder:font-normal placeholder:text-ink"
        />
        {query && (
          <button type="button" title="Clear search" onClick={() => onQuery('')} className="grid size-11 shrink-0 place-items-center rounded-full">
            <CrossIcon className="size-[1em]" /><span className="sr-only">Clear search</span>
          </button>
        )}
      </div>
    </form>
  )
}

interface Props {
  query: string
  family: Family | null
  onFamily: (family: Family | null) => void
}

export function LibraryScreen({ query, family, onFamily }: Props) {
  // Typing stays smooth while a long list redraws.
  const shownQuery = useDeferredValue(query)
  const result = useMemo(() => searchNames(shownQuery), [shownQuery])
  const colors = family && result.kind === 'names' ? result.colors.filter((color) => color.family === family) : result.colors
  const browsing = result.kind === 'names' && shownQuery.trim() === ''
  // Opened by a link, the first family shows at once and the rest follow.
  const all = useDeferredValue(true, RETURNING)

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-3 sm:px-6 sm:pt-8">
        <h1 className="text-2xl font-bold tracking-tight">Library</h1>
        <p aria-live="polite" className="mt-1 text-sm text-soft">
          {result.kind === 'nearest' ? `The ${colors.length} names closest to ${result.hex}` : count(colors.length, family)}
        </p>
      </div>

      {result.kind === 'names' && <FamilyPicker family={family} onFamily={onFamily} />}

      {colors.length === 0 ? (
        <p className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
          No name matches “{shownQuery.trim()}”{family && ` in ${LABELS[family]}`}. Try a shorter word, or a code like #70E6D2.
        </p>
      ) : browsing ? (
        BY_FAMILY.filter(({ id }, index) => (family ? id === family : all || index === 0))
          .map(({ id, tones }) => <FamilyWall key={id} title={LABELS[id]} tones={tones} />)
      ) : (
        <section aria-label="Results" className="pt-6"><Tiles colors={colors} /></section>
      )}

      <p className="mx-auto max-w-6xl px-4 pt-8 text-sm text-soft sm:px-6">
        Names come from CSS, the <Source href="https://xkcd.com/color/rgb/">xkcd color survey</Source> and{' '}
        <Source href="https://github.com/meodai/color-names">color-names</Source> by David Aerne (<Source href={`${import.meta.env.BASE_URL}licenses.txt`}>license</Source>).
      </p>
    </>
  )
}

const Source = (props: ComponentPropsWithRef<'a'>) => (
  <a {...props} target="_blank" rel="noreferrer" className="rounded-sm underline underline-offset-2 hover:text-ink" />
)

const count = (total: number, family: Family | null) => `${total.toLocaleString('en')} ${family ? `${family} ` : ''}${total === 1 ? 'name' : 'names'}`

function FamilyPicker({ family, onFamily }: Pick<Props, 'family' | 'onFamily'>) {
  const row = useRef<HTMLDivElement>(null)
  // A link can open with a family that is off to the side on a phone.
  useLayoutEffect(() => {
    const option = row.current!.querySelector<HTMLElement>('label:has(:checked)')!
    row.current!.scrollLeft = option.offsetLeft - (row.current!.clientWidth - option.offsetWidth) / 2
  }, [])
  const options = [{ id: null, label: 'All', sample: ALL_SAMPLE }, ...FAMILIES.map((id) => ({ id, label: LABELS[id], sample: SAMPLES[id] }))]
  return (
    <fieldset className="mx-auto max-w-6xl min-w-0 pt-4 sm:pt-6">
      <legend className="sr-only">Color family</legend>
      {/* Scrolls sideways on phones. The padding leaves room for the focus ring. */}
      <div ref={row} data-guide="families" className="relative flex [scrollbar-width:none] overflow-x-auto px-2 py-2 sm:px-3 [&::-webkit-scrollbar]:hidden">
        {options.map(({ id, label, sample }) => (
          <label key={label} className="group focus-host relative flex min-w-17 flex-[1_0_auto] flex-col items-center gap-1.5 rounded-2xl px-1.5 py-2 text-xs text-soft has-checked:font-semibold has-checked:text-ink">
            <input type="radio" name="family" className="sr-only" checked={family === id} onChange={() => onFamily(id)} />
            <span className="size-11 rounded-full ring-ink ring-offset-3 group-has-checked:ring-2" style={{ background: sample }} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** One family, split by tone, so that colours that go together are together. */
const FamilyWall = memo(({ title, tones }: { title: string; tones: (typeof BY_FAMILY)[number]['tones'] }) => {
  const id = useId()
  return (
    <section aria-labelledby={id} className="pt-6">
      <h2 id={id} className="mx-auto max-w-6xl px-4 text-lg font-bold tracking-tight sm:px-6">
        {title} <span className="text-sm font-normal tracking-normal text-soft">{tones.reduce((sum, { colors }) => sum + colors.length, 0)}</span>
      </h2>
      {tones.map(({ tone, colors }) => (
        <div key={tone}>
          <h3 className="mx-auto max-w-6xl px-4 pt-4 pb-2 text-sm font-medium sm:px-6">
            {TONE_LABELS[tone]} <span className="font-normal text-soft">{colors.length}</span>
          </h3>
          <Tiles colors={colors} />
        </div>
      ))}
    </section>
  )
})

/** Colours edge to edge, each with its own name on it. A press copies the code. */
const Tiles = memo(({ colors }: { colors: readonly NamedColor[] }) => {
  const copy = useCopy()
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,7.75rem),1fr))]">
      {colors.map(({ name, hex }, index) => (
        <li key={name} data-guide={index === 0 ? 'tile' : undefined} className="tile">
          <button type="button" aria-label={`Copy ${name} ${hex}`} onClick={() => copy(hex)} style={{ background: hex, color: labelOn(hex) }}
            className="relative flex h-full min-h-24 w-full flex-col items-start justify-end p-3 text-left ring-current/70 ring-inset hover:ring-2 focus-visible:z-10">
            <span className="text-sm leading-tight font-semibold">{name}</span>
            <span className="mt-0.5 text-xs tabular-nums">{hex}</span>
          </button>
        </li>
      ))}
    </ul>
  )
})
