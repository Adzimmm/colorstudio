import { ColorTitle } from '../../components/ColorTitle'
import type { Hex } from '../../engine'

/** The colour itself, with nothing on it but its code and name. */
export function ColorHero({ hex }: { hex: Hex }) {
  return (
    <div className="flex min-h-[min(19rem,60svh)] flex-col justify-end pt-6 pb-8 sm:min-h-[min(20.5rem,48svh)]">
      <ColorTitle hex={hex} heading="h1" className="text-[clamp(2rem,16vw,6.5rem)]" />
    </div>
  )
}
