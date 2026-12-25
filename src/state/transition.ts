import { flushSync } from 'react-dom'

let current: ViewTransition | null = null

/**
 * Changes the page with a short animation where the browser can, and at once where it cannot.
 * `sample` grows into the colour at the top of the next screen. index.css holds the movements.
 */
export function animate(update: () => void, sample?: HTMLElement): void {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update()
  const root = document.documentElement
  root.dataset.moving = sample ? 'zoom' : 'fade'
  sample?.toggleAttribute('data-growing', true)

  const transition = document.startViewTransition(() => {
    sample?.removeAttribute('data-growing')
    flushSync(update)
  })
  current = transition
  transition.finished.finally(() => {
    // A newer animation may have started, and it still needs the attribute.
    if (current === transition) delete root.dataset.moving
  })
  // Rejected when the browser skips the animation, as in a hidden tab. The page has still changed.
  transition.ready.catch(() => {})
}

let gliding: ReturnType<typeof setTimeout> | undefined

/** Lets the colours and the slider glide to their new values for this one change. A drag never does, because it would lag behind. */
export function glide(update: () => void): void {
  const root = document.documentElement
  root.dataset.gliding = ''
  clearTimeout(gliding)
  gliding = setTimeout(() => delete root.dataset.gliding, 600)
  update()
}
