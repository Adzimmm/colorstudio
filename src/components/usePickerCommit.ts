import { useEffect, useRef, type RefObject } from 'react'
import { parseColor, type Hex } from '../engine'

/** Safari allows about 100 history updates in 10 seconds, so a drag must not make one per step. */
const COMMIT_DELAY = 150

/** True on iPhone and iPad, in every browser, because they all use Safari's engine. */
const isIos = () => 'GestureEvent' in window && navigator.maxTouchPoints > 0

export type Commit = (hex: Hex, options?: { replace?: boolean }) => void

/**
 * Turns one use of a colour picker into one browser history entry.
 *
 * Most browsers send `change` once, when a colour is chosen. iOS sends it for every step of a drag.
 * iOS Back also skips entries that were added long after the last tap, so there the entry is added
 * when the picker is tapped open, and removed again if nothing was chosen.
 */
export function usePickerCommit(picker: RefObject<HTMLInputElement | null>, onCommit: Commit): void {
  const latestCommit = useRef(onCommit)
  useEffect(() => {
    latestCommit.current = onCommit
  })

  useEffect(() => {
    const element = picker.current!
    let hasEntry = false
    let unused = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const commit = () => {
      clearTimeout(timer)
      timer = undefined
      const hex = parseColor(element.value)
      if (!hex) return
      latestCommit.current(hex, { replace: hasEntry })
      hasEntry = true
    }
    const open = () => {
      if (timer) commit()
      hasEntry = unused = isIos()
      if (hasEntry) history.pushState(null, '', location.href)
    }
    const change = () => {
      unused = false
      clearTimeout(timer)
      timer = setTimeout(commit, COMMIT_DELAY)
    }
    const close = () => {
      if (timer) commit()
      if (unused) history.back()
      hasEntry = unused = false
    }

    element.addEventListener('click', open)
    element.addEventListener('change', change)
    element.addEventListener('blur', close)
    return () => {
      clearTimeout(timer)
      element.removeEventListener('click', open)
      element.removeEventListener('change', change)
      element.removeEventListener('blur', close)
    }
  }, [picker])
}
