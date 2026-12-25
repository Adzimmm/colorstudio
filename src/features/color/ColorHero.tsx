import { Link } from '../../components/Link'
import { refract } from '../../components/glass'
import { nearestNames, type Hex } from '../../engine'
import { colorUrl } from '../../state/link'

/** Says how far the nearest name is, in words. A percentage would suggest a precision that names do not have. */
function closeness(distance: number): string {
  if (distance < 0.02) return 'Almost exactly'
  if (distance < 0.045) return 'Close to'
  return 'Nearest name:'
}

/** The colour itself, with nothing on it but its code and name. */
export function ColorHero({ hex }: { hex: Hex }) {
  const { color, distance } = nearestNames(hex, 1)[0]!
  return (
    <div className="flex min-h-[min(19rem,60svh)] flex-col justify-end pt-6 pb-8 sm:min-h-[min(20.5rem,48svh)]">
      <h1 className="text-[clamp(2rem,16vw,6.5rem)] leading-none font-bold tracking-[-0.045em]">{hex}</h1>
      <p className="mt-4 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 font-medium sm:text-lg">
        {color.hex === hex ? color.name : (
          <>
            {closeness(distance)}
            <Link href={colorUrl(color.hex)} ref={refract} className="glass flex min-h-11 items-center gap-2 rounded-full py-1.5 pr-4 pl-2">
              <span className="size-7 rounded-full ring-1 ring-current/50 ring-inset" style={{ background: color.hex }} />
              {color.name}
            </Link>
          </>
        )}
      </p>
    </div>
  )
}
