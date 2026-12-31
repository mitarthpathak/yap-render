'use client'

import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_SIGN_SPEED, readSignSpeed, writeSignSpeed } from './sign-speed'

/**
 * The signing speed shared by the translator and the sign library, remembered in
 * this browser. The stored value is read after mount: the server cannot know it,
 * and rendering it on the first pass would not match the server HTML.
 */
export function useSignSpeed(): [number, (speed: number) => void] {
  const [speed, setSpeed] = useState(DEFAULT_SIGN_SPEED)

  useEffect(() => {
    setSpeed(readSignSpeed())
  }, [])

  const rememberSpeed = useCallback((next: number) => {
    setSpeed(next)
    writeSignSpeed(next)
  }, [])

  return [speed, rememberSpeed]
}
