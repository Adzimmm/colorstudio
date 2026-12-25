import { useLayoutEffect, useRef, type ReactNode } from 'react'

/** Keeps a field in reach at the bottom of wide windows, also above the on-screen keyboard of a tablet. */
export function Dock({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    // The notice about copying and the keyboard focus keep clear of it.
    const root = document.documentElement
    root.style.setProperty('--dock', `${box.current!.offsetHeight + 8}px`)

    // Browsers lay the keyboard over the page without moving what is fixed to its bottom.
    const view = window.visualViewport
    const lift = () => {
      const covered = view!.scale > 1.01 ? 0 : Math.max(0, root.clientHeight - view!.height - view!.offsetTop)
      box.current!.style.setProperty('--covered', `${covered}px`)
    }
    view?.addEventListener('resize', lift)
    view?.addEventListener('scroll', lift)
    return () => {
      root.style.removeProperty('--dock')
      view?.removeEventListener('resize', lift)
      view?.removeEventListener('scroll', lift)
    }
  }, [])

  return (
    <div ref={box} className="dock pointer-events-none fixed inset-x-0 z-20 px-4">
      <div className="pointer-events-auto mx-auto flex max-w-sm">{children}</div>
    </div>
  )
}
