import { useMemo } from 'react'
import { Codes } from '../../components/Codes'
import { Link } from '../../components/Link'
import { Swatches } from '../../components/Swatches'
import { ChevronIcon, ImageIcon } from '../../components/icons'
import { refract } from '../../components/glass'
import { nearestName, type Hex, type Spot } from '../../engine'
import { colorUrl } from '../../state/link'
import { ImageInput } from './ImageInput'
import type { ImageStatus } from './useImageFiles'

interface Props {
  palette: readonly Spot[]
  hex: Hex
  onPick: (spot: Spot) => void
}

export function ImageScreen({ palette, hex, onPick }: Props) {
  const colors = useMemo(() => palette.map((spot) => ({ ...spot, label: nearestName(spot.hex).color.name })), [palette])
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_23.5rem] lg:gap-x-12">
      <section data-guide="palette" aria-labelledby="palette" className="min-w-0 self-start">
        <h2 id="palette" className="mb-3 flex min-h-8 items-center font-semibold">Palette</h2>
        <Swatches items={colors} current={hex} onUse={onPick} />
      </section>
      <section data-guide="picked" aria-labelledby="picked" className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
          <h2 id="picked" className="font-semibold">Picked color</h2>
          <Link href={colorUrl(hex)} className="-mr-1 flex min-h-8 items-center gap-0.5 rounded-lg text-sm text-soft hover:text-ink">
            Open in Color<ChevronIcon className="size-[1em]" />
          </Link>
        </div>
        <Codes hex={hex} />
      </section>
    </div>
  )
}

export function ImageIntro() {
  return (
    <div className="max-w-[60ch] space-y-2">
      <h2 className="text-lg font-bold tracking-tight">Pick colors from an image</h2>
      <p>Open a photo, a screenshot or a logo, then press anywhere on it to pick the color there. You also get a palette of its main colors.</p>
      <p className="text-sm text-soft">Your image stays on this device.</p>
    </div>
  )
}

/** Takes the place of the color field at the top while an image is open. */
export function ChangeImage({ status, onFile }: { status: ImageStatus; onFile: (file: File) => void }) {
  return (
    <ImageInput label="Change image" onFile={onFile} className="flex flex-1 rounded-full sm:flex-none">
      <span ref={refract} className="glass flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm md:px-5 font-medium whitespace-nowrap">
        <ImageIcon filled={false} className="size-[1.35em]" />{status === 'opening' ? 'Opening…' : 'Change image'}
      </span>
    </ImageInput>
  )
}

/** Covers the window while a file is held over it, to say that it can be let go anywhere. */
export function DropNotice() {
  return (
    <div className="drop-notice glass pointer-events-none fixed inset-3 z-40 grid place-items-center rounded-4xl text-xl font-semibold tracking-tight">
      Drop to open
    </div>
  )
}
