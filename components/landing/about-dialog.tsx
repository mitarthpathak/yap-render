'use client'

import type { RefObject } from 'react'
import { motion, useIsPresent, type Variants } from 'motion/react'
import { X } from 'lucide-react'

const team = [
  {
    name: 'Mitarth Pathak',
    role: 'Engineering, UI & 3D',
    image: null,
    linkedin: 'https://www.linkedin.com/in/mitarth-pathak/',
  },
  {
    name: 'Navneet Singh',
    role: 'Technology & AI',
    image: null,
    linkedin: 'https://www.linkedin.com/in/navneet-singh99/',
  },
  { name: 'Gaurav Soni', role: 'Design & Experience', image: null },
  {
    name: 'Deep Panchal',
    role: 'Product & Vision',
    image: null,
    linkedin: 'https://www.linkedin.com/in/deep-panchal-3a1474399/',
  },
  {
    name: 'Nooren Qureshi',
    role: 'Research & Community',
    image: null,
    linkedin: 'https://www.linkedin.com/in/nooren-qureshi-803a27381/',
  },
]

export type AboutOrigin = { x: number; y: number }

const aboutEaseOut = [0.16, 1, 0.3, 1] as const
const aboutEaseIn = [0.7, 0, 0.84, 0] as const

/**
 * The About card opens in two beats: a small tile flies out of its opener and
 * stretches into a bar, then unfolds to full height. Only once the card has
 * landed do its contents arrive, one after another. Closing plays it back.
 */
