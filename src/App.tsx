import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { TopBar } from './components/TopBar'
import { ConfettiBurst } from './components/ConfettiBurst'
import { HomeScreen } from './screens/HomeScreen'
import { AdminScreen } from './screens/AdminScreen'
import { DrawScreen } from './screens/DrawScreen'
import { SoloScreen } from './screens/SoloScreen'
import { DesignationScreen } from './screens/DesignationScreen'
import { ChoiceScreen } from './screens/ChoiceScreen'
import { RevealScreen } from './screens/RevealScreen'
import { RefusalScreen } from './screens/RefusalScreen'
import { useGameStore } from './store/useGameStore'
import { sfx } from './lib/sfx'

/** Halo lumineux animé en arrière-plan : ambiance lounge / soirée. */
function AmbientBackground() {
  return (
    <div className="ambient" aria-hidden="true">
      <span className="blob blob-1" />
      <span className="blob blob-2" />
      <span className="blob blob-3" />
      <span className="ambient-grain" />
    </div>
  )
}

/**
 * JD-cercle — coquille de l'application.
 * Une seule colonne mobile-first (max 480 px) centrée sur desktop,
 * avec transitions fluides entre les écrans via AnimatePresence.
 */
export default function App() {
  const phase = useGameStore((s) => s.phase)
  const muted = useGameStore((s) => s.muted)

  // Le store pilote l'état du moteur sonore (persisté en localStorage).
  useEffect(() => {
    sfx.enabled = !muted
  }, [muted])

  return (
    <div className="app-shell">
      <AmbientBackground />

      <TopBar />

      <main className="stage">
        <AnimatePresence mode="wait">
          {phase === 'setup' && <HomeScreen key="setup" />}
          {phase === 'admin' && <AdminScreen key="admin" />}
          {phase === 'draw' && <DrawScreen key="draw" />}
          {phase === 'solo' && <SoloScreen key="solo" />}
          {phase === 'designation' && <DesignationScreen key="designation" />}
          {phase === 'choice' && <ChoiceScreen key="choice" />}
          {phase === 'reveal' && <RevealScreen key="reveal" />}
          {phase === 'refusal' && <RefusalScreen key="refusal" />}
        </AnimatePresence>
      </main>

      <ConfettiBurst />
    </div>
  )
}
