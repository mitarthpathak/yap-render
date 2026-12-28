'use client'

import { useCallback, useSyncExternalStore } from 'react'

/** Same breakpoint as app/mobile.css. */
export const PHONE_QUERY = '(max-width: 760px)'

/** False during server rendering and the first client render. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (callback: () => void) => {
      const media = matchMedia(query)
      media.addEventListener('change', callback)
      return () => media.removeEventListener('change', callback)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => false,
  )
}
