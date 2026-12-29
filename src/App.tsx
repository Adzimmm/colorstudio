import { Activity, memo, useEffect, useMemo, useRef, useState } from 'react'
import { ColorInput } from './components/ColorInput'
import { Shell } from './components/Shell'
import { CopyProvider } from './components/copy'
import { usePhone } from './components/usePhone'
import type { Commit } from './components/useSliderCommit'
import { gradientTop, toLch, type Family, type Gradient, type Hex, type Pair, type Spot } from './engine'
import { ColorHero } from './features/color/ColorHero'
import { ColorScreen } from './features/color/ColorScreen'
import { ContrastScreen } from './features/contrast/ContrastScreen'
import { PairHero } from './features/contrast/PairHero'
import { colorTokens, imageTokens, pairTokens } from './features/export/tokens'
import { GradientsScreen } from './features/gradients/GradientsScreen'
import { paint } from './features/gradients/paint'
import { ChooserHero, PickerHero } from './features/image/ImageHero'
import { ChangeImage, DropNotice, ImageIntro, ImageScreen } from './features/image/ImageScreen'
import type { OpenedImage } from './features/image/openImage'
import { useImageFiles } from './features/image/useImageFiles'
import { NameSearchField, LibraryScreen } from './features/library/LibraryScreen'
import { colorUrl, contrastUrl, DEFAULT_COLOR, gradientsUrl, imageUrl, libraryUrl, navigate, readRoute, useLink, usePreview } from './state/link'
import { animate } from './state/transition'

export function App() {
  const link = useLink()
  const route = useMemo(() => {
    const { pathname, search } = new URL(link, location.origin)
    return readRoute(pathname, search)
  }, [link])

  // Library has no colour of its own, so the other tabs return to the last one.
  const [lastColor, setLastColor] = useState(DEFAULT_COLOR)
  const color = route.screen === 'library' ? lastColor : route.screen === 'contrast' ? route.text
    : route.screen === 'gradients' ? route.gradient.colors[0]! : route.hex
  if (color !== lastColor) setLastColor(color)

  // Kept here, so the image is still open after a visit to another screen.
  const [picture, setPicture] = useState<Picture | null>(null)

  // What was pressed to change the page often disappears with it, or hides with the Library. Keep keyboard focus nearby.
  const view = route.screen === 'image' ? picture?.image : route.screen
  const lastView = useRef(view)
  useEffect(() => {
    if (lastView.current === view) return
    lastView.current = view
    const focused = document.activeElement
    if (!focused || focused === document.body || focused.getClientRects().length === 0) {
      document.querySelector('main')?.focus({ preventScroll: true })
    }
  }, [view])

  return (
    <CopyProvider>
      {route.screen === 'color' && <ColorPage link={link} committed={route.hex} invalid={route.invalid} />}
      {route.screen === 'contrast' && (
        <ContrastPage link={link} text={route.text} background={route.background} invalid={route.invalid} />
      )}
      {route.screen === 'image' && (
        <ImagePage link={link} committed={route.hex} invalid={route.invalid} picture={picture} onPicture={setPicture} />
      )}
      {route.screen === 'gradients' && <GradientsPage link={link} committed={route.gradient} invalid={route.invalid} />}
      {/* Made ready in spare time, because thousands of names take a moment. Last, so that the first <main> is the one in view. */}
      <Activity mode={route.screen === 'library' ? 'visible' : 'hidden'}>
        {route.screen === 'library'
          ? <LibraryPage link={link} color={lastColor} query={route.query} family={route.family} />
          : <LibraryPage link={libraryUrl()} color={DEFAULT_COLOR} query="" family={null} />}
      </Activity>
    </CopyProvider>
  )
}

function ColorPage({ link, committed, invalid }: { link: string; committed: Hex; invalid: boolean }) {
  const preview = usePreview<Hex>(link)
  const hex = preview.value ?? committed
  const commit: Commit = (next, options) => {
    preview.clear()
    navigate(colorUrl(next), options)
  }
  const tokens = useMemo(() => colorTokens(hex), [hex])
  // On phones it stays in reach at the top. Elsewhere it belongs with the sliders.
  const inHeader = usePhone()
  const field = <ColorInput label="Color" hex={hex} glass={inHeader} onCommit={commit} />
  useTitle(hex)

  return (
    <Shell
      screen="color" hex={hex} shareUrl={colorUrl(hex)} tokens={tokens} field={inHeader && field}
      hero={{ background: hex, content: <ColorHero hex={hex} /> }}
    >
      {invalid && <InvalidLink />}
      <ColorScreen hex={hex} field={!inHeader && field} onPreview={preview.show} onCommit={commit} />
    </Shell>
  )
}

function ContrastPage({ link, invalid, ...committed }: Pair & { link: string; invalid: boolean }) {
  const preview = usePreview<Pair>(link)
  const { text, background } = preview.value ?? committed
  const tokens = useMemo(() => pairTokens(text, background), [text, background])
  useTitle(`${text} on ${background}`)

  return (
    <Shell
      screen="contrast" hex={text} shareUrl={contrastUrl(text, background)} tokens={tokens}
      hero={{ background, content: <PairHero text={text} background={background} /> }}
    >
      {invalid && <InvalidLink />}
      <ContrastScreen
        text={text} background={background} onPreview={preview.show}
        onCommit={(pair, options) => {
          preview.clear()
          navigate(contrastUrl(pair.text, pair.background), options)
        }}
      />
    </Shell>
  )
}

