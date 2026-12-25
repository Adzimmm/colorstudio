import type { ComponentPropsWithRef } from 'react'
import { navigate } from '../state/link'
import { animate } from '../state/transition'

interface Props extends ComponentPropsWithRef<'a'> {
  href: string
  /** For a colour sample: it grows into the colour at the top of the next screen. */
  grows?: boolean
}

/** A real link, so it can also be opened in a new tab or copied. */
export function Link({ href, grows, ...props }: Props) {
  return (
    <a
      {...props} href={href}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        animate(() => {
          navigate(href)
          window.scrollTo(0, 0)
        }, grows ? event.currentTarget : undefined)
      }}
    />
  )
}
