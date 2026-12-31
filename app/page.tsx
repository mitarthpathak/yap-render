'use client'

import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { animate, AnimatePresence, motion } from 'motion/react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Hand,
  LayoutDashboard,
  LogOut,
  Maximize2,
  Menu,
  Mic,
  Minimize2,
  Move3d,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  UserRound,
  X,
} from 'lucide-react'
import type { AvatarRequest, AvatarState, SignProgress } from '@/components/avatar/AvatarPlayer'
import { AboutDialog, type AboutOrigin } from '@/components/landing/about-dialog'
import { AuthDialog, DashboardDialog, type AuthMode } from '@/components/landing/account-dialogs'
import { CameraModeTile, PipConfirm } from '@/components/landing/camera-mode'
import { CountUp } from '@/components/landing/count-up'
import { Dock } from '@/components/sign/dock'
import { ScrollySignToText } from '@/components/sign/scrolly-sign-to-text'
import { GlossStrip } from '@/components/translator/gloss-strip'
import { StageSheet } from '@/components/translator/stage-sheet'
import { STAGE_COLOURS, StageWord, type StageColour } from '@/components/translator/stage-word'
import { InputControls, PlaybackButtons, SpeedControl } from '@/components/translator/translator-controls'
import {
  translateToGloss,
  translateOffline,
  TranslationAbortedError,
  type TranslationMode,
  type TranslationResult,
} from '@/lib/islTranslator'
import { readSignedInAccount, signOutLocalAccount, type LocalAccount } from '@/lib/local-account'
import { readSharedAvatar, readSharedText, shareUrl } from '@/lib/share-link'
import { usePrefersReducedMotion } from '@/lib/sign/use-reduced-motion'
import { useSignMode } from '@/lib/sign/use-sign-mode'
import { PHONE_QUERY, useMediaQuery } from '@/lib/use-media-query'
import { useModalDialog } from '@/lib/use-modal-dialog'
import { useSignSpeed } from '@/lib/use-sign-speed'
import { SPEECH_LANGUAGES, useSpeechInput } from '@/lib/use-speech-input'

// What actually produced the avatar's current phrase, shown in the engine badge.
type EngineUsed = 'online' | 'offline' | 'fallback' | 'live'

const ENGINE_STATUS: Record<EngineUsed, string> = {
  online: 'online',
  offline: 'offline',
  fallback: 'AI unavailable',
  live: 'live · offline',
}

const AVATAR_STATUS: Record<AvatarState, string> = {
  loading: 'loading avatar',
  signing: 'translation in progress',
  ready: 'ready — words or A–Z fingerspelling',
  error: 'avatar unavailable',
}

// The phone browser's own bars take the colour of the stage (see app/mobile.css).
const PAGE_COLOUR = '#f5f1e9'
const STAGE_HEX: Record<StageColour, string> = { coral: '#ef714f', lime: '#d9ed61', ink: '#172020', cream: PAGE_COLOUR }

// One marquee group repeats the promise enough times to outrun the widest screens.
const promiseWords = ['VOICE', 'SIGN', 'UNDERSTANDING', 'BELONGING']
const marqueeGroup = Array.from({ length: 5 }, () => promiseWords).flat()

const features = [
  { icon: Mic, title: 'Speak naturally', text: 'Yap captures the rhythm, intent, and nuance of everyday speech.' },
  {
    icon: Move3d,
    title: 'See every sign',
    text: 'Render turns language into expressive Indian Sign Language in real time.',
  },
  {
    icon: Globe2,
    title: 'Reach more people',
    text: 'Make classrooms, clinics, and conversations feel open to everyone.',
  },
]

const NO_PROGRESS: SignProgress = { signs: [], index: 0, letter: 0 }

const quickPhrases = [
  'YOU',
  'HOME',
  'TIME',
  'PERSON',
  'HELLO',
  'HELP',
  'THANK YOU',
  'YES',
  'NO',
  'PLEASE',
  'SORRY',
  'WELCOME',
  'GOOD',
  'BAD',
  'STOP',
  'WAIT',
  'COME',
  'GO',
  'WANT',
  'NEED',
  'LIKE',
  'KNOW',
  'UNDERSTAND',
  'ASK',
  'DRINK',
  'EAT',
  'WATER',
  'GIVE',
  'TAKE',
  'SHOW',
  'LOOK',
  'SEE',
  'LISTEN',
  'TALK',
  'START',
  'FINISH',
  'AGAIN',
  'SLEEP',
  'TOILET',
  'DOCTOR',
  'HOSPITAL',
  'PAIN',
  'SCHOOL',
  'CLASS',
  'TEACHER',
  'STUDENT',
  'BOOK',
  'I',
  'MY',
  'YOUR',
  'MORNING',
  'LOVE',
  'MEET',
  'NAME',
]

