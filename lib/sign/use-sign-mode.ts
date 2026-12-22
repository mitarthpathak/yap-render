'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type PortalOrigin = { x: number; y: number }
export type CameraStatus = 'idle' | 'primer' | 'requesting' | 'live' | 'denied' | 'missing' | 'unsupported' | 'busy' | 'paused'
const PRIVACY_KEY = 'yap-render-camera-privacy-v1'

function hasConsent() {
  try { return localStorage.getItem(PRIVACY_KEY) === 'accepted' } catch { return false }
}

export function warmSignModel() {
  // only load the model here, dont ask for camera
  void import('./hand-tracker').then(({ warmHandTracker }) => warmHandTracker()).catch(() => {})
}

export function useSignMode({ surface = 'stage' }: { surface?: 'stage' | 'training' } = {}) {
  const pageMode = surface === 'stage'
  const [active, setActive] = useState(false)
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [origin, setOrigin] = useState<PortalOrigin>({ x: 0, y: 0 })
  const streamRef = useRef<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const generation = useRef(0)
  const activeRef = useRef(false)
  const privacyAcceptedRef = useRef(false)
  const statusRef = useRef(status)
  statusRef.current = status
  const returnFocusRef = useRef<HTMLElement | null>(null)

  const stopCamera = useCallback(() => {
    generation.current += 1
    streamRef.current?.getTracks().forEach((track) => {
      track.onended = null
      track.onmute = null
      track.stop()
    })
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
  }, [])

  // if preview cant play then release the camera and ask to retry
  const playPreview = useCallback(async (video: HTMLVideoElement, stream: MediaStream, ticket: number) => {
    if (video.srcObject !== stream) video.srcObject = stream
    try {
      await video.play()
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      if (ticket !== generation.current) return
      stopCamera()
      setStatus('busy')
      throw error
    }
  }, [stopCamera])

  const requestCamera = useCallback(async () => {
    stopCamera()
    if (!activeRef.current) return
    if (!privacyAcceptedRef.current && !hasConsent()) { setStatus('primer'); return }
    privacyAcceptedRef.current = true
    if (document.hidden) { setStatus('paused'); return }
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      return
    }
    const ticket = generation.current
    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      // permission can come after user already left, check again
      if (ticket !== generation.current || !activeRef.current || document.hidden) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      streamRef.current = stream
      // add these before play(), camera can stop while its starting. muted track gives no frames so ask to start again
      const pause = () => {
        if (ticket !== generation.current) return
        stopCamera()
        setStatus('paused')
      }
      const tracks = stream.getVideoTracks()
      if (!tracks.length || tracks.some((track) => track.readyState === 'ended')) { pause(); return }
      tracks.forEach((track) => { track.onended = pause; track.onmute = pause })
      if (videoRef.current) await playPreview(videoRef.current, stream, ticket)
      if (ticket !== generation.current) return
      setStatus('live')
    } catch (error) {
      if (ticket !== generation.current) return
      stopCamera()
      const name = error instanceof Error ? error.name : ''
      setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied'
        : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'missing' : 'busy')
    }
  }, [playPreview, stopCamera])

  const updateUrl = useCallback((sign: boolean) => {
    if (!pageMode) return
    const url = new URL(window.location.href)
    if (sign) url.searchParams.set('mode', 'sign')
    else url.searchParams.delete('mode')
    if (url.href !== window.location.href) window.history.pushState(null, '', url)
  }, [pageMode])

  const close = useCallback((writeUrl = true) => {
    stopCamera() // turn off camera light before the close animation
    activeRef.current = false
    setActive(false)
    setStatus('idle')
    if (writeUrl) updateUrl(false)
    requestAnimationFrame(() => returnFocusRef.current?.focus({ preventScroll: true }))
  }, [stopCamera, updateUrl])

  const open = useCallback((point: PortalOrigin, explicit = true) => {
    if (explicit) updateUrl(true)
    const consent = privacyAcceptedRef.current || hasConsent()
    privacyAcceptedRef.current = consent
    if (activeRef.current) {
      if (explicit && consent && (statusRef.current === 'idle' || statusRef.current === 'paused')) void requestCamera()
      return
    }
    setOrigin(point)
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    activeRef.current = true
    setActive(true)
    warmSignModel()
    setStatus(consent ? 'idle' : 'primer')
    // link only select the mode, camera start only when user click
    if (explicit && consent) void requestCamera()
  }, [requestCamera, updateUrl])

  const acceptPrivacy = useCallback(() => {
    privacyAcceptedRef.current = true
    try { localStorage.setItem(PRIVACY_KEY, 'accepted') } catch {}
    void requestCamera()
  }, [requestCamera])

  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video
    if (video && streamRef.current) void playPreview(video, streamRef.current, generation.current).catch(() => {})
  }, [playPreview])

  useEffect(() => {
    const syncUrl = () => {
      if (new URLSearchParams(window.location.search).get('mode') === 'sign') {
        const icon = document.querySelector('[data-sign-portal-origin]')
        const rect = icon?.getBoundingClientRect()
        open({ x: rect ? rect.left + rect.width / 2 : innerWidth / 2, y: rect ? rect.top + rect.height / 2 : innerHeight - 48 }, false)
      } else close(false)
    }
    if (pageMode) {
      syncUrl()
      window.addEventListener('popstate', syncUrl)
    }
    const suspend = () => {
      if (activeRef.current) {
        stopCamera()
        setStatus(privacyAcceptedRef.current ? 'paused' : 'primer')
      }
    }
    const visibility = () => { if (document.hidden) suspend() }
    document.addEventListener('visibilitychange', visibility)
    // page can go in back/forward cache without unmount
    window.addEventListener('pagehide', suspend)
    return () => {
      activeRef.current = false
      stopCamera()
      window.removeEventListener('popstate', syncUrl)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', suspend)
    }
  }, [close, open, stopCamera, pageMode])

  useEffect(() => {
    if (!active || !pageMode) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.sign-stage-close')?.focus({ preventScroll: true }))
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.fullscreenElement) close()
      if (event.key === 'Tab') {
        const controls = Array.from(document.querySelectorAll<HTMLElement>('.sign-stage a[href], .sign-stage button:not(:disabled), .sign-stage input:not(:disabled), .sign-stage select:not(:disabled), .sign-stage textarea:not(:disabled), .sign-stage summary, .sign-stage [tabindex]:not([tabindex="-1"]), .sign-pip-open, .sign-pip-confirm button, .mode-dock button')).filter((element) => element.getClientRects().length > 0 && !(element.closest('.mode-dock') && document.querySelector('.sign-stage.is-expanded')))
        const index = controls.indexOf(document.activeElement as HTMLElement)
        if (!controls.length) return
        // only pull focus back if it went outside the dialog
        if (index === -1 && document.activeElement?.closest('.sign-stage, .sign-pip-open, .sign-pip-confirm, .mode-dock')) return
        if (event.shiftKey && index <= 0) { event.preventDefault(); controls[controls.length - 1].focus() }
        else if (!event.shiftKey && (index === controls.length - 1 || index === -1)) { event.preventDefault(); controls[0].focus() }
      }
    }
    document.addEventListener('keydown', escape)
    return () => { cancelAnimationFrame(focusTimer); document.body.style.overflow = previous; document.removeEventListener('keydown', escape) }
  }, [active, close, pageMode])

  useEffect(() => {
    if (!pageMode) return
    let idle: number | undefined
    const timer = window.setTimeout(() => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(warmSignModel)
      else warmSignModel()
    }, 4000)
    return () => {
      clearTimeout(timer)
      if (idle !== undefined) window.cancelIdleCallback(idle)
    }
  }, [pageMode])

  const pauseCamera = useCallback(() => {
    stopCamera()
    if (activeRef.current) setStatus('paused')
  }, [stopCamera])

  return { active, status, origin, open, close, acceptPrivacy, requestCamera, pauseCamera, attachVideo }
}
