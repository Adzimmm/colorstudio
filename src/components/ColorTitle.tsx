import { nearestName, type Hex } from '../engine'
import { colorUrl } from '../state/link'
import { Link } from './Link'
import { refract } from './glass'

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

/** A colour's code in large letters, with its nearest name below. */
export function ColorTitle({ hex, heading: Heading, linked = true, className }: Props) {
  const { color, distance } = nearestName(hex)
  const exact = color.hex === hex
  const sample = (size: string) => (
    <span className={`${size} shrink-0 rounded-full ring-1 ring-current/50 ring-inset`} style={{ background: color.hex }} />
  )
  return (
    <>
      <Heading className={`leading-none font-bold tracking-[-0.045em] ${className}`}>{hex}</Heading>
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
