export type SpeechLanguage = 'en-IN' | 'hi-IN'

// Some engines (notably Android) report tags as "en_IN" or in lower case.
const languageTag = (lang: string) => lang.replace(/_/g, '-').toLowerCase()

export function speechVoices(language: SpeechLanguage) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  const wanted = languageTag(language)
  const exact = (voice: SpeechSynthesisVoice) => Number(languageTag(voice.lang) === wanted)
  return speechSynthesis
    .getVoices()
    .filter((voice) => languageTag(voice.lang).split('-')[0] === wanted.split('-')[0])
    .sort((a, b) => Number(b.localService) - Number(a.localService) || exact(b) - exact(a))
}

export function speakText(
  text: string,
  language: SpeechLanguage,
  voice: SpeechSynthesisVoice | undefined,
  onState: (state: 'speaking' | 'idle' | 'error') => void,
) {
  const speech = window.speechSynthesis
  speech.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = language
  if (voice) utterance.voice = voice
  let cancelled = false
  utterance.onstart = () => {
    if (!cancelled) onState('speaking')
  }
  utterance.onend = () => {
    if (!cancelled) onState('idle')
  }
  utterance.onerror = () => {
    if (!cancelled) onState('error')
  }
  speech.speak(utterance)
  return () => {
    cancelled = true
    speech.cancel()
  }
}
