import { useEffect, useMemo, useRef, useState } from 'react'
import { ColorInput, NameSuggestions } from './components/ColorInput'
import { Shell } from './components/Shell'
import { CopyProvider } from './components/copy'
import type { Commit } from './components/usePickerCommit'
import type { Family, Hex } from './engine'
import { ColorHero } from './features/color/ColorHero'
import { ColorScreen } from './features/color/ColorScreen'
import { ContrastScreen, type Pair } from './features/contrast/ContrastScreen'
import { PairHero } from './features/contrast/PairHero'
import { colorTokens, pairTokens } from './features/export/tokens'
import { NameSearchField, NamesScreen } from './features/names/NamesScreen'
import { colorUrl, contrastUrl, DEFAULT_COLOR, namesUrl, navigate, readRoute, useLink, usePreview } from './state/link'

export function App() {
  const link = useLink()
  const route = useMemo(() => {
    const { pathname, search } = new URL(link, location.origin)
    return readRoute(pathname, search)
  }, [link])

  // Names has no colour of its own, so the other tabs return to the last one.
  const [lastColor, setLastColor] = useState(DEFAULT_COLOR)
  const color = route.screen === 'color' ? route.hex : route.screen === 'contrast' ? route.text : lastColor
  if (color !== lastColor) setLastColor(color)

  // When a link inside the page changes the screen, that link disappears. Keep keyboard focus nearby.
  const lastScreen = useRef(route.screen)
  useEffect(() => {
    if (lastScreen.current === route.screen) return
    lastScreen.current = route.screen
    if (document.activeElement === document.body) document.querySelector('main')?.focus({ preventScroll: true })
  }, [route.screen])

  return (
    <CopyProvider>
      <NameSuggestions />
      {route.screen === 'color' && <ColorPage link={link} committed={route.hex} invalid={route.invalid} />}
      {route.screen === 'contrast' && (
        <ContrastPage link={link} text={route.text} background={route.background} invalid={route.invalid} />
      )}
      {route.screen === 'names' && <NamesPage link={link} color={lastColor} query={route.query} family={route.family} />}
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
  useTitle(hex)

  return (
    <Shell
      screen="color" hex={hex} shareUrl={colorUrl(hex)} tokens={tokens}
      field={<ColorInput label="Color" hex={hex} glass onPreview={preview.show} onCommit={commit} />}
      hero={{ background: hex, content: <ColorHero hex={hex} /> }}
    >
      {invalid && <InvalidLink />}
      <ColorScreen hex={hex} onUse={(next) => commit(next)} />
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

/** Safari allows about 100 link updates in 10 seconds, so typing must not make one per letter. */
const TYPING_DELAY = 200

interface NamesPageProps {
  link: string
  color: Hex
  query: string
  family: Family | null
}

function NamesPage({ link, color, query, family }: NamesPageProps) {
  const [typed, setTyped] = useState({ query, link })
  // Back, Forward and the tabs change the link, and win over what was typed.
  if (typed.link !== link) setTyped({ query, link })
  useTitle('Names')

  useEffect(() => {
    if (typed.query === query) return
    const timer = setTimeout(() => navigate(namesUrl(typed.query, family), { replace: true }), TYPING_DELAY)
    return () => clearTimeout(timer)
  }, [typed.query, query, family])

  return (
    <Shell
      screen="names" hex={color} shareUrl={namesUrl(typed.query, family)}
      field={<NameSearchField query={typed.query} onQuery={(next) => setTyped({ query: next, link })} />}
    >
      <NamesScreen query={typed.query} family={family}
        onFamily={(next) => navigate(namesUrl(typed.query, next), { replace: true })} />
    </Shell>
  )
}

function InvalidLink() {
  return <p role="alert" className="mb-6 text-sm font-medium text-fail">That link has an invalid color</p>
}

function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ColorStudio`
  }, [title])
}
