import { motion } from 'framer-motion'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { StepRail } from '../components/ui/StepRail'
import { useActivePlayer, useGameStore, useTargetPlayer } from '../store/useGameStore'
import { sounds } from '../lib/sfx'

/**
 * La cible a refusé ⏭️ : la question reste secrète,
 * la manche se boucle avec le bouton "Fin".
 */
export function RefusalScreen() {
  const active = useActivePlayer()
  const target = useTargetPlayer()
  const endRound = useGameStore((s) => s.endRound)

  return (
    <motion.section
      className="screen refusal-screen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <StepRail current="reveal" />

      <div className="refusal-stage">
        <motion.span
          className="refusal-emoji"
          initial={{ scale: 0.4, rotate: -20, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          aria-hidden="true"
        >
          🙅
        </motion.span>

        <p className="eyebrow center">Refus assumé</p>
        <h1 className="screen-title center">
          {target?.name} passe son tour
        </h1>
        <p className="screen-sub center">
          Aucune révélation : la question reste bien au fond du verre.{' '}
          <strong>{active?.name}</strong> peut clore la manche.
        </p>

        <div className="reveal-actors">
          <div className="actor">
            <Avatar avatarId={active?.avatarId ?? 'femme'} size={50} />
            <span className="actor-name">{active?.name}</span>
          </div>
          <span className="actor-link" aria-hidden="true">
            ⏭️
          </span>
          <div className="actor">
            <Avatar avatarId={target?.avatarId ?? 'femme'} size={50} ring />
            <span className="actor-name">{target?.name ?? '—'}</span>
          </div>
        </div>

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
        <p className="choice-hint">Un nouveau tirage au sort arrive.</p>
      </div>
    </motion.section>
  )
}
