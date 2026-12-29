import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { labelOn, startGradient, type Hex } from '../engine'
import { ExportPanel } from '../features/export/ExportPanel'
import type { TokenGroup } from '../features/export/tokens'
import { openGuide, useGuide, type GuideId } from '../state/guide'
import { colorUrl, contrastUrl, DEFAULT_BACKGROUND, gradientsUrl, imageUrl, libraryUrl, type Screen } from '../state/link'
import { Link } from './Link'
import { Dock } from './Dock'
import { Guide } from './Guide'
import { useCopy } from './copy'
import { refract } from './glass'
import {
  BookIcon, CheckIcon, ChevronIcon, CodeIcon, ContrastIcon, CupIcon, DropIcon, DropperIcon, GradientIcon, HelpIcon, ImageIcon, LinkIcon, MenuIcon, ToolsIcon,
} from './icons'

interface Props {
  screen: Screen
  /** The guide for what is on screen, when the screen has more than one. */
  guide?: GuideId
  /** The colour carried over when changing screen. */
  hex: Hex
  /** The path and query to share. */
  shareUrl: string
  /** The path and query of this screen itself, when that is not what is shared. */
  url?: string
  /** The main input of the screen, shown between the tabs and the actions. */
  field?: ReactNode
  /** A field that floats at the bottom instead. */
  dock?: ReactNode
  /** What the Export panel offers on this screen. */
  tokens?: TokenGroup[]
  /** Fills the top of the screen with a colour. The white sheet below slides over it. */
  hero?: {
    background: Hex
    /** A CSS gradient that covers the background. That is then the colour at its top edge. */
    image?: string
    content: ReactNode
  }
  children: ReactNode
}

/** The round corners of the sheet, in pixels. They lie over the end of the hero. */
const CORNER = 32

