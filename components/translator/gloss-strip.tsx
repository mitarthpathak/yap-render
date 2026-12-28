'use client'

import { useEffect, useRef } from 'react'
import { readableSignLabel } from '@/lib/islVocabulary'
import type { SignProgress } from '@/components/avatar/AvatarPlayer'

/**
 * The signs being played, in ISL order, with the current one highlighted. For
 * a fingerspelled word it also marks the letter on the avatar's hand.
 */
export function GlossStrip({ progress }: { progress: SignProgress }) {
  const stripRef = useRef<HTMLOListElement>(null)
  const { signs, index, letter } = progress

  // Only the strip scrolls; scrollIntoView would also move the page.
  useEffect(() => {
    const strip = stripRef.current
    const current = strip?.children[index] as HTMLElement | undefined
    if (strip && current) strip.scrollLeft = current.offsetLeft - (strip.clientWidth - current.offsetWidth) / 2
  }, [index, signs])

  if (!signs.length) return null
  return (
    <ol ref={stripRef} className="gloss-strip" aria-label="Signs in this translation, in ISL order" tabIndex={0}>
      {signs.map(({ id, token }, position) => {
        const current = position === index
        const letters =
          token.includes('-') || token.length === 1 || !Number.isNaN(Number(token)) ? token.replaceAll('-', '') : ''
        const spelled = letters.length > 1
        return (
          <li
            key={id}
            className={`${current ? 'is-current' : position < index ? 'is-played' : ''} ${spelled ? 'is-spelled' : ''}`}
            aria-current={current ? 'step' : undefined}
          >
            {spelled ? (
              <>
                <span className="sign-sr-only">{letters}, fingerspelled</span>
                <span aria-hidden="true">
                  {Array.from(letters, (character, place) => (
                    <span key={place} className={current && place === letter ? 'is-letter' : undefined}>
                      {character}
                    </span>
                  ))}
                </span>
              </>
            ) : (
              readableSignLabel(token)
            )}
          </li>
        )
      })}
    </ol>
  )
}
