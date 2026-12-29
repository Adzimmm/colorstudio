import { useSyncExternalStore } from 'react'

/** One for each screen. Image has a second one, for once an image is open. */
export type GuideId = 'color' | 'contrast' | 'image' | 'picture' | 'gradients' | 'library'

/** Set once a guide was finished or skipped, so it opens by itself only on the first visit to its screen. */
const key = (id: GuideId) => (id === 'color' ? 'colorstudio:guide-seen' : `colorstudio:guide-seen-${id}`)

const seen = new Map<GuideId, boolean>()

function isSeen(id: GuideId): boolean {
  let known = seen.get(id)
  if (known === undefined) {
    try {
      known = localStorage.getItem(key(id)) !== null
    } catch {
      // Storage is blocked, so nothing can be remembered. Better no guide than one on every visit.
      known = true
    }
    seen.set(id, known)
  }
  return known
}

/** The guide that was asked for in the menu. */
let requested: GuideId | null = null
const listeners = new Set<() => void>()
const update = () => listeners.forEach((listener) => listener())

export function openGuide(id: GuideId): void {
  requested = id
  update()
}

export function closeGuide(id: GuideId): void {
  requested = null
  seen.set(id, true)
  try {
    localStorage.setItem(key(id), '1')
  } catch {
    // It still closes.
  }
  update()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** True while the guide should be open. */
export const useGuide = (id: GuideId) => useSyncExternalStore(subscribe, () => requested === id || !isSeen(id))
