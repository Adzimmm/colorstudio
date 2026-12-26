import { useSyncExternalStore } from 'react'
import { readRoute } from './link'

/** Set once the guide was finished or skipped, so it opens by itself only on the first visit. */
export const SEEN = 'colorstudio:guide-seen'

function isFirstVisit(): boolean {
  try {
    return localStorage.getItem(SEEN) === null
  } catch {
    // Storage is blocked, so nothing can be remembered. Better no guide than one on every visit.
    return false
  }
}

// It explains the Color screen. Someone who opens a link to another screen came for that, and is left alone.
let open = readRoute(location.pathname, location.search).screen === 'color' && isFirstVisit()
const listeners = new Set<() => void>()

export function showGuide(next: boolean): void {
  open = next
  if (!next) {
    try {
      localStorage.setItem(SEEN, '1')
    } catch {
      // It still closes.
    }
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useGuide = () => useSyncExternalStore(subscribe, () => open)
