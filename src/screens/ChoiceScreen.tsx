import { motion } from 'framer-motion'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { StepRail } from '../components/ui/StepRail'
import { useActivePlayer, useGameStore, useTargetPlayer } from '../store/useGameStore'
import { sounds } from '../lib/sfx'
import { haptic } from '../lib/haptics'

/**
 * Choix de la cible 🍷
 * Le participant désigné décide seul : il peut finir son verre
 * pour découvrir la question, ou passer son tour.
 */
export function ChoiceScreen() {
  const active = useActivePlayer()
  const target = useTargetPlayer()
  const resolveChoice = useGameStore((s) => s.resolveChoice)

  return (
    <motion.section
      className="screen choice-screen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <StepRail current="designation" />

      <div className="choice-duel">
        <motion.div
          className="duel-player"
          initial={{ x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.05, type: 'spring', stiffness: 320, damping: 26 }}
        >
          <Avatar avatarId={active?.avatarId ?? 'femme'} size={66} />
          <span className="duel-name">{active?.name}</span>
          <span className="duel-role">désigne</span>
        </motion.div>

        <motion.span
          className="duel-vs"
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.18, type: 'spring', stiffness: 340, damping: 15 }}
          aria-hidden="true"
        >
          👉
        </motion.span>

        <motion.div
          className="duel-player duel-player-target"
          initial={{ x: 24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 320, damping: 26 }}
        >
          <Avatar avatarId={target?.avatarId ?? 'femme'} size={66} ring />
          <span className="duel-name">{target?.name ?? '—'}</span>
          <span className="duel-role">à toi de jouer</span>
        </motion.div>
      </div>

      <div className="screen-head">
        <p className="eyebrow">Ton choix</p>
        <h1 className="screen-title center">{target?.name}, que fais-tu&nbsp;?</h1>
        <p className="screen-sub center">
          Tu ne connais pas encore la question. Découvre-la en finissant ton verre, ou passe ton tour.
        </p>
      </div>

      <div className="choice-actions">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
          <Button
            variant="wine"
            size="lg"
            block
            onClick={() => {
              sounds.drink()
              haptic([20, 40, 20])
              resolveChoice('discovered')
            }}
          >
            🍷 Je découvre — je finis mon verre
          </Button>
          <p className="choice-hint">La question s’affichera pour tout le monde.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Button
            variant="ghost"
            size="lg"
            block
            onClick={() => {
              sounds.tap()
              haptic(15)
              resolveChoice('refused')
            }}
          >
            ⏭️ Je refuse — je passe mon tour
          </Button>
          <p className="choice-hint">Zéro pression : la manche s’arrête là.</p>
        </motion.div>
      </div>
    </motion.section>
  )
}
