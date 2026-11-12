import { motion } from 'framer-motion'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { StepRail } from '../components/ui/StepRail'
import { useActivePlayer, useCurrentQuestion, useGameStore } from '../store/useGameStore'
import { sounds } from '../lib/sfx'
import { haptic } from '../lib/haptics'

/**
 * Lecture isolée (mode secret) 🔒
 * Le joueur désigné appuie sur "Prêt" et découvre SA question
 * immédiatement, affichée uniquement pour lui — sans étape intermédiaire.
 */
export function SoloScreen() {
  const active = useActivePlayer()
  const question = useCurrentQuestion()
  const beginDesignation = useGameStore((s) => s.beginDesignation)

  return (
    <motion.section
      className="screen solo-screen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <StepRail current="solo" />

      <motion.div
        className="solo-stage"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <p className="eyebrow">🔒 Question secrète</p>

        <motion.div
          className="solo-player"
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.06 }}
        >
          <Avatar avatarId={active?.avatarId ?? 'femme'} size={84} ring />
          <strong className="solo-name">{active?.name ?? '—'}</strong>
        </motion.div>

        <motion.div
          className="secret-card"
          initial={{ rotateX: -85, opacity: 0, y: 26 }}
          animate={{ rotateX: 0, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.12 }}
          style={{ transformPerspective: 900 }}
        >
          <span className="secret-mark" aria-hidden="true">
            🍷
          </span>
          <p className="secret-text">
            {question?.text ?? 'Aucune question disponible — ajoute-en une depuis le mode admin.'}
          </p>
        </motion.div>

        <p className="screen-sub center">
          Mémorise-la bien, puis reviens vers le groupe <strong>sans la montrer</strong>.
        </p>

        <Button
          variant="wine"
          size="lg"
          block
          onClick={() => {
            sounds.tap()
            haptic(20)
            beginDesignation()
          }}
        >
          Je reviens vers le groupe 👉
        </Button>
      </motion.div>
    </motion.section>
  )
}
