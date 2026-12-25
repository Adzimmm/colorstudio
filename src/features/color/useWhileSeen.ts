import { useEffect, useState, type RefObject } from 'react'

/** Longer than the pauses inside one drag. */
const SETTLED = 200

/**
 * Follows `value`. While the element is far off screen it waits until the value stops changing, so dragging a slider
 * costs nothing for a part of the page that nobody can see.
 */
export function useWhileSeen<T>(element: RefObject<HTMLElement | null>, value: T): T {
  const [seen, setSeen] = useState(true)
  const [shown, setShown] = useState(value)
  if (seen && shown !== value) setShown(value)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setSeen(entries.at(-1)!.isIntersecting), { rootMargin: '50%' })
    observer.observe(element.current!)
    return () => observer.disconnect()
  }, [element])

  useEffect(() => {
    if (shown === value) return
    const timer = setTimeout(() => setShown(value), SETTLED)
    return () => clearTimeout(timer)
  }, [shown, value])

  return shown
}