export function AboutDialog({
  dialogRef,
  origin,
  reduced,
  onClose,
}: {
  dialogRef: RefObject<HTMLElement | null>
  origin: AboutOrigin
  reduced: boolean
  onClose: () => void
}) {
  // While the exit plays the page is live again, so the leaving card takes no input.
  const isPresent = useIsPresent()
  const fadeOut = { opacity: 0, transition: { duration: 0.12 } }
  const backdrop: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: reduced ? 0.15 : 0.3 } },
    exit: { opacity: 0, transition: { duration: reduced ? 0.15 : 0.25, delay: reduced ? 0 : 0.25 } },
  }
  const card: Variants = reduced
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.15 } },
        exit: { opacity: 0, transition: { duration: 0.15 } },
      }
    : {
        hidden: { opacity: 0, x: origin.x, y: origin.y, scaleX: 0.06, scaleY: 0.06, '--about-shadow': '0px' },
        visible: {
          opacity: 1,
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          '--about-shadow': '14px',
          transition: {
            default: { duration: 0.42, ease: aboutEaseOut },
            opacity: { duration: 0.12 },
            scaleY: { delay: 0.34, type: 'spring', stiffness: 210, damping: 22 },
            '--about-shadow': { delay: 0.62, duration: 0.32, ease: aboutEaseOut },
            delayChildren: 0.5,
            staggerChildren: 0.055,
          },
        },
        exit: {
          opacity: 0,
          x: origin.x,
          y: origin.y,
          scaleX: 0.06,
          scaleY: 0.06,
          '--about-shadow': '0px',
          transition: {
            '--about-shadow': { duration: 0.12 },
            scaleY: { delay: 0.08, duration: 0.2, ease: aboutEaseIn },
            default: { delay: 0.24, duration: 0.26, ease: aboutEaseIn },
            opacity: { delay: 0.42, duration: 0.08 },
          },
        },
      }
  const rise = (distance: number, blur: number): Variants => ({
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: distance, filter: `blur(${blur}px)` },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: reduced
        ? { duration: 0.15 }
        : { type: 'spring', stiffness: 220, damping: 24, opacity: { duration: 0.3 }, filter: { duration: 0.35 } },
    },
    exit: fadeOut,
  })
  const item = rise(18, 6)
  const heading = rise(34, 10)
  const pop = (from: number, rotate: number): Variants => ({
    hidden: reduced ? { opacity: 0 } : { opacity: 0, scale: from, rotate },
    visible: {
      opacity: 1,
      scale: 1,
      rotate: 0,
      transition: reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 300, damping: 15 },
    },
    exit: fadeOut,
  })
  const wordmark: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, x: -24, filter: 'blur(6px)' },
    visible: {
      opacity: 1,
      x: 0,
      filter: 'blur(0px)',
      transition: reduced
        ? { duration: 0.15 }
        : { type: 'spring', stiffness: 200, damping: 22, opacity: { duration: 0.3 }, filter: { duration: 0.35 } },
    },
  }
  const group = (stagger: number): Variants => ({
    hidden: {},
    visible: { transition: { staggerChildren: reduced ? 0 : stagger } },
  })
  // The member cells arrive with the grid; each one's contents then pop in turn.
  const teamGrid: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduced
        ? { duration: 0.15 }
        : {
            type: 'spring',
            stiffness: 200,
            damping: 24,
            opacity: { duration: 0.3 },
            delayChildren: 0.12,
            staggerChildren: 0.08,
          },
    },
    exit: fadeOut,
  }
  const memberText = rise(10, 4)

  return (
    <motion.div
      className="auth-backdrop about-backdrop"
      role="presentation"
      onMouseDown={onClose}
      inert={!isPresent}
      variants={backdrop}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <motion.section
        ref={dialogRef}
        tabIndex={-1}
        className="about-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        onMouseDown={(event) => event.stopPropagation()}
        variants={card}
      >
        <motion.button
          className="auth-close"
          onClick={onClose}
          aria-label="Close About Us dialog"
          variants={pop(0.5, -90)}
        >
          <X size={18} />
        </motion.button>
        <motion.div className="about-identity" variants={{ ...group(0.12), exit: fadeOut }}>
          <motion.span className="about-logo-mark" variants={pop(0.3, -30)}>
            <img src="/yap-render-logo-mark-320.png" alt="Yap & Render logo" />
          </motion.span>
          <motion.p className="about-logo-wordmark" variants={wordmark}>
            yap <span>&amp;</span> render
          </motion.p>
        </motion.div>
        <motion.p className="eyebrow" variants={item}>
          About us
        </motion.p>
        <motion.h2 id="about-title" variants={heading}>
          Making space for
          <br />
          <em>every voice.</em>
        </motion.h2>
        <motion.p className="about-copy" variants={item}>
          Yap &amp; Render is building a more connected future through language and technology.
        </motion.p>
        <motion.p className="about-copy" variants={item}>
          We turn spoken words into Indian Sign Language, helping conversations feel more open and human.
        </motion.p>
        <motion.p className="about-copy" variants={item}>
          Our work brings together thoughtful design, accessible technology, and real community needs.
        </motion.p>
        <motion.p className="about-copy" variants={item}>
          Together, we are creating more ways for people to be heard, understood, and included.
        </motion.p>
        <motion.div className="about-team" aria-label="Yap and Render team" variants={teamGrid}>
          {team.map((member) => (
            <motion.div className="about-member" key={member.name} variants={group(0.05)}>
              <motion.div
                className="about-member-avatar"
                aria-label={`${member.name} profile picture`}
                variants={pop(0.4, 0)}
              >
                {member.image ? <img src={member.image} alt="" /> : member.name.charAt(0)}
              </motion.div>
              <motion.strong variants={memberText}>{member.name}</motion.strong>
              <motion.span variants={memberText}>{member.role}</motion.span>
              {member.linkedin && (
                <motion.a
                  className="about-member-link"
                  href={member.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  variants={memberText}
                >
                  <span className="about-member-link-mark" aria-hidden="true">
                    in
                  </span>{' '}
                  LinkedIn<span className="sign-sr-only"> profile of {member.name}, opens in a new tab</span>
                </motion.a>
              )}
            </motion.div>
          ))}
        </motion.div>
      </motion.section>
    </motion.div>
  )
}
