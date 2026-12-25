import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { labelOn, type Hex } from '../engine'
import { ExportPanel } from '../features/export/ExportPanel'
import type { TokenGroup } from '../features/export/tokens'
import { colorUrl, contrastUrl, DEFAULT_BACKGROUND, imageUrl, libraryUrl, type Screen } from '../state/link'
import { Link } from './Link'
import { useCopy } from './copy'
import { refract } from './glass'
import { BookIcon, CodeIcon, ContrastIcon, CupIcon, DropIcon, DropperIcon, ImageIcon, LinkIcon, MenuIcon } from './icons'

interface Props {
  screen: Screen
  /** The colour carried over when changing screen. */
  hex: Hex
  /** The path and query to share. */
  shareUrl: string
  /** The path and query of this screen itself, when that is not what is shared. */
  url?: string
  /** The main input of the screen, shown between the tabs and the actions. */
  field?: ReactNode
  /** What the Export panel offers on this screen. */
  tokens?: TokenGroup[]
  /** Fills the top of the screen with a colour. The white sheet below slides over it. */
  hero?: { background: Hex; content: ReactNode }
  children: ReactNode
}

/** The round corners of the sheet, in pixels. They lie over the end of the hero. */
const CORNER = 32

export function Shell({ screen, hex, shareUrl, url = shareUrl, field, tokens, hero, children }: Props) {
  const copy = useCopy()
  const [exporting, setExporting] = useState(false)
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

  const scheme = hero && (labelOn(hero.background) === '#FFFFFF' ? 'dark' : 'light')
  const overHero = hero && sheet === 'below'
  const covered = !hero || sheet === 'above'
  const topColor = covered ? '#FFFFFF' : hero.background
  useThemeColor(topColor)

  const tabs = <Tabs screen={screen} hex={hex} url={url} />

  return (
    <>
      <header ref={header} data-over={overHero ? scheme : undefined} className="screen-header pointer-events-none sticky top-0 z-20">
        <div className={`scroll-edge ${covered ? '' : 'opacity-0'}`} />
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-end gap-2 px-4 pt-3 pb-2 sm:flex-nowrap sm:gap-3 sm:px-6">
          <div className="hidden flex-1 sm:flex">
            <div ref={refract} className="glass pointer-events-auto flex h-12 items-center rounded-full">
              <span className="hidden items-center gap-2 pr-2 pl-4 font-semibold tracking-tight lg:flex"><DropperIcon className="size-[1.4em]" />ColorStudio</span>
              {tabs}
            </div>
          </div>
          {field && <div className="pointer-events-auto flex min-w-0 flex-[1_1_11rem] sm:max-w-xs">{field}</div>}
          <div ref={refract} className="glass pointer-events-auto flex h-12 rounded-full">
            {/* A plain link, so nothing from Ko-fi loads or counts visitors here. */}
            <a href="https://ko-fi.com/adzimmm" target="_blank" rel="noreferrer" title="Buy me a coffee" aria-label="Buy me a coffee" className={ACTION}>
              <CupIcon className="size-[1.35em]" />
              <span className="hidden xl:inline">Buy me a coffee</span>
            </a>
            <button type="button" title="Menu" popoverTarget={menuId} className={ACTION}>
              <MenuIcon className="size-[1.35em]" /><span className="sr-only">Menu</span>
            </button>
          </div>
          {/* The browser opens and closes it, also with Escape or a press elsewhere, and returns the focus. */}
          <div id={menuId} popover="auto" className="header-menu">
            {tokens && <MenuItem label="Export" icon={<CodeIcon />} opensDialog onClick={() => setExporting(true)} />}
            <MenuItem label="Copy link" icon={<LinkIcon />} onClick={() => copy(location.origin + shareUrl, 'Link copied')} />
          </div>
        </div>
      </header>

      <div key={topColor} aria-hidden="true" className="status-bar" style={{ backgroundColor: topColor }} />

      {/* The sheet always reaches the bottom of the window, so its lower edge is never in view. */}
      <main tabIndex={-1} className="flex min-h-[calc(100dvh-var(--header))] flex-col outline-none">
        {hero ? (
          <>
            <div ref={heroBox} onFocus={uncover} className="hero" data-over={scheme} style={{ background: hero.background, color: labelOn(hero.background) }}>
              <div className="mx-auto max-w-6xl px-4 pt-(--header) pb-8 sm:px-6">{hero.content}</div>
            </div>
            <div ref={sheetBox} className="sheet relative z-10 -mt-8 grow rounded-t-[32px] bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_-6px_24px_rgb(0_0_0/0.06)]">
              <div className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-16">{children}<Footer /></div>
            </div>
          </>
        ) : (
          <div className="pb-28 sm:pb-16">{children}<div className="mx-auto max-w-6xl px-4 sm:px-6"><Footer /></div></div>
        )}
      </main>

      {/* Never touches the bottom edge: Safari would then paint a solid bar there instead of showing the page. */}
      <div className="screen-tabs pointer-events-none fixed inset-x-0 bottom-[max(env(safe-area-inset-bottom),12px)] z-20 px-4 sm:hidden">
        <div ref={refract} className="glass pointer-events-auto mx-auto max-w-sm rounded-full">{tabs}</div>
      </div>

      {exporting && tokens && <ExportPanel groups={tokens} topColor={topColor} onClose={() => setExporting(false)} />}
    </>
  )
}

function Footer() {
  return <footer className="mt-10 border-t border-black/10 pt-4 text-sm text-soft">© 2026 Adzim</footer>
}

function Tabs({ screen, hex, url }: Pick<Props, 'screen' | 'hex'> & { url: string }) {
  const items = [
    { id: 'color', label: 'Color', href: colorUrl(hex), Icon: DropIcon },
    { id: 'contrast', label: 'Contrast', href: contrastUrl(hex, DEFAULT_BACKGROUND), Icon: ContrastIcon },
    { id: 'image', label: 'Image', href: imageUrl(hex), Icon: ImageIcon },
    { id: 'library', label: 'Library', href: libraryUrl(), Icon: BookIcon },
  ] as const
  return (
    <nav aria-label="Screens" className="grid grid-cols-4 p-1 sm:grid-cols-[repeat(4,4.75rem)] md:grid-cols-[repeat(4,6.5rem)]">
      {items.map(({ id, label, href, Icon }) => {
        const current = id === screen
        return (
          // On phones large text makes the label grow only as far as a quarter of the bar allows.
          <Link key={id} href={current ? url : href} aria-current={current ? 'page' : undefined}
            className="relative isolate flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[min(0.6875rem,4.6vw)] font-medium aria-[current]:font-semibold max-sm:leading-[1.18] sm:h-10 sm:flex-row sm:gap-1.5 sm:text-sm">
            {current && <span className="tab-marker absolute inset-0 -z-10 rounded-full" />}
            <Icon filled={current} className="size-6 sm:size-[1.2em] sm:max-md:hidden" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

const ACTION = 'flex min-w-12 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-transform active:scale-92 lg:px-4'

function MenuItem({ label, icon, opensDialog, onClick }: { label: string; icon: ReactNode; opensDialog?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-haspopup={opensDialog ? 'dialog' : undefined}
      className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-medium hover:bg-fill active:bg-fill"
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
