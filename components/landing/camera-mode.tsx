'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, Hand } from 'lucide-react'
import { warmSignModel, type PortalOrigin } from '@/lib/sign/use-sign-mode'

/** Asks once before camera mode gives way to the 3D avatar. Escape keeps the camera open. */
export function PipConfirm({ reduced, onOpen, onStay }: { reduced: boolean; onOpen: () => void; onStay: () => void }) {
  const openRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    openRef.current?.focus({ preventScroll: true })
  }, [])
  return (
    <motion.div
      id="sign-pip-confirm"
      className="sign-pip-confirm"
      role="alertdialog"
      aria-labelledby="sign-pip-confirm-title"
      aria-describedby="sign-pip-confirm-text"
      // Handled here first, so the camera stage's own Escape (close) skips it.
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onStay()
        }
      }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        reduced
          ? { opacity: 0, transition: { duration: 0.12 } }
          : { opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.16, ease: [0.7, 0, 0.84, 0] } }
      }
      transition={
        reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 380, damping: 28, opacity: { duration: 0.15 } }
      }
    >
      <p className="eyebrow">Render</p>
      <h3 id="sign-pip-confirm-title">Open the 3D avatar?</h3>
      <p id="sign-pip-confirm-text">This closes camera mode and turns your camera off.</p>
      <div>
        <button type="button" onClick={onStay}>
          Stay here
        </button>
        <button ref={openRef} type="button" className="is-primary" onClick={onOpen}>
          Open avatar <ArrowUpRight size={14} />
        </button>
      </div>
    </motion.div>
  )
}

/**
 * Landing shortcut into camera mode: a small viewfinder tile in the corner, the
 * counterpart of the avatar picture-in-picture shown inside camera mode. It
 * steps aside while it would cover the avatar demo.
 */
export function CameraModeTile({ hidden, onOpen }: { hidden: boolean; onOpen: (origin: PortalOrigin) => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const [covering, setCovering] = useState(false)
  useEffect(() => {
    let frame = 0
    let disposed = false
    const check = () => {
      frame = 0
      if (disposed) return
      const tile = ref.current?.getBoundingClientRect(),
        demo = document.getElementById('try-it')?.getBoundingClientRect()
      setCovering(
        !!tile &&
          !!demo &&
          tile.left < demo.right &&
          tile.right > demo.left &&
          tile.top < demo.bottom &&
          tile.bottom > demo.top,
      )
    }
    const schedule = () => {
      if (!disposed && !frame) frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  const away = hidden || covering
  return (
    <button
      ref={ref}
      type="button"
      className={away ? 'camera-mode-tile is-away' : 'camera-mode-tile'}
      inert={away}
      aria-controls="sign-stage"
      onPointerEnter={warmSignModel}
      onFocus={warmSignModel}
      onTouchStart={warmSignModel}
      onClick={(event) => {
        // The camera stage opens out of the tile.
        const rect = event.currentTarget.getBoundingClientRect()
        onOpen({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
      }}
    >
      <span className="camera-mode-tile-view" aria-hidden="true">
        <Hand size={20} strokeWidth={1.6} />
      </span>
      <span className="camera-mode-tile-label" aria-hidden="true">
        <strong>Sign → Text</strong>
        <small>Camera mode</small>
      </span>
      <span className="sign-sr-only">Sign to Text camera mode</span>
    </button>
  )
}
