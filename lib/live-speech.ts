export type SpeechResultLike = ArrayLike<{ transcript: string }> & { isFinal?: boolean }

export type HeardSpeech = {
  transcript: string
  words: string[]
  finalWordCount: number
  allFinal: boolean
}

export function readSpeechResults(results: ArrayLike<SpeechResultLike>): HeardSpeech {
  const segments: string[] = []
  let finalWordCount = 0
  let allFinal = true
  for (let index = 0; index < results.length; index += 1) {
    const result = results[index]
    const text = (result[0]?.transcript || '').replace(/\s+/g, ' ').trim()
    if (!result.isFinal) allFinal = false
    if (!text) continue
    segments.push(text)
    if (result.isFinal && allFinal) finalWordCount += text.split(' ').length
  }
  const transcript = segments.join(' ')
  return { transcript, words: transcript ? transcript.split(' ') : [], finalWordCount, allFinal }
}

const sameWord = (left: string, right: string) =>
  left.toLowerCase().replace(/[.,!?;:"]/g, '') === right.toLowerCase().replace(/[.,!?;:"]/g, '')

// final words are sent directly. last interim word is held, also words which can become a bigger sign (THANK YOU, HOW MUCH).
// if recognizer change an old word then send again from there
export function planLiveCommit(
  committed: readonly string[],
  heard: Pick<HeardSpeech, 'words' | 'finalWordCount' | 'allFinal'>,
  phraseHoldBack: (words: string[]) => number = () => 0,
): { chunk: string; committed: string[] } {
  const { words, allFinal } = heard
  const finalWords = Math.min(heard.finalWordCount, words.length)
  let stable = words.length
  if (!allFinal) {
    stable = finalWords + Math.max(0, words.length - finalWords - 1)
    stable = Math.max(finalWords, stable - phraseHoldBack(words.slice(0, stable)))
  }
  const target = words.slice(0, stable)
  let shared = 0
  while (shared < committed.length && shared < target.length && sameWord(committed[shared], target[shared])) shared += 1
  // result got shorter, keep what is signed and wait
  if (shared === target.length) return { chunk: '', committed: [...committed] }
  return { chunk: target.slice(shared).join(' '), committed: target }
}

export function appendSpeechHistory(history: string, transcript: string, maxWords = 80) {
  const words = `${history} ${transcript}`.trim().split(/\s+/).filter(Boolean)
  return words.slice(-maxWords).join(' ')
}
