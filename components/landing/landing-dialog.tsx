'use client'

import type { ReactNode, RefObject } from 'react'
import { motion, useIsPresent } from 'motion/react'

/**
 * Backdrop and card motion for the account and dashboard dialogs: the card
 * springs up into place and drops away on close. The leaving dialog is inert,
 * since the page behind it is live again while it fades.
 */
export function LandingDialog({ dialogRef, backdropClassName, cardClassName, labelledBy, reduced, onClose, children }: {
  dialogRef: RefObject<HTMLElement | null>; backdropClassName?: string; cardClassName: string; labelledBy: string
  reduced: boolean; onClose: () => void; children: ReactNode
}) {
  const isPresent = useIsPresent()
  return <motion.div className={backdropClassName ? `auth-backdrop ${backdropClassName}` : 'auth-backdrop'} role="presentation" onMouseDown={onClose} inert={!isPresent}
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: .2, delay: reduced ? 0 : .06 } }} transition={{ duration: reduced ? .15 : .25 }}>
    <motion.section ref={dialogRef} tabIndex={-1} className={cardClassName} role="dialog" aria-modal="true" aria-labelledby={labelledBy} onMouseDown={(event) => event.stopPropagation()}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 26, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduced ? { opacity: 0, transition: { duration: .15 } } : { opacity: 0, y: 14, scale: .98, transition: { duration: .2, ease: [.7, 0, .84, 0] } }}
      transition={reduced ? { duration: .15 } : { type: 'spring', stiffness: 320, damping: 28, opacity: { duration: .2 } }}>
      {children}
    </motion.section>
  </motion.div>
}
