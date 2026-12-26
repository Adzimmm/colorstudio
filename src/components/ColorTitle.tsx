import { nearestName, type Hex } from '../engine'
import { colorUrl } from '../state/link'
import { useCopy } from './copy'
import { refract } from './glass'
import { CopyIcon } from './icons'
import { Link } from './Link'

/** Says how far the nearest name is, in words. A percentage would suggest a precision that names do not have. */
function closeness(distance: number): string {
  if (distance < 0.02) return 'Almost exactly'
  if (distance < 0.045) return 'Close to'
  return 'Nearest name:'
}

interface Props {
  hex: Hex
  heading: 'h1' | 'h2'
  /** False where opening the named colour would lose what is on screen. The name is then plain text. */
  linked?: boolean
  /** The size of the code. */
  className: string
}

/** A colour's code in large letters, which a press copies, with its nearest name below. */
export function ColorTitle({ hex, heading: Heading, linked = true, className }: Props) {
  const copy = useCopy()
  const { color, distance } = nearestName(hex)
  const exact = color.hex === hex
  const sample = (size: string) => (
    <span className={`${size} shrink-0 rounded-full ring-1 ring-current/50 ring-inset`} style={{ background: color.hex }} />
  )
  return (
    <>
      <Heading className={`leading-none font-bold tracking-[-0.045em] ${className}`}>
        <button type="button" data-guide="code" title="Copy code" onClick={() => copy(hex)} className="group relative rounded-[0.15em] tracking-[inherit]">
          {hex}
          {/* Beside the text, so that nothing moves when it shows. A finger cannot hover, so there it is always there, but quiet.
              Very large text on a small phone leaves no room for it. */}
          <CopyIcon className="absolute top-1/2 left-full ml-[0.2em] size-[max(18px,0.32em)] -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-60 max-[11rem]:hidden" />
        </button>
      </Heading>
      {linked ? (
        <p className="mt-4 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 font-medium sm:text-lg">
          {exact ? color.name : (
            <>
              {closeness(distance)}
              <Link href={colorUrl(color.hex)} ref={refract} className="glass flex min-h-11 items-center gap-2 rounded-full py-1.5 pr-4 pl-2">
                {sample('size-7')}
                {color.name}
              </Link>
            </>
          )}
        </p>
      ) : (
        <p className="mt-2 flex flex-wrap items-center gap-x-2 font-medium sm:text-lg">
          {exact ? color.name : (
            <>
              {closeness(distance)}{' '}
              <span className="flex min-w-0 items-center gap-1.5">{sample('size-[0.9em]')}{color.name}</span>
            </>
          )}
        </p>
      )}
    </>
  )
}
