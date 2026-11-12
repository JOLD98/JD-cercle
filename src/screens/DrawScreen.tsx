import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { StepRail } from '../components/ui/StepRail'
import { useActivePlayer, useGameStore } from '../store/useGameStore'
import { sounds } from '../lib/sfx'
import { haptic } from '../lib/haptics'

/**
 * Tirage au sort — le cœur visuel du jeu.
 *
 * Tous les joueurs s'affichent ; un projecteur saute de pastille en pastille
 * avec un ralentissement progressif (ease-out cubique) avant de se poser
 * sur le joueur désigné : flash, sonnerie et confetti.
 */
export function DrawScreen() {
  const players = useGameStore((s) => s.players)
  const activePlayerId = useGameStore((s) => s.activePlayerId)
  const round = useGameStore((s) => s.round)
  const onDrawLanded = useGameStore((s) => s.onDrawLanded)
  const celebrate = useGameStore((s) => s.celebrate)

  const drawnPlayer = useActivePlayer()

  const [spotIndex, setSpotIndex] = useState(0)
  const [landed, setLanded] = useState(false)

  useEffect(() => {
    if (players.length === 0) return

    let cancelled = false
    const timers: number[] = []
    const n = players.length
    const targetIndex = Math.max(
      0,
      players.findIndex((p) => p.id === activePlayerId),
    )

    const start = Math.floor(Math.random() * n)
    let steps = 16 + Math.floor(Math.random() * 7) // 16 à 22 crans : suspense sans ennui
    // On cale la séquence pour atterrir pile sur le joueur tiré.
    steps += (targetIndex - ((start + steps) % n) + n) % n

    let elapsed = 260 // temps de préparation avant le départ
    setSpotIndex(start)

    for (let k = 0; k <= steps; k++) {
      const t = steps === 0 ? 1 : k / steps
      elapsed += 45 + 175 * Math.pow(t, 3) // ralentissement progressif
      const index = (start + k) % n
      const isLast = k === steps

      timers.push(
        window.setTimeout(() => {
          if (cancelled) return
          setSpotIndex(index)
          if (isLast) {
            setLanded(true)
            sounds.win()
            haptic([18, 40, 60])
            celebrate()
          } else {
            sounds.tick()
          }
        }, elapsed),
      )
    }

    return () => {
      cancelled = true
      timers.forEach((id) => clearTimeout(id))
    }
  }, [players, activePlayerId, celebrate])

  // Joueur finalement désigné (repli sur la pastille en cours si nécessaire).
  const drawn = drawnPlayer ?? players[spotIndex] ?? players[0]

  return (
    <motion.section
      className="screen draw-screen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <StepRail current="draw" />

      <div className="screen-head">
        <p className="eyebrow">Manche {round}</p>
        <h1 className="screen-title">{landed ? 'Le sort a parlé' : 'Le sort tourne…'}</h1>
        <p className="screen-sub">
          {landed ? 'Prêt pour découvrir sa question secrète ?' : 'Qui sera désigné·e ce soir ?'}
        </p>
      </div>

      {/* Projecteur de suspense */}
      <div className="draw-grid" aria-live="polite">
        {players.map((p, i) => {
          const isSpot = i === spotIndex
          const isWinner = landed && p.id === drawn.id
          return (
            <div key={p.id} className={`draw-cell ${isSpot ? 'is-spot' : ''} ${isWinner ? 'is-winner' : ''}`}>
              <Avatar avatarId={p.avatarId} size={64} ring={isSpot} />
              <span className="draw-name">{p.name}</span>
            </div>
          )
        })}
      </div>

      {/* Flash lumineux à l'atterrissage */}
      <motion.div
        className="draw-flash"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={landed ? { opacity: [0, 0.75, 0] } : { opacity: 0 }}
        transition={{ duration: 0.75, times: [0, 0.25, 1] }}
      />

      <div className="draw-footer">
        <AnimatePresence mode="wait">
          {!landed ? (
            <motion.p
              key="spinning"
              className="draw-status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <span className="spinner" aria-hidden="true" />
              Les avatars défilent…
            </motion.p>
          ) : (
            <motion.div
              key="winner"
              className="winner-panel card"
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 340, damping: 22 }}
            >
              <motion.div
                initial={{ scale: 0.6, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 14, delay: 0.06 }}
              >
                <Avatar avatarId={drawn.avatarId} size={92} ring />
              </motion.div>
              <div className="winner-meta">
                <span className="winner-label">Joueur désigné</span>
                <strong className="winner-name">{drawn.name}</strong>
              </div>
              <Button
                variant="primary"
                size="lg"
                block
                onClick={() => {
                  sounds.tap()
                  haptic(20)
                  onDrawLanded()
                }}
              >
                Prêt 🔒
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  )
}
