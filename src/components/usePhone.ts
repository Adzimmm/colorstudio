import { useSyncExternalStore } from 'react'

/** Below Tailwind's `sm`, where the tabs move to the bottom. */
const phone = matchMedia('(width < 40rem)')

function subscribe(onChange: () => void) {
  phone.addEventListener('change', onChange)
  return () => phone.removeEventListener('change', onChange)
}

/** For what changes place on phones. Styles alone cannot move an input without a second copy of it. */
export const usePhone = () => useSyncExternalStore(subscribe, () => phone.matches)
