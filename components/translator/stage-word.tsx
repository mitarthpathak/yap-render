'use client'

import { AnimatePresence, motion } from 'motion/react'
import { readableSignLabel } from '@/lib/islVocabulary'
import type { SignProgress } from '@/components/avatar/AvatarPlayer'

/** Backdrop colours; app/mobile.css defines what each looks like. */
export const STAGE_COLOURS = ['lime', 'ink', 'cream', 'coral'] as const
export type StageColour = (typeof STAGE_COLOURS)[number]

/** Capitals of the display face average about this many ems, letter-spacing included. */
const CAPITAL_WIDTH = 0.69
const ROWS = 7

/** What the avatar is signing right now: a word, or one letter of a fingerspelled word. */
function currentSign({ signs, index, letter }: SignProgress) {
  const sign = signs[index]
  if (!sign) return null
  const { id, token } = sign
  if (token.includes('-') || token.length === 1) {
    const letters = Array.from(token.replaceAll('-', ''))
    const place = Math.min(letter, letters.length - 1)
    return { key: `${id}-${place}`, text: letters[place] ?? '' }
  }
  return { key: String(id), text: readableSignLabel(token) }
}

/**
 * The poster behind the avatar on phones: the current sign in giant type,
 * repeated down the stage. Decorative; the caption strip carries the text.
 */
export function StageWord({ progress, reduced }: { progress: SignProgress; reduced: boolean }) {
  const sign = currentSign(progress)
  const longest = sign ? Math.max(...sign.text.split(' ').map((word) => word.length)) : 1
  // Percent of the stage width, so the longest word runs edge to edge.
  const size = Math.min(sign && sign.text.length === 1 ? 84 : 46, 94 / (longest * CAPITAL_WIDTH))
  return (
    <div className="stage-word" aria-hidden="true">
      <AnimatePresence initial={false}>
        {sign && (
          <motion.div
            key={sign.key}
            className={sign.text.length === 1 ? 'stage-word-poster is-letter' : 'stage-word-poster'}
            style={{ fontSize: `${size}cqw` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.14 } }}
            transition={{ duration: reduced ? 0 : 0.12 }}
          >
            {Array.from({ length: sign.text.length === 1 ? 1 : ROWS }, (_, row) => (
              <motion.span
                key={row}
                initial={reduced ? false : { y: '55%', scaleY: 0.4 }}
                animate={{ y: '0%', scaleY: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 30, delay: row * 0.025 }}
              >
                {sign.text}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
