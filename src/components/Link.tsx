import type { ComponentPropsWithRef } from 'react'
import { navigate } from '../state/link'
import { animate } from '../state/transition'

interface Props extends ComponentPropsWithRef<'a'> {
  href: string
}

/** A real link, so it can also be opened in a new tab or copied. */
export function Link({ href, ...props }: Props) {
  return (
    <a
      {...props} href={href}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        animate(() => {
          navigate(href)
          window.scrollTo(0, 0)
        })
      }}
    />
  )
}
