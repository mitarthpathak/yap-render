'use client'

import type { RefObject } from 'react'
import { motion, useDragControls, useIsPresent } from 'motion/react'
import { RotateCcw, Sparkles, WifiOff, X } from 'lucide-react'
import type { TranslationMode } from '@/lib/islTranslator'

type AvatarModel = 'default' | 'human'
const SPEEDS = [0.5, 1, 1.5, 2, 3]

/** Phone-only bottom sheet with the options that sit around the canvas on larger screens. Drag it down to close. */
export function StageSheet({
  dialogRef,
  reduced,
  model,
  engine,
  engineStatus,
  speed,
  onModel,
  onEngine,
  onSpeed,
  onReset,
  onClose,
}: {
  dialogRef: RefObject<HTMLElement | null>
  reduced: boolean
  model: AvatarModel
  engine: TranslationMode
  engineStatus: string
  speed: number
  onModel: (model: AvatarModel) => void
  onEngine: (engine: TranslationMode) => void
  onSpeed: (speed: number) => void
  onReset: () => void
  onClose: () => void
}) {
  const isPresent = useIsPresent()
  const drag = useDragControls()
  return (
    <motion.div
      className="stage-sheet-backdrop"
      role="presentation"
      onClick={onClose}
      inert={!isPresent}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.section
        ref={dialogRef}
        tabIndex={-1}
        className="stage-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stage-sheet-title"
        onClick={(event) => event.stopPropagation()}
        initial={reduced ? false : { y: '100%' }}
        animate={{ y: 0 }}
        exit={reduced ? undefined : { y: '100%', transition: { duration: 0.22, ease: [0.7, 0, 0.84, 0] } }}
        transition={{ type: 'spring', stiffness: 380, damping: 36 }}
        drag={reduced ? false : 'y'}
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.04, bottom: 0.8 }}
        onDragEnd={(_, { offset, velocity }) => {
          if (offset.y > 110 || velocity.y > 600) onClose()
        }}
      >
        <div className="stage-sheet-handle" aria-hidden="true" onPointerDown={(event) => drag.start(event)} />
        <header>
          <h2 id="stage-sheet-title">Set the stage</h2>
          <button type="button" onClick={onClose} aria-label="Close stage settings">
            <X size={20} />
          </button>
        </header>

        <div className="stage-sheet-group" role="group" aria-labelledby="stage-sheet-avatar">
          <h3 id="stage-sheet-avatar">Signer</h3>
          <div className="stage-sheet-pair">
            <button
              type="button"
              className="signer-robot"
              aria-pressed={model === 'default'}
              onClick={() => onModel('default')}
            >
              <i aria-hidden="true" />
              Default
            </button>
            <button
              type="button"
              className="signer-human"
              aria-pressed={model === 'human'}
              onClick={() => onModel('human')}
            >
              <i aria-hidden="true" />
              Human
            </button>
          </div>
        </div>

        <div className="stage-sheet-group" role="group" aria-labelledby="stage-sheet-speed">
          <h3 id="stage-sheet-speed">Signing speed</h3>
          <div className="stage-sheet-speeds">
            {SPEEDS.map((value) => (
              <button type="button" key={value} aria-pressed={speed === value} onClick={() => onSpeed(value)}>
                {value}×
              </button>
            ))}
          </div>
        </div>

        <div className="stage-sheet-group" role="group" aria-labelledby="stage-sheet-engine">
          <h3 id="stage-sheet-engine">
            Translation <span aria-live="polite">{engineStatus}</span>
          </h3>
          <div className="stage-sheet-pair">
            <button type="button" aria-pressed={engine === 'online'} onClick={() => onEngine('online')}>
              <Sparkles size={17} aria-hidden="true" />
              AI
            </button>
            <button type="button" aria-pressed={engine === 'offline'} onClick={() => onEngine('offline')}>
              <WifiOff size={17} aria-hidden="true" />
              Offline
            </button>
          </div>
        </div>

        <button
          type="button"
          className="stage-sheet-reset"
          onClick={() => {
            onReset()
            onClose()
          }}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Reset avatar
        </button>
      </motion.section>
    </motion.div>
  )
}
