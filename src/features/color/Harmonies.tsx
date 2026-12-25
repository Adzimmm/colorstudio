import { memo, useCallback, useEffect, useRef, type ReactNode } from 'react'
import { useCopy } from '../../components/copy'
import { inverse, monochromatic, relatedColors, toHsb, toLch, type Harmony, type Hex } from '../../engine'
import { HueWheel } from './HueWheel'
import { useWhileSeen } from './useWhileSeen'

/** Each text says where the colours are on the wheel, and then what they are good for. */
const HARMONIES: { id: Harmony; name: string; about: string }[] = [
  { id: 'complementary', name: 'Complementary', about: 'Opposite on the wheel. Good for making one thing stand out.' },
  { id: 'split', name: 'Split complementary', about: 'The two beside the opposite. Stands out too, but softer.' },
  { id: 'analogous', name: 'Analogous', about: 'Neighbors on the wheel. Good for a calm, natural look.' },
  { id: 'triadic', name: 'Triadic', about: 'Three, evenly spread. Good for a lively, balanced look.' },
  { id: 'square', name: 'Square', about: 'Four, evenly spread. Good when you need many colors.' },
  { id: 'tetradic', name: 'Tetradic', about: 'Two pairs of opposites, in a rectangle. Use one color the most.' },
]

interface Props {
  hex: Hex
  onUse: (hex: Hex) => void
}

export function Harmonies({ hex, onUse }: Props) {
  const section = useRef<HTMLElement>(null)
  const shown = useWhileSeen(section, hex)
  const latest = useRef(onUse)
  useEffect(() => {
    latest.current = onUse
  })
  const use = useCallback((next: Hex) => latest.current(next), [])
  return (
    <section ref={section} aria-labelledby="related" className="@container min-w-0 pt-3">
      <h2 id="related" className="font-semibold">Related colors</h2>
      <Palettes hex={shown} onUse={use} />
    </section>
  )
}

/** Complete palettes that belong to one colour, each with a picture of where its colours are on the hue wheel. */
const Palettes = memo(function Palettes({ hex, onUse }: Props) {
  const related = relatedColors(hex)
  const mono = monochromatic(hex)
  const { hue } = toHsb(hex)
  return (
    <>
      <p className="mt-0.5 mb-3 text-sm text-soft">
        {related
          ? 'Colors that go well together, by where they sit on the color wheel. The large dot is your color.'
          : 'No related hues for a neutral color. Black, white and gray sit in the middle of the color wheel.'}
      </p>
      <ul className="grid grid-cols-1 gap-3 @min-[34rem]:grid-cols-2">
        {related && HARMONIES.map(({ id, name, about }) => (
          <Card key={id} name={name} about={about} picture={<HueWheel harmony={id} hue={hue} colors={related[id]} />}>
            <Strip name={name} colors={related[id]} main={hex} onUse={onUse} />
          </Card>
        ))}
        <Card name="Monochromatic" about="One color, from light to dark. The easiest to get right." className="col-span-full"
          picture={related && <HueWheel harmony="monochromatic" hue={hue} colors={[hex, ...mono.filter((color) => color !== hex)]} />}>
          <Strip name="Monochromatic" colors={mono} main={hex} onUse={onUse} />
        </Card>
      </ul>
      <Inverse hex={inverse(hex)} onUse={onUse} />
    </>
  )
})

interface AboutProps {
  name: string
  about: string
  picture: ReactNode
}

/** A picture with a name and a few words beside it, or below it where text is large. */
function About({ name, about, picture }: AboutProps) {
  return (
    <div className="flex flex-col gap-x-4 gap-y-3 @min-[14rem]:flex-row @min-[14rem]:items-center">
      {picture}
      <div className="min-w-0">
        <h3 className="text-sm font-semibold">{name}</h3>
        <p className="mt-0.5 text-sm text-soft">{about}</p>
      </div>
    </div>
  )
}

function Card({ className = '', children, ...about }: AboutProps & { className?: string; children: ReactNode }) {
  return (
    <li className={`@container flex flex-col justify-between gap-3 rounded-3xl bg-fill px-4 pt-4 pb-2.5 ${className}`}>
      <About {...about} />
      {children}
    </li>
  )
}

/** The ring that marks the main colour, like the large dot on the wheel. */
const RING = 'before:absolute before:inset-0 before:m-auto before:size-4 before:rounded-full before:border-2 before:border-white before:shadow-[0_0_0_1px_rgb(0_0_0/0.45),inset_0_0_0_1px_rgb(0_0_0/0.25)]'

interface StripProps {
  name: string
  colors: readonly Hex[]
  main: Hex
  onUse: (hex: Hex) => void
}

/** Lighter colours than this would fade into the card. */
const PALE = 0.94

/** The colours of one palette side by side. Pressing one uses it, and pressing its code copies the code. */
function Strip({ name, colors, main, onUse }: StripProps) {
  const edge = colors.some((color) => toLch(color).l > PALE) ? 'inset-ring inset-ring-black/10' : ''
  const shape = `relative block h-14 w-full group-first:rounded-l-2xl group-last:rounded-r-2xl @max-[15rem]:rounded-xl ${RING} ${edge}`
  return (
    // Large text on a phone makes the colours wrap. They are then separate tiles.
    <ul className={`grid grid-cols-[repeat(auto-fit,minmax(min(100%,3rem),1fr))] text-xs @max-[15rem]:gap-1 ${colors.length > 4 ? '@max-[18rem]:text-2xs' : ''}`}>
      {colors.map((hex, i) => (
        <li key={i} className="group min-w-0">
          {hex === main ? (
            <div className={shape} style={{ background: hex }}><span className="sr-only">Your color</span></div>
          ) : (
            // Pointing at a colour shows where the ring would go.
            <button type="button" title={`Use ${hex}`} aria-label={`Use ${hex}, ${name}${colors.length > 2 ? ` ${i + 1} of ${colors.length}` : ''}`}
              onClick={() => onUse(hex)} className={`${shape} before:opacity-0 hover:before:opacity-100 focus-visible:z-20`} style={{ background: hex }} />
          )}
          <Code hex={hex} />
        </li>
      ))}
    </ul>
  )
}

/** Has a size of its own, so that a new code does not make the browser lay out the whole page again. */
function Code({ hex }: { hex: Hex }) {
  const copy = useCopy()
  return (
    <button type="button" title={`Copy ${hex}`} aria-label={`Copy ${hex}`} onClick={() => copy(hex)}
      className="block h-[calc(1lh+0.75rem)] w-full rounded-full text-center text-soft tabular-nums contain-layout contain-size hover:text-ink">
      {hex.slice(1)}
    </button>
  )
}

/** Not a harmony, so it has no wheel and no card. */
function Inverse({ hex, onUse }: Props) {
  return (
    <div className="@container mt-5 px-4">
      <About name="Inverse" about="Your color as a photo negative: 255 minus each RGB value. Unlike complementary, it turns light colors dark."
        picture={
          <div className="w-24 shrink-0 text-xs">
            <button type="button" title={`Use ${hex}`} aria-label={`Use ${hex}, Inverse`} onClick={() => onUse(hex)}
              className="block h-14 w-full rounded-2xl inset-ring inset-ring-black/10" style={{ background: hex }} />
            <Code hex={hex} />
          </div>
        } />
    </div>
  )
}
