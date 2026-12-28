'use client'

import { Check, Link2, Mic, MicOff, Play, Repeat, Square } from 'lucide-react'
import { SPEECH_LANGUAGES, type SpeechInput } from '@/lib/use-speech-input'

/** Text box with Play, Voice, Live and voice-language buttons; used by both workspace layouts. */
export function InputControls({
  text,
  speech,
  onText,
  onPlay,
  onLive,
}: {
  text: string
  speech: SpeechInput
  onText: (text: string) => void
  onPlay: () => void
  onLive: () => void
}) {
  const language = SPEECH_LANGUAGES[speech.language]
  return (
    <>
      <input
        value={text}
        onChange={(event) => onText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) onPlay()
        }}
        aria-label="Text to translate into Indian Sign Language"
        placeholder="Type a message, then press Enter…"
        enterKeyHint="go"
      />
      <button
        type="button"
        onClick={onPlay}
        className="voice-input translate-submit"
        aria-label="Play: sign the typed message"
        title="Sign the typed message (Enter)"
        disabled={!text.trim()}
      >
        <Play size={13} fill="currentColor" />
        <span>Play</span>
      </button>
      <button
        type="button"
        onClick={speech.toggleVoice}
        className={speech.listening ? 'voice-input is-listening' : 'voice-input'}
        aria-label={speech.listening ? 'Stop voice input' : 'Start voice input'}
        title={
          speech.supported
            ? speech.listening
              ? 'Stop listening'
              : 'Speak your message'
            : 'Voice input is not supported in this browser'
        }
        disabled={!speech.supported}
      >
        {speech.listening ? <MicOff size={15} /> : <Mic size={15} />}
        {/* Phones have room for the longer label; app/mobile.css swaps them. */}
        <span className="voice-label">{speech.listening ? 'Listening' : 'Voice'}</span>
        <span className="voice-label-long">{speech.listening ? 'Listening…' : 'Tap to speak'}</span>
      </button>
      <button
        type="button"
        onClick={onLive}
        className={speech.live ? 'live-translation is-active' : 'live-translation'}
        aria-pressed={speech.live}
        disabled={!speech.supported}
        title="Sign continuously while you speak"
      >
        <span /> Live
      </button>
      <button
        type="button"
        onClick={speech.toggleLanguage}
        className="live-translation speech-language"
        aria-label={`${language.short}: voice language ${language.name}. Switch language`}
        title="Switch voice language (English / Hindi)"
        disabled={!speech.supported}
      >
        {language.short}
      </button>
    </>
  )
}

/** Stop, Reset, Replay and Share, for either workspace layout. */
export function PlaybackButtons({
  canReplay,
  canShare,
  shared,
  onStop,
  onReset,
  onReplay,
  onShare,
}: {
  canReplay: boolean
  canShare: boolean
  shared: boolean
  onStop: () => void
  onReset: () => void
  onReplay: () => void
  onShare: () => void
}) {
  return (
    <>
      <button
        type="button"
        onClick={onStop}
        className="terminal-play terminal-stop playback-stop"
        aria-label="Stop translation"
        title="Stop translation"
      >
        <Square size={11} fill="currentColor" />
      </button>
      <button
        type="button"
        onClick={onReset}
        className="terminal-play terminal-stop playback-reset"
        aria-label="Reset avatar"
        title="Reset avatar to rest pose"
      >
        <span aria-hidden="true">↺</span>
      </button>
      <button
        type="button"
        onClick={onReplay}
        className="terminal-play playback-replay"
        aria-label="Replay the last signs"
        title="Replay the last signs"
        disabled={!canReplay}
      >
        <Repeat size={13} />
      </button>
      <button
        type="button"
        onClick={onShare}
        className="terminal-play"
        aria-label={shared ? 'Link copied' : 'Copy a link to this message'}
        title="Copy a link that signs this message"
        disabled={!canShare}
      >
        {shared ? <Check size={14} /> : <Link2 size={14} />}
      </button>
    </>
  )
}

export function SpeedControl({
  className,
  speed,
  onSpeed,
}: {
  className: string
  speed: number
  onSpeed: (speed: number) => void
}) {
  return (
    <label className={className} title="Animation speed">
      Speed
      <input
        type="range"
        min="0.5"
        max="3"
        step="0.25"
        value={speed}
        aria-label="Animation speed"
        aria-valuetext={`${speed} times`}
        onChange={(event) => onSpeed(Number(event.target.value))}
      />
      <span aria-hidden="true">{speed}×</span>
    </label>
  )
}