export function Shell({ screen, guide = screen, hex, shareUrl, url = shareUrl, field, dock, tokens, hero, children }: Props) {
  const copy = useCopy()
  const [exporting, setExporting] = useState(false)
  const guiding = useGuide(guide)
  const header = useRef<HTMLElement>(null)
  const menuId = useId()
  const heroBox = useRef<HTMLDivElement>(null)
  const sheetBox = useRef<HTMLDivElement>(null)
  /** Where the top edge of the white sheet is, compared with the header. */
  const [sheet, setSheet] = useState<'below' | 'behind' | 'above'>('below')

  // The header grows when large text wraps, and other parts are placed by its height.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      document.documentElement.style.setProperty('--header', `${entry!.borderBoxSize[0]!.blockSize}px`)
    })
    observer.observe(header.current!)
    return () => observer.disconnect()
  }, [])

  const hasHero = hero !== undefined
  useLayoutEffect(() => {
    if (!hasHero) return
    const colored = heroBox.current!
    const check = () => {
      const { top } = sheetBox.current!.getBoundingClientRect()
      setSheet(top > header.current!.offsetHeight - 1 ? 'below' : top > 1 - CORNER ? 'behind' : 'above')
    }
    // Not an IntersectionObserver: Safari on iOS does not call one when a page gets shorter and moves by itself.
    const observer = new ResizeObserver(() => {
      colored.style.setProperty('--height', `${colored.offsetHeight}px`)
      check()
    })
    observer.observe(document.body)
    observer.observe(colored)
    window.addEventListener('scroll', check, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', check)
    }
  }, [hasHero])

  /** The hero stays in place below the sheet, so the browser cannot tell that it has to scroll. */
  const uncover = ({ target }: FocusEvent) => {
    const hidden = target.getBoundingClientRect().bottom + 32 - sheetBox.current!.getBoundingClientRect().top
    if (hidden > 0 && target.matches(':focus-visible')) window.scrollBy(0, -hidden)
  }

  // Over a gradient no single text colour is safe, so there the glass keeps its own.
  const scheme = hero && !hero.image && (labelOn(hero.background) === '#FFFFFF' ? 'dark' : 'light')
  const covered = !hero || sheet === 'above'
  const topColor = covered ? '#FFFFFF' : hero.background
  useThemeColor(topColor)

  const coffeeId = useId()
  const tabs = <Tabs screen={screen} hex={hex} url={url} />

  return (
    <>
      <header ref={header} data-over={(sheet === 'below' && scheme) || undefined} className="screen-header pointer-events-none sticky top-0 z-20">
        <div className={`scroll-edge ${covered ? '' : 'opacity-0'}`} />
        {/* The two sides share the space that is left, so the tabs stay in the middle on every screen. */}
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-end gap-2 px-4 pt-3 pb-2 sm:flex-nowrap sm:px-6 md:gap-3">
          <div className={`flex flex-[1_1_10rem] gap-3 sm:flex-[1_0_0%] ${field ? 'min-w-0 sm:min-w-38 lg:min-w-50' : 'max-sm:hidden'}`}>
            <div ref={refract} className="glass pointer-events-auto hidden h-12 min-w-12 items-center justify-center gap-2 rounded-full font-semibold tracking-tight lg:flex xl:px-4">
              <DropperIcon className="size-[1.4em]" /><span className="sr-only xl:not-sr-only">ColorStudio</span>
            </div>
            {field && <div className="pointer-events-auto flex min-w-0 flex-1 sm:max-w-xs">{field}</div>}
          </div>
          <div ref={refract} data-guide="screens" className="glass pointer-events-auto hidden h-12 items-center rounded-full sm:flex">{tabs}</div>
          <div className="flex justify-end gap-2 sm:flex-[1_0_0%] md:gap-3">
            <div ref={refract} className="glass pointer-events-auto flex h-12 rounded-full">
              <button type="button" title="Buy me a coffee" aria-label="Buy me a coffee" popoverTarget={coffeeId} className={ACTION}>
                <CupIcon className="size-[1.35em]" /><span className="hidden xl:inline">Buy me a coffee</span>
              </button>
            </div>
            <div ref={refract} data-guide="menu" className="glass pointer-events-auto flex h-12 rounded-full">
              <button type="button" title="Menu" popoverTarget={menuId} className={ACTION}>
                <MenuIcon className="size-[1.35em]" /><span className="sr-only">Menu</span>
              </button>
            </div>
          </div>
          <Coffee id={coffeeId} />
          {/* The browser opens and closes it, also with Escape or a press elsewhere, and returns the focus. */}
          <div id={menuId} popover="auto" className="menu header-menu">
            {tokens && <MenuItem label="Export" icon={<CodeIcon />} opensDialog onClick={() => setExporting(true)} />}
            <MenuItem label="Copy link" icon={<LinkIcon />} onClick={() => copy(location.origin + shareUrl, 'Link copied')} />
            <MenuItem label="Show guide" icon={<HelpIcon />} opensDialog onClick={() => openGuide(guide)} />
          </div>
        </div>
      </header>

      <div key={topColor} aria-hidden="true" className="status-bar" style={{ backgroundColor: topColor }} />

      {/* Before the page itself, so the keyboard reaches it without passing everything it searches. */}
      {dock && <Dock>{dock}</Dock>}

      {/* The sheet always reaches the bottom of the window, so its lower edge is never in view. */}
      <main tabIndex={-1} className="flex min-h-[calc(100dvh-var(--header))] flex-col outline-none">
        {hero ? (
          <>
            <div ref={heroBox} onFocus={uncover} className="hero" data-over={scheme || undefined} style={{ background: hero.image ?? hero.background, color: labelOn(hero.background) }}>
              <div className="mx-auto max-w-6xl px-4 pt-(--header) pb-8 sm:px-6">{hero.content}</div>
            </div>
            <div ref={sheetBox} className="sheet relative z-10 -mt-8 grow rounded-t-[32px] bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_-6px_24px_rgb(0_0_0/0.06)]">
              <div className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-16">{children}<Footer /></div>
            </div>
          </>
        ) : (
          <div className="pb-28 sm:pb-[calc(4rem+var(--dock,0px))]">{children}<div className="mx-auto max-w-6xl px-4 sm:px-6"><Footer /></div></div>
        )}
      </main>

      {/* Never touches the bottom edge: Safari would then paint a solid bar there instead of showing the page. */}
      <div className="screen-tabs pointer-events-none fixed inset-x-0 bottom-[max(env(safe-area-inset-bottom),12px)] z-20 px-4 sm:hidden">
        <div ref={refract} data-guide="screens" className="glass pointer-events-auto mx-auto max-w-sm rounded-full">{tabs}</div>
      </div>

      {exporting && tokens && <ExportPanel groups={tokens} topColor={topColor} onClose={() => setExporting(false)} />}
      {guiding && <Guide key={guide} id={guide} topColor={topColor} />}
    </>
  )
}

const QR = `${import.meta.env.BASE_URL}duitnow-qr.png`

/** A code for paying by DuitNow. It is part of the app, so nothing loads from a payment service. */
function Coffee({ id }: { id: string }) {
  return (
    <div id={id} popover="auto" role="dialog" aria-label="Buy me a coffee" className="menu header-menu coffee-panel">
      <p className="font-semibold">Buy me a coffee</p>
      <p className="mt-1 mb-4 text-sm text-soft">Scan with any Malaysian banking app or eWallet.</p>
      <img src={QR} alt="DuitNow QR code" width="546" height="610" className="mx-auto h-auto w-full max-w-56" />
      {/* A phone cannot scan its own screen. */}
      <p className="mt-4 mb-2 text-sm text-soft">On your phone? Save the QR, then open it in your banking app.</p>
      <a href={QR} download="colorstudio-duitnow-qr.png" className="flex min-h-11 items-center justify-center rounded-full bg-ink px-4 text-sm font-medium text-white">Save QR</a>
    </div>
  )
}

