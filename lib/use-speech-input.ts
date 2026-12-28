import { useCallback, useEffect, useRef, useState } from 'react'
import { trailingPhrasePrefixLength } from '@/components/avatar/textToGloss'
import { appendSpeechHistory, planLiveCommit, readSpeechResults, type HeardSpeech } from './live-speech'

type SpeechRecognitionResult = ArrayLike<{ transcript: string }> & { isFinal?: boolean }
type SpeechRecognitionConstructor = new () => {
  continuous: boolean
  interimResults: boolean
  lang: string
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: ((event: { error?: string }) => void) | null
  onresult: ((event: { resultIndex: number; results: ArrayLike<SpeechRecognitionResult> }) => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechState = 'idle' | 'starting' | 'listening' | 'stopping'

// Errors after which retrying cannot help, so live mode stops and explains why.
const SPEECH_ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser settings to use voice input.',
  'service-not-allowed': 'Microphone access is blocked. Allow it in your browser settings to use voice input.',
  'audio-capture': 'No microphone was found. Connect one and try again.',
  'language-not-supported': 'This browser cannot recognise speech in the selected voice language.',
  network: 'Voice recognition lost its network connection. Check your connection and try again.',
}
const TERMINAL_SPEECH_ERRORS = new Set([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'language-not-supported',
])
const MAX_SPEECH_RETRIES = 3

export type SpeechLang = 'en-IN' | 'hi-IN'
export const SPEECH_LANGUAGES: Record<SpeechLang, { short: string; name: string }> = {
  'en-IN': { short: 'EN', name: 'English (India)' },
  'hi-IN': { short: 'HI', name: 'Hindi' },
}

export type SpeechInput = ReturnType<typeof useSpeechInput>

/**
 * Web Speech capture for the translator. "Voice" fills the text box once;
 * "Live" keeps listening, restarts the service when it times out, and hands
 * over words as soon as they are stable.
 */
export function useSpeechInput({
  onTranscript,
  onLiveChunk,
}: {
  /** Everything heard so far in this run. */
  onTranscript: (text: string) => void
  /** Newly settled words in live mode, in spoken order. */
  onLiveChunk: (chunk: string) => void
}) {
  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const [live, setLive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [language, setLanguage] = useState<SpeechLang>('en-IN')
  const languageRef = useRef<SpeechLang>('en-IN')
  const recognitionRef = useRef<InstanceType<SpeechRecognitionConstructor> | null>(null)
  const stateRef = useRef<SpeechState>('idle')
  const restartTimerRef = useRef<number | null>(null)
  const restartFailuresRef = useRef(0)
  // Text heard by earlier sessions of one auto-restarted live run, and the
  // current session's latest results, so a service restart keeps the history.
  const historyRef = useRef('')
  const lastHeardRef = useRef<HeardSpeech | null>(null)
  const liveRef = useRef(false)
  // The words of the current recognition session already handed to the avatar.
  const committedRef = useRef<string[]>([])
  const handlersRef = useRef({ onTranscript, onLiveChunk })
  useEffect(() => {
    handlersRef.current = { onTranscript, onLiveChunk }
  }, [onTranscript, onLiveChunk])

  const setLiveMode = useCallback((next: boolean) => {
    liveRef.current = next
    setLive(next)
  }, [])

  const clearRestart = useCallback(() => {
    if (restartTimerRef.current === null) return
    window.clearTimeout(restartTimerRef.current)
    restartTimerRef.current = null
  }, [])

  // Ends voice capture of either kind. Live mode is cleared first so neither
  // onend nor an already scheduled restart can bring the microphone back.
  const end = useCallback(
    (how: 'stop' | 'abort' = 'stop') => {
      setLiveMode(false)
      committedRef.current = []
      clearRestart()
      const recognition = recognitionRef.current
      if (!recognition || stateRef.current === 'idle') return
      stateRef.current = 'stopping'
      try {
        if (how === 'abort') recognition.abort()
        else recognition.stop()
      } catch {
        /* Already ended. */
      }
    },
    [clearRestart, setLiveMode],
  )

  const start = () => {
    const recognition = recognitionRef.current
    if (!recognition || stateRef.current !== 'idle') return
    setError(null)
    historyRef.current = ''
    lastHeardRef.current = null
    restartFailuresRef.current = 0
    stateRef.current = 'starting'
    recognition.lang = languageRef.current
    try {
      recognition.start()
    } catch {
      stateRef.current = 'idle'
      setLiveMode(false)
      setError('Voice input could not start. Try again in a moment.')
    }
  }

  useEffect(() => {
    const speechWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor
      webkitSpeechRecognition?: SpeechRecognitionConstructor
    }
    const SpeechRecognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition
    if (!SpeechRecognition) return

    setSupported(true)
    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = languageRef.current
    // Sends whatever the stable-word rules decided is new for the avatar.
    const commitLive = (heard: HeardSpeech) => {
      const plan = planLiveCommit(committedRef.current, heard, trailingPhrasePrefixLength)
      committedRef.current = plan.committed
      if (plan.chunk) handlersRef.current.onLiveChunk(plan.chunk)
    }
    recognition.onstart = () => {
      stateRef.current = 'listening'
      setListening(true)
      // A fresh recognition session restarts `event.results` from index 0.
      committedRef.current = []
      lastHeardRef.current = null
      restartFailuresRef.current = 0
    }
    recognition.onend = () => {
      stateRef.current = 'idle'
      setListening(false)
      const heard = lastHeardRef.current
      lastHeardRef.current = null
      if (heard) {
        // Words still held back when the service ended the session are final now.
        if (liveRef.current) commitLive({ ...heard, allFinal: true, finalWordCount: heard.words.length })
        historyRef.current = appendSpeechHistory(historyRef.current, heard.transcript)
      }
      if (!liveRef.current) return
      clearRestart()
      restartTimerRef.current = window.setTimeout(
        () => {
          restartTimerRef.current = null
          // Re-check: Stop, camera mode or unmount may have happened in the gap.
          if (!liveRef.current || stateRef.current !== 'idle') return
          stateRef.current = 'starting'
          try {
            recognition.start()
          } catch {
            stateRef.current = 'idle'
          }
        },
        220 * 2 ** restartFailuresRef.current,
      )
    }
    recognition.onerror = (event) => {
      const code = event.error ?? 'unknown'
      // Silence and our own abort() are normal; live mode simply restarts.
      if (code === 'no-speech' || code === 'aborted') return
      if (!TERMINAL_SPEECH_ERRORS.has(code)) {
        restartFailuresRef.current += 1
        if (liveRef.current && restartFailuresRef.current <= MAX_SPEECH_RETRIES) return
      }
      setLiveMode(false)
      clearRestart()
      setError(SPEECH_ERROR_MESSAGES[code] ?? 'Voice input stopped unexpectedly. Try again.')
    }
    recognition.onresult = (event) => {
      const heard = readSpeechResults(event.results)
      lastHeardRef.current = heard
      if (heard.words.length) restartFailuresRef.current = 0
      handlersRef.current.onTranscript(appendSpeechHistory(historyRef.current, heard.transcript))
      // Don't wait for the speaker to stop: each word becomes signable as soon
      // as the recognizer moves past it, so the avatar starts almost at once.
      if (liveRef.current) commitLive(heard)
    }
    recognitionRef.current = recognition

    return () => {
      liveRef.current = false
      clearRestart()
      recognition.onstart = null
      recognition.onend = null
      recognition.onerror = null
      recognition.onresult = null
      recognition.abort()
      recognitionRef.current = null
      stateRef.current = 'idle'
    }
  }, [clearRestart, setLiveMode])

  const toggleVoice = () => {
    if (stateRef.current === 'starting') return
    if (stateRef.current !== 'idle' || liveRef.current) end()
    else start()
  }

  const toggleLive = () => {
    if (liveRef.current) {
      end()
      return
    }
    setLiveMode(true)
    committedRef.current = []
    start()
  }

  // The recognizer reads its language when it starts, so switching ends any
  // capture in progress; the next Voice or Live press uses the new language.
  const toggleLanguage = () => {
    const next: SpeechLang = languageRef.current === 'en-IN' ? 'hi-IN' : 'en-IN'
    languageRef.current = next
    setLanguage(next)
    if (stateRef.current !== 'idle' || liveRef.current) end()
  }

  return { supported, listening, live, liveRef, error, language, end, toggleVoice, toggleLive, toggleLanguage }
}
