'use client'

import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useMotionValue, useTransform } from 'motion/react'
import { usePrefersReducedMotion } from '@/lib/sign/use-reduced-motion'

/** Counts up to `to` the first time it scrolls into view. */
export function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduced = usePrefersReducedMotion()
  const value = useMotionValue(0)
  const text = useTransform(value, (current) => `${Math.round(current)}${suffix}`)
  useEffect(() => {
    if (!inView) return
    if (reduced) {
      value.set(to)
      return
    }
    const controls = animate(value, to, { duration: 1.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] })
    return () => controls.stop()
  }, [inView, reduced, to, value])
  return (
    <motion.span ref={ref} aria-hidden="true">
      {text}
    </motion.span>
  )
}
