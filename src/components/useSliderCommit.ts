import { useEffect, useRef, type RefObject } from 'react'
import type { Hex } from '../engine'

/** Called once a colour is chosen. `replace` updates the current history entry instead of adding one. */
export type Commit = (hex: Hex, options?: { replace?: boolean }) => void

/** Holding an arrow key sends about 30 changes a second, and Safari allows about 100 link updates in 10 seconds. */
const KEY_DELAY = 300

/**
 * Turns one drag of a slider, or one run of key presses on it, into one browser history entry.
 * Browsers send `change` when a drag ends, but after every key press.
 */
export function useSliderCommit<T = Hex>(group: RefObject<HTMLElement | null>, current: () => T, onCommit: (value: T, options?: { replace?: boolean }) => void): void {
  const latest = useRef({ current, onCommit })
  useEffect(() => {
    latest.current = { current, onCommit }
  })

  useEffect(() => {
    const element = group.current!
    let byKey = false
    /** True while a run of key presses already has its history entry. */
    let hasEntry = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const commit = () => {
      clearTimeout(timer)
      timer = undefined
      latest.current.onCommit(latest.current.current(), { replace: byKey && hasEntry })
      hasEntry = true
    }
    const finish = () => {
      if (timer) commit()
      hasEntry = false
    }
    const press = () => {
      finish()
      byKey = false
    }
    const key = () => {
      byKey = true
    }
    const change = () => {
      if (!byKey) return commit()
      clearTimeout(timer)
      timer = setTimeout(commit, KEY_DELAY)
    }
    // Back wins over keys that were just pressed.
    const cancel = () => {
      clearTimeout(timer)
      timer = undefined
      hasEntry = false
    }

    element.addEventListener('pointerdown', press)
    element.addEventListener('keydown', key)
    element.addEventListener('change', change)
    element.addEventListener('focusout', finish)
    window.addEventListener('popstate', cancel)
    return () => {
      clearTimeout(timer)
      element.removeEventListener('pointerdown', press)
      element.removeEventListener('keydown', key)
      element.removeEventListener('change', change)
      element.removeEventListener('focusout', finish)
      window.removeEventListener('popstate', cancel)
    }
  }, [group])
}
