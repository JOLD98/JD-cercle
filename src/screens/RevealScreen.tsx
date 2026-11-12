import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { StepRail } from '../components/ui/StepRail'
import { useActivePlayer, useCurrentQuestion, useGameStore, useTargetPlayer } from '../store/useGameStore'
import { sounds } from '../lib/sfx'

/**
 * Révélation 🍷 — le cœur du gameplay.
 * Séquence : la cible "boit" (animation du verre), puis la question
 * se retourne à l'écran pour tout le monde.
 */
export function RevealScreen() {
  const active = useActivePlayer()
  const target = useTargetPlayer()
  const question = useCurrentQuestion()
  const endRound = useGameStore((s) => s.endRound)

  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setRevealed(true)
      sounds.reveal()
    }, 1250)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <motion.section
      className="screen reveal-screen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <StepRail current="reveal" />

      <div className="reveal-actors">
        <div className="actor">
          <Avatar avatarId={active?.avatarId ?? 'femme'} size={50} />
          <span className="actor-name">{active?.name}</span>
        </div>
        <span className="actor-link" aria-hidden="true">
          🍷 →
        </span>
        <div className="actor">
          <Avatar avatarId={target?.avatarId ?? 'femme'} size={50} ring />
          <span className="actor-name">{target?.name ?? '—'}</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div
            key="drinking"
            className="drink-stage"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.3 }}
          >
            <motion.span
              className="drink-glass"
              animate={{ rotate: [0, 0, -18, -18, 0], y: [0, 0, -8, -8, 0] }}
              transition={{ duration: 1.2, times: [0, 0.2, 0.5, 0.8, 1], ease: 'easeInOut' }}
              aria-hidden="true"
            >
              🍷
            </motion.span>
            <p className="drink-caption">
              {target?.name} finit son verre…
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="question"
            className="reveal-stage"
            initial={{ opacity: 0, rotateX: -80, y: 30 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            style={{ transformPerspective: 900 }}
          >
            <p className="eyebrow center">La question révélée</p>
            <div className="reveal-card card">
              <span className="reveal-mark" aria-hidden="true">
                ✨
              </span>
              <p className="reveal-text">
                {question?.text ?? 'Aucune question disponible dans la base.'}
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="reveal-footer"
            >
              <Button
                variant="primary"
                size="lg"
                block
                onClick={() => {
                  sounds.tap()
                  endRound()
                }}
              >
                Fin de la manche →
              </Button>
              <p className="choice-hint">Relance un nouveau tirage au sort.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
