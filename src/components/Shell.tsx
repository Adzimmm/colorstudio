import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { labelOn, type Hex } from '../engine'
import { ExportPanel } from '../features/export/ExportPanel'
import type { TokenGroup } from '../features/export/tokens'
import { colorUrl, contrastUrl, DEFAULT_BACKGROUND, namesUrl, type Screen } from '../state/link'
import { Link } from './Link'
import { useCopy } from './copy'
import { refract } from './glass'
import { BookIcon, CodeIcon, ContrastIcon, DropIcon, ShareIcon } from './icons'

interface Props {
  screen: Screen
  /** The colour carried over when changing screen. */
  hex: Hex
  /** Path and query of the current screen, for sharing. */
  shareUrl: string
  /** The main input of the screen, shown between the tabs and the actions. */
  field?: ReactNode
  /** What the Export panel offers on this screen. */
  tokens?: TokenGroup[]
  /** Fills the top of the screen with a colour. The white sheet below slides over it. */
  hero?: { background: Hex; content: ReactNode }
  children: ReactNode
}

export function Shell({ screen, hex, shareUrl, field, tokens, hero, children }: Props) {
  const copy = useCopy()
  const [exporting, setExporting] = useState(false)
  const header = useRef<HTMLElement>(null)
  const sheetTop = useRef<HTMLDivElement>(null)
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

  // The marker starts one header above the sheet, and ends where its rounded corners do.
  const hasHero = hero !== undefined
  useLayoutEffect(() => {
    if (!hasHero) return
    const check = () => {
      const { top, bottom } = sheetTop.current!.getBoundingClientRect()
      setSheet(top > -1 ? 'below' : bottom > 1 ? 'behind' : 'above')
    }
    // Not an IntersectionObserver: Safari on iOS does not call one when a page gets shorter and moves by itself.
    const observer = new ResizeObserver(check)
    observer.observe(document.body)
    window.addEventListener('scroll', check, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', check)
    }
  }, [hasHero])

  const scheme = hero && (labelOn(hero.background) === '#FFFFFF' ? 'dark' : 'light')
  const overHero = hero && sheet === 'below'
  const covered = !hero || sheet === 'above'
  const topColor = covered ? '#FFFFFF' : hero.background
  useThemeColor(topColor)

  const tabs = <Tabs screen={screen} hex={hex} shareUrl={shareUrl} />

  return (
    <>
      <header ref={header} data-over={overHero ? scheme : undefined} className="screen-header pointer-events-none sticky top-0 z-20">
        <div className={`scroll-edge ${covered ? '' : 'opacity-0'}`} />
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-end gap-2 px-4 pt-3 pb-2 sm:flex-nowrap sm:gap-3 sm:px-6">
          <div className="hidden flex-1 sm:flex">
            <div ref={refract} className="glass pointer-events-auto flex h-12 items-center rounded-full">
              <span className="hidden pr-2 pl-5 font-semibold tracking-tight lg:block">ColorStudio</span>
              {tabs}
            </div>
          </div>
          {field && <div className="pointer-events-auto flex min-w-0 flex-[1_1_11rem] sm:max-w-xs">{field}</div>}
          <div ref={refract} className="glass pointer-events-auto flex h-12 rounded-full">
            <Action label="Share" icon={<ShareIcon className="size-[1.35em]" />} onClick={() => copy(location.origin + shareUrl, 'Link copied')} />
            {tokens && <Action label="Export" icon={<CodeIcon className="size-[1.35em]" />} opensDialog onClick={() => setExporting(true)} />}
          </div>
        </div>
      </header>

      <div key={topColor} aria-hidden="true" className="status-bar" style={{ backgroundColor: topColor }} />

      <main tabIndex={-1} className="outline-none">
        {hero ? (
          <>
            <div className="hero sticky top-0 mt-[calc(var(--header)*-1)]" data-over={scheme}
              style={{ background: hero.background, color: labelOn(hero.background) }}>
              <div className="mx-auto max-w-6xl px-4 pt-(--header) pb-8 sm:px-6">{hero.content}</div>
            </div>
            <div className="sheet relative z-10 -mt-8 min-h-[60dvh] rounded-t-4xl bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_-6px_24px_rgb(0_0_0/0.06)]">
              <div ref={sheetTop} className="pointer-events-none absolute top-[calc(var(--header)*-1)] h-[calc(var(--header)+2rem)] w-px" />
              <div className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-16">{children}</div>
            </div>
          </>
        ) : (
          <div className="pb-28 sm:pb-16">{children}</div>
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

function Tabs({ screen, hex, shareUrl }: Pick<Props, 'screen' | 'hex' | 'shareUrl'>) {
  const items = [
    { id: 'color', label: 'Color', href: colorUrl(hex), Icon: DropIcon },
    { id: 'contrast', label: 'Contrast', href: contrastUrl(hex, DEFAULT_BACKGROUND), Icon: ContrastIcon },
    { id: 'names', label: 'Names', href: namesUrl(), Icon: BookIcon },
  ] as const
  return (
    <nav aria-label="Screens" className="grid grid-cols-3 p-1 sm:grid-cols-[repeat(3,6.75rem)]">
      {items.map(({ id, label, href, Icon }) => {
        const current = id === screen
        return (
          <Link key={id} href={current ? shareUrl : href} aria-current={current ? 'page' : undefined}
            className="relative isolate flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-2xs font-medium aria-[current]:font-semibold sm:h-10 sm:flex-row sm:gap-1.5 sm:text-sm">
            {current && <span className="tab-marker absolute inset-0 -z-10 rounded-full" />}
            <Icon filled={current} className="size-6 sm:size-[1.2em]" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

function Action({ label, icon, opensDialog, onClick }: { label: string; icon: ReactNode; opensDialog?: boolean; onClick: () => void }) {
  return (
    <button type="button" title={label} aria-haspopup={opensDialog ? 'dialog' : undefined} onClick={onClick}
      className="flex min-w-12 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-transform active:scale-92 lg:px-4">
      {icon}
      <span className="sr-only lg:not-sr-only">{label}</span>
    </button>
  )
}

/** Colours the browser's own bars where it asks for this, as on Android. For Safari on iOS see .status-bar. */
function useThemeColor(hex: Hex) {
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', hex)
  }, [hex])
}