/** An open image, and the place in it that was picked last. */
interface Picture {
  image: OpenedImage
  spot: Spot
}

interface ImagePageProps {
  link: string
  committed: Hex
  invalid: boolean
  picture: Picture | null
  onPicture: (picture: Picture) => void
}

function ImagePage({ link, committed, invalid, picture, onPicture }: ImagePageProps) {
  const preview = usePreview<Spot>(link)
  const hex = preview.value?.hex ?? committed
  const image = picture?.image
  const tokens = useMemo(() => image && imageTokens(hex, image.palette.map((spot) => spot.hex)), [hex, image])
  useTitle('Image')

  // Never adds a history entry, so Back leaves the screen and not one colour at a time.
  const pick = (from: OpenedImage, spot: Spot) => {
    preview.clear()
    onPicture({ image: from, spot })
    navigate(imageUrl(spot.hex), { replace: true })
  }
  const files = useImageFiles((opened) => animate(() => {
    if (image) URL.revokeObjectURL(image.url)
    // The most colourful one, because the largest area is often a plain background.
    pick(opened, opened.palette.reduce((best, spot) => (toLch(spot.hex).c > toLch(best.hex).c ? spot : best)))
    window.scrollTo(0, 0)
  }))

  return (
    <>
      <Shell
        screen="image" guide={picture ? 'picture' : 'image'} hex={hex} url={imageUrl(hex)} shareUrl={picture ? colorUrl(hex) : imageUrl(hex)} tokens={tokens}
        field={picture && <ChangeImage status={files.status} onFile={files.open} />}
        hero={{
          background: hex,
          content: picture ? (
            <PickerHero
              image={picture.image} spot={preview.value ?? picture.spot} hex={hex} status={files.status}
              onPreview={preview.show} onPick={(spot) => pick(picture.image, spot)} onCancel={preview.clear}
            />
          ) : <ChooserHero status={files.status} onFile={files.open} />,
        }}
      >
        {invalid && <InvalidLink />}
        {picture ? <ImageScreen palette={picture.image.palette} hex={hex} onPick={(spot) => pick(picture.image, spot)} /> : <ImageIntro />}
      </Shell>
      {files.dropping && <DropNotice />}
      <p role="status" className="sr-only">{files.status === 'opening' ? 'Opening' : picture && 'Image opened'}</p>
    </>
  )
}

function GradientsPage({ link, committed, invalid }: { link: string; committed: Gradient; invalid: boolean }) {
  const preview = usePreview<Gradient>(link)
  const gradient = preview.value ?? committed
  useTitle('Gradients')

  return (
    <Shell
      screen="gradients" hex={gradient.colors[0]!} shareUrl={gradientsUrl(gradient)}
      hero={{
        background: gradientTop(gradient), image: paint(gradient),
        content: <div role="img" aria-label="Preview of the gradient" className="min-h-[min(15rem,40svh)] sm:min-h-[min(18rem,44svh)]" />,
      }}
    >
      {invalid && <InvalidLink />}
      <GradientsScreen gradient={gradient} onPreview={preview.show}
        onCommit={(next, options) => {
          preview.clear()
          navigate(gradientsUrl(next), options)
        }} />
    </Shell>
  )
}

/** Safari allows about 100 link updates in 10 seconds, so typing must not make one per letter. */
const TYPING_DELAY = 200

interface LibraryPageProps {
  link: string
  color: Hex
  query: string
  family: Family | null
}

const LibraryPage = memo(({ link, color, query, family }: LibraryPageProps) => {
  const [typed, setTyped] = useState({ query, link })
  // Back, Forward and the tabs change the link, and win over what was typed.
  if (typed.link !== link) setTyped({ query, link })
  useTitle('Library')

  useEffect(() => {
    if (typed.query === query) return
    const timer = setTimeout(() => navigate(libraryUrl(typed.query, family), { replace: true }), TYPING_DELAY)
    return () => clearTimeout(timer)
  }, [typed.query, query, family])

  // At the bottom it would be under the tabs and the keyboard of a phone.
  const inHeader = usePhone()
  const field = (
    <NameSearchField query={typed.query} onQuery={(next) => {
      setTyped({ query: next, link })
      // The field is also in reach far down the list, but the results start at the top.
      window.scrollTo(0, 0)
    }} />
  )

  return (
    <Shell
      screen="library" hex={color} shareUrl={libraryUrl(typed.query, family)}
      field={inHeader && field} dock={!inHeader && field}
    >
      <LibraryScreen query={typed.query} family={family}
        onFamily={(next) => navigate(libraryUrl(typed.query, next), { replace: true })} />
    </Shell>
  )
})

function InvalidLink() {
  return <p role="alert" className="mb-6 text-sm font-medium text-fail">That link has an invalid color</p>
}

function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ColorStudio`
  }, [title])
}
