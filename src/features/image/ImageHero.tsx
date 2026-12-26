import type { ComponentProps, ReactNode } from 'react'
import { ColorTitle } from '../../components/ColorTitle'
import { ImageIcon, WarnIcon } from '../../components/icons'
import type { Hex } from '../../engine'
import { ImageInput } from './ImageInput'
import { ImagePicker } from './ImagePicker'
import type { ImageStatus } from './useImageFiles'

const PROBLEMS: Partial<Record<ImageStatus, string>> = {
  failed: 'That file could not be opened. Try a JPEG, PNG or WebP image.',
  empty: 'That image is fully transparent, so it has no colors to pick.',
}

/** The heading and any problem are the same with and without an image. */
function Hero({ status, children }: { status: ImageStatus; children: ReactNode }) {
  const problem = PROBLEMS[status]
  return (
    <div className="pt-3 pb-8 sm:pt-4">
      <h1 className="sr-only">Image</h1>
      {problem && <p role="alert" className="mb-4 flex items-start gap-2 font-medium"><WarnIcon className="mt-[0.1em] size-[1.2em]" />{problem}</p>}
      {children}
    </div>
  )
}

type PickerHeroProps = Omit<ComponentProps<typeof ImagePicker>, 'marked'> & { hex: Hex; status: ImageStatus }

/** The image on the colour that is being picked from it. */
export function PickerHero({ hex, status, ...picker }: PickerHeroProps) {
  return (
    <Hero status={status}>
      <div className="flex flex-col gap-5 [--photo:min(46svh,26rem)] sm:flex-row sm:items-end sm:gap-8 sm:[--photo:min(54svh,34rem)] lg:gap-12">
        <ImagePicker key={picker.image.url} {...picker} marked={picker.spot.hex === hex} />
        <div className="min-w-0 sm:flex-[1_0_15rem] lg:flex-[1_0_21rem]">
          <ColorTitle hex={hex} heading="h2" linked={false} className="text-[clamp(2rem,13vw,3.5rem)] sm:text-[3.25rem] lg:text-[4.75rem]" />
        </div>
      </div>
    </Hero>
  )
}

/** What the screen shows before an image is chosen. */
export function ChooserHero({ status, onFile }: { status: ImageStatus; onFile: (file: File) => void }) {
  return (
    <Hero status={status}>
      <ImageInput label="Choose image" onFile={onFile}
        guide="choose" className="glass flex min-h-[min(16rem,46svh)] flex-col items-center justify-center gap-1 rounded-4xl p-6 text-center transition-transform active:scale-99 sm:min-h-[min(19rem,48svh)]">
        <ImageIcon filled={false} className="mb-2 size-12" />
        <span className="text-lg font-semibold tracking-tight">{status === 'opening' ? 'Opening…' : 'Choose image'}</span>
        <span className="hidden text-sm pointer-fine:block">or drop or paste it here</span>
      </ImageInput>
    </Hero>
  )
}
