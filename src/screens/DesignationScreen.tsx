import { AnimatePresence, motion } from 'framer-motion'
import { Avatar } from '../components/ui/Avatar'
import { StepRail } from '../components/ui/StepRail'
import { useActivePlayer, useGameStore } from '../store/useGameStore'
import { sounds } from '../lib/sfx'
import { haptic } from '../lib/haptics'

/**
 * Désignation : le joueur secret revient au cercle et pointe
 * un participant du doigt — la question reste cachée pour tous.
 */
export function DesignationScreen() {
  const players = useGameStore((s) => s.players)
  const active = useActivePlayer()
  const chooseTarget = useGameStore((s) => s.chooseTarget)

  const targets = players.filter((p) => p.id !== active?.id)

  return (
    <motion.section
      className="screen designation-screen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <StepRail current="designation" />

      <div className="screen-head">
        <p className="eyebrow">Désignation</p>
        <h1 className="screen-title">Qui désignes-tu&nbsp;?</h1>
        <p className="screen-sub">
          <strong>{active?.name}</strong> revient au cercle et pointe un participant — sans révéler la question.
        </p>
      </div>

      {/* Le joueur secret, verrouillé */}
      <div className="secret-holder card">
        <Avatar avatarId={active?.avatarId ?? 'femme'} size={54} />
        <div className="secret-holder-meta">
          <strong>{active?.name}</strong>
          <span className="tag tag-lock">🔒 question en tête</span>
        </div>
      </div>

      <div className="target-grid" role="list">
        <AnimatePresence initial={false}>
          {targets.map((p, i) => (
            <motion.button
              key={p.id}
              role="listitem"
              className="target-cell card"
              layout
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.045, type: 'spring', stiffness: 420, damping: 32 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                sounds.tap()
                haptic(20)
                chooseTarget(p.id)
              }}
            >
              <Avatar avatarId={p.avatarId} size={58} />
              <span className="target-name">{p.name}</span>
              <span className="target-cta">Pointer</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {targets.length === 0 && (
        <p className="empty-state">Il faut au moins un autre joueur pour désigner quelqu’un.</p>
      )}
    </motion.section>
  )
}
