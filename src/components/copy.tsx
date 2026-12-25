import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { CheckIcon } from './icons'

type Notice = { kind: 'copied'; message: string } | { kind: 'manual'; text: string }
type Copy = (text: string, message?: string) => void

const CopyContext = createContext<Copy>(() => {})
export const useCopy = () => useContext(CopyContext)

/** Provides copying, plus one notice that confirms it or offers the text when copying is blocked. */
export function CopyProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null)
  const field = useRef<HTMLInputElement>(null)

  const copy = useCallback<Copy>(async (text, message = `Copied ${text}`) => {
    try {
      await navigator.clipboard.writeText(text)
      setNotice({ kind: 'copied', message })
    } catch {
      setNotice({ kind: 'manual', text })
    }
  }, [])

  useEffect(() => {
    if (notice?.kind === 'manual') field.current?.select()
    if (notice?.kind !== 'copied') return
    const timer = setTimeout(() => setNotice(null), 2000)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <CopyContext value={copy}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4 sm:bottom-[calc(1.5rem+var(--dock,0px))]">
        <div aria-live="polite" aria-atomic="true">
          {notice?.kind === 'copied' && (
            <p className="glass flex min-h-11 items-center gap-2 rounded-full py-2 pr-5 pl-4 text-sm font-medium">
              <CheckIcon />{notice.message}
            </p>
          )}
        </div>
        {notice?.kind === 'manual' && (
          <div className="glass pointer-events-auto w-full max-w-sm rounded-3xl p-4 text-sm">
            <label htmlFor="manual-copy">Press Ctrl+C or ⌘C to copy</label>
            <div className="mt-3 flex gap-2">
              <input
                id="manual-copy" ref={field} readOnly value={notice.text}
                className="min-h-11 min-w-0 flex-1 rounded-full bg-white px-4 tabular-nums"
              />
              <button type="button" className="button" onClick={() => setNotice(null)}>Close</button>
            </div>
          </div>
        )}
      </div>
    </CopyContext>
  )
}
