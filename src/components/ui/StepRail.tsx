import { motion } from 'framer-motion'

type StepKey = 'draw' | 'solo' | 'designation' | 'reveal'

const STEPS: { key: StepKey; icon: string; label: string }[] = [
  { key: 'draw', icon: '🎲', label: 'Tirage' },
  { key: 'solo', icon: '🔒', label: 'Secret' },
  { key: 'designation', icon: '👉', label: 'Désignation' },
  { key: 'reveal', icon: '🍷', label: 'Révélation' },
]

/**
 * Fil d'Ariane discret en haut des écrans de jeu :
 * chaque joueur comprend instantanément où en est la manche.
 */
export function StepRail({ current }: { current: StepKey }) {
  const activeIndex = STEPS.findIndex((s) => s.key === current)

  return (
    <ol className="step-rail" aria-label="Étape de la manche">
      {STEPS.map((step, i) => {
        const state = i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'todo'
        return (
          <li key={step.key} className={`step step-${state}`}>
            <motion.span
              className="step-dot"
              animate={state === 'active' ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={state === 'active' ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
            >
              {state === 'done' ? '✓' : step.icon}
            </motion.span>
            <span className="step-label">{step.label}</span>
            {i < STEPS.length - 1 && <span className="step-line" aria-hidden="true" />}
          </li>
        )
      })}
    </ol>
  )
}