const SignStage = lazy(() => import('@/components/sign/sign-stage').then((module) => ({ default: module.SignStage })))
const AvatarPlayer = lazy(() =>
  import('@/components/avatar/AvatarPlayer').then((module) => ({ default: module.AvatarPlayer })),
)
// The avatar keeps its own sign queue; this list only has to hold the requests
// that arrive before it renders (several live fragments can share one render).
const AVATAR_REQUEST_HISTORY = 24

export default function Page() {
  const sign = useSignMode()
  const [hasOpenedSign, setHasOpenedSign] = useState(false)
  const [avatarVisited, setAvatarVisited] = useState(false)
  // React re-renders the avatar stage className (it toggles the sign-mode PiP),
  // which drops a class added from outside React, so its reveal is state.
  const [avatarRevealed, setAvatarRevealed] = useState(false)
  // The workspace window plays its opening sequence once, on that reveal.
  // Afterwards panels hidden by maximize or sign mode come back without it.
  const [avatarOpening, setAvatarOpening] = useState(true)
  const avatarRegionRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const isPhone = useMediaQuery(PHONE_QUERY)
  const heroCopyItem = {
    visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
    hidden: { opacity: 0, y: reducedMotion ? 0 : -24, filter: reducedMotion ? 'blur(0px)' : 'blur(3px)' },
  }
  const [menuOpen, setMenuOpen] = useState(false)
  const [translation, setTranslation] = useState('YOU HOME')
  const [avatarModel, setAvatarModel] = useState<'default' | 'human'>('default')
  const [avatarRequests, setAvatarRequests] = useState<AvatarRequest[]>([])
  const avatarRequestIdRef = useRef(0)
  const [stopId, setStopId] = useState(0)
  const [resetId, setResetId] = useState(0)
  const [speed, setSpeed] = useSignSpeed()
  const [avatarState, setAvatarState] = useState<AvatarState>('loading')
  const [isTranslating, setIsTranslating] = useState(false)
  const [engineUsed, setEngineUsed] = useState<EngineUsed>('online')
  const [translationEngine, setTranslationEngine] = useState<TranslationMode>('online')
  const [progress, setProgress] = useState<SignProgress>(NO_PROGRESS)
  const [lastGloss, setLastGloss] = useState('')
  const [shared, setShared] = useState(false)
  const [translationNotice, setTranslationNotice] = useState<string | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<AuthMode>('signin')
  const [account, setAccount] = useState<LocalAccount | null>(null)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const [isMaximized, setIsMaximized] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [stageSheetOpen, setStageSheetOpen] = useState(false)
  const [aboutOrigin, setAboutOrigin] = useState<AboutOrigin>({ x: 0, y: 0 })
  // Camera mode's avatar picture-in-picture: whether it shows, and whether its
  // "leave camera mode for the 3D avatar?" confirmation is open.
  const [pipVisible, setPipVisible] = useState(false)
  const [pipConfirm, setPipConfirm] = useState(false)
  const pipOpenRef = useRef<HTMLButtonElement>(null)
  const authDialogRef = useRef<HTMLElement>(null)
  const dashboardDialogRef = useRef<HTMLElement>(null)
  const aboutDialogRef = useRef<HTMLElement>(null)
  const stageSheetRef = useRef<HTMLElement>(null)
  const greetedRef = useRef(false)
  const quickPhrasesRef = useRef<HTMLDivElement>(null)
  const marqueeTrackRef = useRef<HTMLDivElement>(null)
  const lastMaximizedRef = useRef(false)
  const translateAbortRef = useRef<AbortController | null>(null)
  const translationEngineRef = useRef<TranslationMode>('online')
  const landingDialogOpen = authOpen || (dashboardOpen && !!account) || aboutOpen || stageSheetOpen

  const closeAuth = useCallback(() => setAuthOpen(false), [])
  const closeDashboard = useCallback(() => setDashboardOpen(false), [])
  const closeAbout = useCallback(() => setAboutOpen(false), [])
  const closeStageSheet = useCallback(() => setStageSheetOpen(false), [])
  // The About card grows out of whatever opened it (the dock item or the CTA),
  // so its origin is kept as an offset from the viewport centre.
  const openAbout = useCallback((from?: Element | null) => {
    const rect = from?.getBoundingClientRect()
    setAboutOrigin(
      rect
        ? { x: rect.left + rect.width / 2 - innerWidth / 2, y: rect.top + rect.height / 2 - innerHeight / 2 }
        : { x: 0, y: innerHeight / 2 - 48 },
    )
    setAboutOpen(true)
  }, [])
  useModalDialog(authOpen, authDialogRef, closeAuth)
  useModalDialog(dashboardOpen && !!account, dashboardDialogRef, closeDashboard)
  useModalDialog(aboutOpen, aboutDialogRef, closeAbout)
  useModalDialog(stageSheetOpen, stageSheetRef, closeStageSheet)

  // On phones the menu and the maximized sign board fill the screen, so the
  // page behind them holds still.
  const screenCovered = isPhone && !sign.active && (menuOpen || isMaximized)
  useEffect(() => {
    if (!screenCovered) return
    if (isMaximized) window.scrollTo({ top: 0, behavior: 'instant' })
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [screenCovered, isMaximized])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  useEffect(() => {
    if (!isMaximized || sign.active || landingDialogOpen) return
    const restoreOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setIsMaximized(false)
    }
    document.addEventListener('keydown', restoreOnEscape)
    return () => document.removeEventListener('keydown', restoreOnEscape)
  }, [isMaximized, sign.active, landingDialogOpen])

  useEffect(() => {
    if (!avatarRevealed) return
    const timer = window.setTimeout(() => setAvatarOpening(false), 2800)
    return () => window.clearTimeout(timer)
  }, [avatarRevealed])

  // Maximizing swaps the whole hero layout in one step. Morphing the old box
  // into the new one stretched the canvas and controls, so the new layout
  // settles in with a short fade and lift instead (the hero copy replays its
  // own entrance when it is shown again).
  useLayoutEffect(() => {
    if (lastMaximizedRef.current === isMaximized) return
    lastMaximizedRef.current = isMaximized
    const stage = document.getElementById('try-it')
    if (!stage || reducedMotion) return
    const controls = animate(stage, { opacity: [0, 1], y: [14, 0] }, { duration: 0.5, ease: [0.16, 1, 0.3, 1] })
    return () => controls.complete()
  }, [isMaximized, reducedMotion])

  // The marquee runs as a CSS animation on the compositor; scrolling only
  // nudges its playback rate (backwards when scrolling up), then it eases back.
  useEffect(() => {
    const marquee = marqueeTrackRef.current?.getAnimations()[0]
    if (!marquee || reducedMotion) return
    let lastY = scrollY,
      lastTime = performance.now(),
      boost = 0,
      frame = 0,
      disposed = false
    const settle = () => {
      if (disposed) return
      boost *= 0.92
      const done = Math.abs(boost) < 0.02
      if (done) boost = 0
      marquee.playbackRate = 1 + boost
      frame = done ? 0 : requestAnimationFrame(settle)
    }
    const onScroll = () => {
      if (disposed) return
      const now = performance.now()
      const velocity = (scrollY - lastY) / Math.max(16, now - lastTime)
      lastY = scrollY
      lastTime = now
      boost = Math.max(-6, Math.min(6, boost * 0.6 + velocity * 1.6))
      if (!frame) frame = requestAnimationFrame(settle)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      disposed = true
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      marquee.playbackRate = 1
    }
  }, [reducedMotion])

  const cancelPendingTranslation = useCallback(() => {
    translateAbortRef.current?.abort()
    translateAbortRef.current = null
    setIsTranslating(false)
  }, [])

  // Leaving camera mode from its picture-in-picture: the avatar flies back into
  // the hero, which then scrolls into view (as the dock's Speak → Sign does).
  const openAvatarFromSign = () => {
    setPipConfirm(false)
    sign.close()
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document
          .getElementById('top')
          ?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' }),
      ),
    )
  }

  useEffect(() => {
    const region = avatarRegionRef.current
    if (!region) return
    // On phones the preview starts below the hero. Load it when enough is in
    // view to use, then retain the same instance across scrolling/mode changes.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
          setAvatarVisited(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(region)
    return () => observer.disconnect()
  }, [])

  const playGloss = useCallback((glossText: string, append: boolean) => {
    const request = { id: ++avatarRequestIdRef.current, phrase: glossText, append }
    setAvatarRequests((list) => [...list.slice(1 - AVATAR_REQUEST_HISTORY), request])
    if (!append) setLastGloss(glossText)
  }, [])

  // Hands a resolved gloss to the avatar and reports anything that could not
  // be signed, instead of passing unplayable raw text through.
  const showTranslation = useCallback(
    (result: TranslationResult, used: EngineUsed) => {
      // Live speech often delivers a lone "the" or "is"; there is nothing to report.
      if (used === 'live' && !result.glossText && !result.skipped?.length) return
      setEngineUsed(used)
      const skipped = result.skipped ?? []
      if (skipped.length)
        setTranslationNotice(`Could not sign: ${skipped.slice(0, 3).join(' ')}${skipped.length > 3 ? '…' : ''}`)
      else setTranslationNotice(result.glossText ? null : 'Nothing in that message can be signed yet.')
      // Live mode queues each phrase behind the signs already playing.
      if (result.glossText) playGloss(result.glossText, used === 'live')
    },
    [playGloss],
  )

  // Live speech always uses the instant offline engine: a Gemini round trip per
  // word is exactly the multi-second stall live mode exists to avoid. The AI
  // engine still applies to typed messages.
  const signLiveChunk = useCallback(
    (chunk: string) => showTranslation(translateOffline(chunk, { fragment: true }), 'live'),
    [showTranslation],
  )
  const speech = useSpeechInput({ onTranscript: setTranslation, onLiveChunk: signLiveChunk })
  const { end: endSpeech } = speech

  useEffect(() => {
    if (!sign.active) return
    setHasOpenedSign(true)
    setAvatarVisited(true)
    setAuthOpen(false)
    setDashboardOpen(false)
    setAboutOpen(false)
    setStageSheetOpen(false)
    setMenuOpen(false)
    setAccountMenuOpen(false)
    setPipConfirm(false)
    cancelPendingTranslation()
    endSpeech('abort')
  }, [sign.active, cancelPendingTranslation, endSpeech])

  // Hybrid translation trigger: resolve raw input to ISL gloss (Gemini when
  // the engine toggle is "online", rule-based engine otherwise / on failure)
  // and only then hand the clean gloss string to the avatar. A newer call
  // aborts the previous fetch so fast typing and live speech never race.
  const dispatchTranslation = useCallback(
    async (rawText: string) => {
      const text = rawText.trim()
      if (!text) return

      translateAbortRef.current?.abort()
      translateAbortRef.current = null

      // Forced offline: skip the network entirely, resolve synchronously.
      if (translationEngineRef.current === 'offline') {
        showTranslation(translateOffline(text), 'offline')
        return
      }

      const controller = new AbortController()
      translateAbortRef.current = controller
      setIsTranslating(true)

      try {
        const result = await translateToGloss(text, controller.signal)
        if (controller.signal.aborted) return
        showTranslation(result, result.mode === 'online' ? 'online' : 'fallback')
      } catch (error) {
        if (!(error instanceof TranslationAbortedError)) {
          console.warn('[ISL] translation dispatch failed:', error)
        }
      } finally {
        if (translateAbortRef.current === controller) {
          translateAbortRef.current = null
          setIsTranslating(false)
        }
      }
    },
    [showTranslation],
  )

  const chooseTranslationEngine = (engine: TranslationMode) => {
    translationEngineRef.current = engine
    setTranslationEngine(engine)
    if (engine === 'offline') cancelPendingTranslation()
    // Show the selected engine until the next translation reports what it used.
    setEngineUsed(engine)
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          if (entry.target.id === 'try-it') setAvatarRevealed(true)
        }),
      { threshold: 0.14 },
    )
    document.querySelectorAll('.reveal, .reveal-group').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    setAccount(readSignedInAccount())
    setAvatarModel(readSharedAvatar(window.location.search))
  }, [])

  // A shared link (?text=…) opens with its message and signs it once the avatar loads.
  useEffect(() => {
    const text = readSharedText(window.location.search)
    if (!text) return
    setTranslation(text)
    setAvatarVisited(true)
    // On phones the avatar starts below the fold.
    document.getElementById('try-it')?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    void dispatchTranslation(text)
  }, [dispatchTranslation])

  // On phones the avatar opens the page, so it says hello once. A shared link,
  // or anything the visitor plays first, takes its place.
  useEffect(() => {
    if (!isPhone || greetedRef.current || avatarState !== 'ready') return
    greetedRef.current = true
    if (avatarRequestIdRef.current || reducedMotion || sign.active || readSharedText(window.location.search)) return
    playGloss('HELLO', false)
  }, [isPhone, avatarState, reducedMotion, sign.active, playGloss])

  // Phones get an empty message box with its hint instead of the sample text.
  useEffect(() => {
    if (matchMedia(PHONE_QUERY).matches && !readSharedText(window.location.search)) setTranslation('')
  }, [])

  // Each sign gets its own backdrop on phones; at rest the stage is coral.
  const signing = avatarState === 'signing'
  const stageColour: StageColour =
    isPhone && signing && !reducedMotion ? STAGE_COLOURS[progress.index % STAGE_COLOURS.length] : 'coral'

  useEffect(() => {
    if (!isPhone) return
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!meta) return
    let onStage = true
    const apply = () => {
      meta.content = onStage && !sign.active ? STAGE_HEX[stageColour] : PAGE_COLOUR
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        onStage = entry.isIntersecting
        apply()
      },
      { rootMargin: '0px 0px -95% 0px' },
    )
    if (avatarRegionRef.current) observer.observe(avatarRegionRef.current)
    apply()
    return () => {
      observer.disconnect()
      meta.content = PAGE_COLOUR
    }
  }, [isPhone, stageColour, sign.active])

  const runTranslation = () => {
    void dispatchTranslation(translation)
  }

  // Quick-phrase chips are already canonical vocabulary, so translate them with
  // the instant offline engine — no API round trip or loader needed.
  const playQuickPhrase = (word: string) => {
    cancelPendingTranslation()
    setTranslation(word)
    showTranslation(translateOffline(word), 'offline')
  }

  const toggleLiveMode = () => {
    if (!speech.live) cancelPendingTranslation()
    speech.toggleLive()
  }

  const editText = (text: string) => {
    setTranslation(text)
    setTranslationNotice(null)
  }

  const stopTranslation = () => {
    cancelPendingTranslation()
    endSpeech()
    setStopId((current) => current + 1)
  }

  const replay = () => {
    cancelPendingTranslation()
    playGloss(lastGloss, false)
  }

  const shareMessage = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(translation, window.location.href, avatarModel))
      setShared(true)
      window.setTimeout(() => setShared(false), 2000)
    } catch {
      setTranslationNotice('This browser blocked copying the link.')
    }
  }

  const resetAvatar = () => {
    cancelPendingTranslation()
    setResetId((current) => current + 1)
  }

  const scrollQuickPhrases = (direction: -1 | 1) => {
    quickPhrasesRef.current?.scrollBy({ left: direction * 260, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const openAuth = (mode: AuthMode) => {
    setAuthMode(mode)
    setAuthOpen(true)
  }

  const signOut = () => {
    signOutLocalAccount()
    setAccount(null)
    setAccountMenuOpen(false)
    setDashboardOpen(false)
    setAuthOpen(false)
  }

  // Phones show only what needs attention; the stage itself shows the rest.
  const alertText =
    speech.error ?? translationNotice ?? (shared ? 'Link copied' : isTranslating ? 'translating…' : null)
  const statusText =
    speech.error ?? translationNotice ?? (speech.live ? 'live translation is listening' : AVATAR_STATUS[avatarState])
  // Both workspace layouts show the same controls; the hidden one is inert.
  const inputControls = (
    <InputControls
      text={translation}
      speech={speech}
      onText={editText}
      onPlay={runTranslation}
      onLive={toggleLiveMode}
    />
  )
  const playbackButtons = (
    <PlaybackButtons
      canReplay={!!lastGloss && !speech.live && avatarState !== 'loading' && avatarState !== 'error'}
      canShare={!!translation.trim()}
      shared={shared}
      onStop={stopTranslation}
      onReset={resetAvatar}
      onReplay={replay}
      onShare={() => void shareMessage()}
    />
  )

  return (
    <>
      <a href="#top" className="site-skip-link">
        Skip to main content
      </a>
      <main
        className={`site-shell has-sign-story ${sign.active ? 'sign-mode-active' : ''}`}
        data-avatar={avatarModel}
        data-stage={stageColour}
        data-signing={signing || undefined}
        data-listening={speech.listening || speech.live || undefined}
        inert={sign.active || landingDialogOpen}
      >
        <header className={menuOpen ? 'topbar is-menu-open' : 'topbar'}>
          <a className="brand" href="#top" aria-label="yap & render home">
            <span className="brand-mark">
              <img src="/yap-render-logo-mark-96.png" alt="" />
            </span>
            <span>yap &amp; render</span>
          </a>
          <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            <a href="#why-it-matters" onClick={() => setMenuOpen(false)}>
              Why it matters
            </a>
            <Link href="/signs" onClick={() => setMenuOpen(false)}>
              Sign library
            </Link>
            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>
          </nav>
          <div className="auth-actions">
            {account ? (
              <div className="account-menu">
                <button
                  className="account-button"
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                >
                  <UserRound size={15} /> {account.name}
                </button>
                {accountMenuOpen && (
                  <div className="account-dropdown" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false)
                        setDashboardOpen(true)
                      }}
                    >
                      <LayoutDashboard size={15} /> Dashboard
                    </button>
                    <button type="button" role="menuitem" onClick={signOut}>
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button className="auth-link" onClick={() => openAuth('signin')}>
                  Sign in
                </button>
                <button className="nav-cta" onClick={() => openAuth('signup')}>
                  Sign up <UserPlus size={15} />
                </button>
              </>
            )}
          </div>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </header>

        <section
          className={isMaximized ? 'hero section-pad is-demo-maximized' : 'hero section-pad'}
          id="top"
          tabIndex={-1}
        >
          <motion.div
            className="hero-copy"
            initial={false}
            animate={sign.active ? 'hidden' : 'visible'}
            variants={{
              hidden: { transition: { staggerChildren: reducedMotion ? 0 : 0.04 } },
              visible: { transition: { staggerChildren: reducedMotion ? 0 : 0.05 } },
            }}
          >
            <motion.p variants={heroCopyItem} className="eyebrow">
              <span className="eyebrow-dot" /> <span className="eyebrow-wide">Language, without limits</span>
              <span className="eyebrow-phone">Speech to Indian Sign Language</span>
            </motion.p>
            <motion.h1 variants={heroCopyItem} className="hero-title">
              <span>Say it.</span>
              <span>
                <em>See it.</em>
              </span>
              <span>Share it.</span>
            </motion.h1>
            <motion.p variants={heroCopyItem} className="hero-lede">
              Yap & Render translates spoken language into Indian Sign Language, so more people can be part of the
              conversation.
            </motion.p>
            <motion.div variants={heroCopyItem} className="hero-actions">
              <a className="button button-dark" href="#try-it">
                See it in action <ArrowDownRight size={17} />
              </a>
              <a className="text-link" href="#how-it-works">
                Explore the idea <ArrowRight size={15} />
              </a>
            </motion.div>
            <motion.div variants={heroCopyItem} className="hero-highlights" aria-label="Yap and Render highlights">
              <span>ISL-first</span>
              <span>Real-time signs</span>
              <span>Human connection</span>
            </motion.div>
            <motion.p variants={heroCopyItem} className="hero-note">
              <Sparkles size={14} /> Built with and for the Indian Deaf community
            </motion.p>
          </motion.div>

          {/* The layout animation belongs to the sign-mode picture-in-picture move only; maximizing has its own settle-in. */}
          <motion.div
            layout={!reducedMotion}
            layoutDependency={sign.active}
            className={`avatar-stage reveal ${avatarRevealed ? 'is-visible' : ''} ${avatarOpening ? 'is-opening' : ''} ${sign.active ? 'sign-avatar-pip' : ''}`}
            id="try-it"
            transition={{ type: 'spring', stiffness: 170, damping: 25 }}
          >
            {sign.active && (
              <span className="sign-pip-label">
                Render <span>Still here with you</span>
              </span>
            )}
            {/* Painted inside the picture-in-picture, which sits above the button that takes its clicks. */}
            {sign.active && (
              <span className={pipConfirm ? 'sign-pip-hint is-active' : 'sign-pip-hint'} aria-hidden="true">
                Open avatar <ArrowUpRight size={12} />
              </span>
            )}
            <div className="terminal-window" aria-label="Yap and Render live translation workspace">
              <div className="terminal-chrome">
                <span className="chrome-dot red" />
                <span className="chrome-dot yellow" />
                <span className="chrome-dot green" />
                <span className="terminal-title">yap / render</span>
                <button
                  type="button"
                  className="terminal-maximize-toggle"
                  onClick={() => setIsMaximized((maximized) => !maximized)}
                  aria-label={isMaximized ? 'Restore avatar canvas size' : 'Maximize avatar canvas'}
                  aria-pressed={isMaximized}
                  title={isMaximized ? 'Restore size (Esc)' : 'Maximize canvas'}
                >
                  {isMaximized ? <Minimize2 size={16} strokeWidth={1.7} /> : <Maximize2 size={16} strokeWidth={1.7} />}
                </button>
              </div>
              <div
                className={
                  isMaximized ? 'terminal-body avatar-terminal-body is-maximized' : 'terminal-body avatar-terminal-body'
                }
              >
                <div className="avatar-workspace">
                  <div
                    ref={avatarRegionRef}
                    className={isMaximized ? 'avatar-canvas-shell is-maximized' : 'avatar-canvas-shell'}
                    aria-label="Interactive 3D avatar canvas ready for Indian Sign Language playback"
                  >
                    {isPhone && !sign.active && (
                      <StageWord progress={signing ? progress : NO_PROGRESS} reduced={reducedMotion} />
                    )}
                    {avatarVisited ? (
                      <Suspense
                        fallback={
                          <div className="avatar-load-placeholder" role="status">
                            Loading Render…
                          </div>
                        }
                      >
                        <AvatarPlayer
                          requests={avatarRequests}
                          model={avatarModel}
                          stopId={stopId}
                          resetId={resetId}
                          speed={speed}
                          lowPower={sign.active}
                          onStateChange={setAvatarState}
                          onProgress={setProgress}
                        />
                      </Suspense>
                    ) : (
                      <div className="avatar-load-placeholder" aria-hidden="true">
                        <Hand size={30} strokeWidth={1.2} />
                      </div>
                    )}
                    <span className="canvas-badge">
                      <span className="live-dot" /> ISL AVATAR · {avatarState}
                    </span>
                    <div
                      className={isTranslating ? 'engine-selector is-busy' : 'engine-selector'}
                      role="group"
                      aria-label="Translation engine"
                    >
                      <button
                        type="button"
                        className={translationEngine === 'online' ? 'is-selected' : ''}
                        onClick={() => chooseTranslationEngine('online')}
                        aria-pressed={translationEngine === 'online'}
                        title="Translate with Gemini AI (falls back to the offline engine automatically)"
                      >
                        <Sparkles size={10} /> AI
                      </button>
                      <button
                        type="button"
                        className={translationEngine === 'offline' ? 'is-selected' : ''}
                        onClick={() => chooseTranslationEngine('offline')}
                        aria-pressed={translationEngine === 'offline'}
                        title="Translate with the built-in offline rule engine"
                      >
                        Offline
                      </button>
                      <span className="engine-status" aria-live="polite">
                        {isTranslating ? 'translating…' : ENGINE_STATUS[engineUsed]}
                      </span>
                    </div>
                    <GlossStrip progress={progress} />
                    <div className="avatar-selector" role="group" aria-label="Choose avatar">
                      <span>AVATAR</span>
                      <button
                        type="button"
                        className={avatarModel === 'default' ? 'is-selected' : ''}
                        onClick={() => setAvatarModel('default')}
                        aria-pressed={avatarModel === 'default'}
                      >
                        Default
                      </button>
                      <button
                        type="button"
                        className={avatarModel === 'human' ? 'is-selected' : ''}
                        onClick={() => setAvatarModel('human')}
                        aria-pressed={avatarModel === 'human'}
                      >
                        Human
                      </button>
                    </div>
                  </div>
                  <aside
                    className="avatar-command-panel"
                    aria-label="Avatar playback and sign commands"
                    inert={!isMaximized}
                  >
                    <div className="avatar-command-input">{inputControls}</div>
                    <div className="avatar-command-actions">
                      {playbackButtons}
                      <SpeedControl className="avatar-speed" speed={speed} onSpeed={setSpeed} />
                    </div>
                    <p className="avatar-command-status" role="status">
                      {statusText}
                    </p>
                    <div className="avatar-command-list" aria-label="Try a supported sign">
                      {quickPhrases.map((word) => (
                        <button type="button" key={word} onClick={() => playQuickPhrase(word)}>
                          {word}
                        </button>
                      ))}
                    </div>
                  </aside>
                </div>
                {/* The live region in the footer already announces this text. */}
                {alertText && !isMaximized && (
                  <p className="stage-alert" aria-hidden="true">
                    {alertText}
                  </p>
                )}
                <div className="translator-controls" inert={isMaximized}>
                  {inputControls}
                </div>
                <div className="terminal-footer terminal-footer-live" inert={isMaximized}>
                  {playbackButtons}
                  <button
                    type="button"
                    className="terminal-play stage-settings"
                    aria-haspopup="dialog"
                    aria-label="Stage settings"
                    onClick={() => setStageSheetOpen(true)}
                  >
                    <SlidersHorizontal size={18} />
                  </button>
                  <span aria-live="polite">{statusText}</span>
                  <SpeedControl className="terminal-speed" speed={speed} onSpeed={setSpeed} />
                  <span className="terminal-time">ISL</span>
                </div>
                <div className="quick-phrases" aria-label="Try a supported sign" inert={isMaximized}>
                  <button
                    type="button"
                    className="quick-phrases-arrow"
                    onClick={() => scrollQuickPhrases(-1)}
                    aria-label="Show previous signs"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <div ref={quickPhrasesRef} className="quick-phrases-track">
                    {quickPhrases.map((word) => (
                      <button key={word} onClick={() => playQuickPhrase(word)}>
                        {word}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="quick-phrases-arrow"
                    onClick={() => scrollQuickPhrases(1)}
                    aria-label="Show more signs"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="marquee-band" aria-label="Product promise">
          <p className="sr-only">Voice, sign, understanding, belonging.</p>
          {/* Two identical groups: sliding by exactly one group loops without a seam. */}
          <div ref={marqueeTrackRef} className="marquee-track" aria-hidden="true">
            {[0, 1].map((group) => (
              <div className="marquee-group" key={group}>
                {marqueeGroup.map((word, index) => (
                  <span className="marquee-item" key={index}>
                    {word}
                    <span className="marquee-arrow">→</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        <ScrollySignToText onTry={sign.open} />

        <section className="feature-section section-pad" id="how-it-works">
          <div className="feature-heading reveal-group">
            <p className="eyebrow">
              <span className="eyebrow-dot" /> From yap to render
            </p>
            <h2 className="split-lines">
              <span>
                <span>One conversation.</span>
              </span>
              <span>
                <span>
                  <em>Two ways to be heard.</em>
                </span>
              </span>
            </h2>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, text }, index) => (
              <article className="feature-card reveal-group" key={title}>
                <span className="feature-number">0{index + 1}</span>
                <div className="feature-icon">
                  <Icon size={22} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="proof-band reveal-group" id="why-it-matters">
          <div>
            <strong>01</strong>
            <span>shared language</span>
          </div>
          <div>
            <strong>∞</strong>
            <span>possibilities to connect</span>
          </div>
          <div>
            <strong>
              <span className="sr-only">100%</span>
              <CountUp to={100} suffix="%" />
            </strong>
            <span>human at the centre</span>
          </div>
        </section>

        <section className="final-cta section-pad reveal-group" id="about">
          <div className="cta-symbol">
            <AudioLines size={28} />
          </div>
          <p className="eyebrow">A more connected future</p>
          <h2 className="split-lines">
            <span>
              <span>Let&apos;s make room</span>
            </span>
            <span>
              <span>
                for <em>every voice.</em>
              </span>
            </span>
          </h2>
          <p>We&apos;re early, curious, and building in the open.</p>
          <button type="button" className="button button-coral" onClick={(event) => openAbout(event.currentTarget)}>
            About Us <ArrowRight size={17} />
          </button>
        </section>

        <footer className="footer reveal-group">
          <a className="brand" href="#top" aria-label="yap & render home">
            <span className="brand-mark">
              <img src="/yap-render-logo-mark-96.png" alt="" />
            </span>
            <span>yap &amp; render</span>
          </a>
          <span>Made for more ways to connect.</span>
          <span>© 2026 Yap & Render</span>
        </footer>
        <CameraModeTile hidden={sign.active || isMaximized} onOpen={sign.open} />
      </main>

      <AnimatePresence>
        {authOpen && (
          <AuthDialog
            key="auth"
            dialogRef={authDialogRef}
            initialMode={authMode}
            reduced={reducedMotion}
            onSignedIn={(signedIn) => {
              setAccount(signedIn)
              setAuthOpen(false)
            }}
            onClose={closeAuth}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {dashboardOpen && account && (
          <DashboardDialog
            key="dashboard"
            dialogRef={dashboardDialogRef}
            account={account}
            voiceLanguage={SPEECH_LANGUAGES[speech.language].name}
            reduced={reducedMotion}
            onClose={closeDashboard}
            onOpenTranslator={() => {
              setDashboardOpen(false)
              document.getElementById('try-it')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {stageSheetOpen && (
          <StageSheet
            key="stage"
            dialogRef={stageSheetRef}
            reduced={reducedMotion}
            model={avatarModel}
            engine={translationEngine}
            engineStatus={isTranslating ? 'translating…' : ENGINE_STATUS[engineUsed]}
            speed={speed}
            onModel={setAvatarModel}
            onEngine={chooseTranslationEngine}
            onSpeed={setSpeed}
            onReset={resetAvatar}
            onClose={closeStageSheet}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aboutOpen && (
          <AboutDialog
            key="about"
            dialogRef={aboutDialogRef}
            origin={aboutOrigin}
            reduced={reducedMotion}
            onClose={closeAbout}
          />
        )}
      </AnimatePresence>

      <div
        className={sign.active ? 'sign-dialog-root' : undefined}
        inert={!sign.active && landingDialogOpen}
        role={sign.active ? 'dialog' : undefined}
        aria-modal={sign.active ? true : undefined}
        aria-labelledby={sign.active ? 'sign-stage-title' : undefined}
      >
        {!sign.active && !hasOpenedSign && <div id="sign-stage" hidden />}
        {(sign.active || hasOpenedSign) && (
          <Suspense
            fallback={
              <section
                id="sign-stage"
                className="sign-stage sign-stage-loading"
                aria-hidden={!sign.active}
                inert={!sign.active}
                style={{ opacity: sign.active ? 1 : 0, pointerEvents: sign.active ? 'auto' : 'none' }}
              >
                <div className="sign-loading-card">
                  <h2 id="sign-stage-title" className="sign-sr-only">
                    You Sign. We Speak.
                  </h2>
                  <p role="status">Opening your signing space…</p>
                  <button
                    type="button"
                    autoFocus
                    className="sign-stage-close"
                    aria-label="Close Sign to Text"
                    onClick={() => sign.close()}
                  >
                    <X size={20} />
                  </button>
                </div>
              </section>
            }
          >
            <SignStage
              active={sign.active}
              status={sign.status}
              origin={sign.origin}
              attachVideo={sign.attachVideo}
              onAccept={sign.acceptPrivacy}
              onRetry={sign.requestCamera}
              onPause={sign.pauseCamera}
              onClose={sign.close}
              onAvatarPreview={setPipVisible}
            />
          </Suspense>
        )}
        {/* The picture-in-picture itself sits in the inert page, so this button covers it to make it clickable. */}
        {sign.active && pipVisible && (
          <button
            ref={pipOpenRef}
            type="button"
            className="sign-pip-open"
            aria-label="Open the 3D avatar"
            aria-expanded={pipConfirm}
            aria-controls="sign-pip-confirm"
            onClick={() => setPipConfirm((open) => !open)}
          />
        )}
        <AnimatePresence>
          {sign.active && pipVisible && pipConfirm && (
            <PipConfirm
              key="pip-confirm"
              reduced={reducedMotion}
              onOpen={openAvatarFromSign}
              onStay={() => {
                setPipConfirm(false)
                pipOpenRef.current?.focus({ preventScroll: true })
              }}
            />
          )}
        </AnimatePresence>
        <Dock
          signActive={sign.active}
          cameraLive={sign.status === 'live'}
          onSign={sign.open}
          onExit={sign.close}
          onAbout={openAbout}
        />
      </div>
    </>
  )
}