function Footer() {
  return <footer className="mt-10 border-t border-black/10 pt-4 text-sm text-soft">© 2026 Adzim</footer>
}

function Tabs({ screen, hex, url }: Pick<Props, 'screen' | 'hex'> & { url: string }) {
  const tab = (id: Props['screen'], label: string, href: string, Icon: typeof DropIcon) => {
    const current = id === screen
    return (
      <Link href={current ? url : href} aria-current={current ? 'page' : undefined} className={TAB}>
        <TabFace label={label} Icon={Icon} current={current} />
      </Link>
    )
  }
  return (
    <nav aria-label="Screens" className="grid grid-cols-3 p-1 sm:grid-cols-[repeat(3,4.75rem)] md:grid-cols-[repeat(3,6.5rem)]">
      {tab('color', 'Color', colorUrl(hex), DropIcon)}
      <ToolsTab screen={screen} hex={hex} url={url} />
      {tab('library', 'Library', libraryUrl(), BookIcon)}
    </nav>
  )
}

/** How long the mouse may be on its way between the tab and its menu. */
const LEAVE_DELAY = 250

/** Holds the screens that work on colours. Opens with a press, and already when a mouse is over it. */
function ToolsTab({ screen, hex, url }: Pick<Props, 'screen' | 'hex'> & { url: string }) {
  const id = useId()
  const menu = useRef<HTMLDivElement>(null)
  /** Opened by the mouse alone, so it also closes when the mouse leaves. */
  const hovered = useRef(false)
  const leaving = useRef(0)
  useEffect(() => () => clearTimeout(leaving.current), [])

  const items = [
    { id: 'contrast', label: 'Contrast', href: contrastUrl(hex, DEFAULT_BACKGROUND), Icon: ContrastIcon },
    { id: 'image', label: 'Image', href: imageUrl(hex), Icon: ImageIcon },
    { id: 'gradients', label: 'Gradients', href: gradientsUrl(startGradient(hex)), Icon: GradientIcon },
  ] as const

  return (
    <div className="grid"
      onPointerEnter={(event) => {
        clearTimeout(leaving.current)
        if (event.pointerType !== 'mouse' || menu.current!.matches(':popover-open')) return
        hovered.current = true
        menu.current!.showPopover()
      }}
      onPointerLeave={() => {
        if (hovered.current) leaving.current = window.setTimeout(() => menu.current?.hidePopover(), LEAVE_DELAY)
      }}>
      <button type="button" popoverTarget={id} className={TAB}
        onClick={(event) => {
          // It is open already, so this press keeps it open instead of closing it.
          if (hovered.current) event.preventDefault()
          hovered.current = false
        }}>
        <TabFace label="Tools" Icon={ToolsIcon} current={items.some((item) => item.id === screen)} />
        <ChevronIcon className="-ml-0.5 size-[0.9em] rotate-90 max-sm:hidden" />
      </button>
      <div ref={menu} id={id} popover="auto" className="menu tools-menu"
        onToggle={(event) => {
          if (event.newState === 'closed') hovered.current = false
        }}
        onClick={() => menu.current!.hidePopover()}>
        {items.map(({ id: item, label, href, Icon }) => {
          const current = item === screen
          return (
            <Link key={item} href={current ? url : href} aria-current={current ? 'page' : undefined} className={ITEM}>
              <Icon filled={current} />{label}{current && <CheckIcon className="ml-auto size-[1.1em]" />}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function TabFace({ label, Icon, current }: { label: string; Icon: typeof DropIcon; current: boolean }) {
  return (
    <>
      {current && <span className="tab-marker absolute inset-0 -z-10 rounded-full" />}
      <Icon filled={current} className="size-6 sm:size-[1.2em] sm:max-md:hidden" />
      {label}
    </>
  )
}

// On phones large text makes the label grow only as far as its part of the bar allows.
const TAB = 'relative isolate flex h-14 w-full flex-col items-center justify-center gap-0.5 rounded-full text-[min(0.6875rem,4.6vw)] font-medium has-[.tab-marker]:font-semibold max-sm:leading-[1.18] sm:h-10 sm:flex-row sm:gap-1.5 sm:text-sm'
const ITEM = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-medium hover:bg-fill active:bg-fill'
const ACTION = 'flex min-w-12 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-transform active:scale-92'

function MenuItem({ label, icon, opensDialog, onClick }: { label: string; icon: ReactNode; opensDialog?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-haspopup={opensDialog ? 'dialog' : undefined}
      className={ITEM}
      onClick={(event) => {
        // Closing first moves the focus back to the menu button, and from there an opened panel returns it.
        event.currentTarget.closest<HTMLElement>('[popover]')!.hidePopover()
        onClick()
      }}>
      {icon}{label}
    </button>
  )
}

/** Colours the browser's own bars where it asks for this, as on Android. For Safari on iOS see .status-bar. */
function useThemeColor(hex: Hex) {
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', hex)
  }, [hex])
}
