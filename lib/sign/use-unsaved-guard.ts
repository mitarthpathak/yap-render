'use client'

import { useCallback, useEffect } from 'react'

const LEAVE_MESSAGE = 'You have recordings that are not saved yet. Leave and lose them?'

// ask before leaving if recordings are not saved yet. returns false if user want to stay
export function useUnsavedGuard(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])
  return useCallback((event: { preventDefault(): void }) => {
    if (!unsaved || window.confirm(LEAVE_MESSAGE)) return true
    event.preventDefault()
    return false
  }, [unsaved])
}
