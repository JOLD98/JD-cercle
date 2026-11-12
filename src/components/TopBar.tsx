import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { useGameStore } from '../store/useGameStore'
import { sounds } from '../lib/sfx'

/**
 * Barre supérieure : marque + contexte de partie + commandes.
 * Le bouton "quitter" n'existe que pendant une manche et demande
 * confirmation pour éviter de perdre le fil du jeu en plein suspense.
 */
export function TopBar() {
  const phase = useGameStore((s) => s.phase)
  const round = useGameStore((s) => s.round)
  const muted = useGameStore((s) => s.muted)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const quitToSetup = useGameStore((s) => s.quitToSetup)
  const [confirmQuit, setConfirmQuit] = useState(false)

  const inGame = phase !== 'setup' && phase !== 'admin'

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            🍷
          </span>
          <span className="brand-name">
            JD<span className="brand-sep">·</span>cercle
          </span>
        </div>

        <div className="topbar-actions">
          <AnimatePresence>
            {inGame && (
              <motion.span
                className="round-pill"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                key="round"
              >
                Manche&nbsp;{round}
              </motion.span>
            )}
          </AnimatePresence>

          <button
            className="icon-btn"
            onClick={() => {
              toggleMute()
              sounds.tap()
            }}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            title={muted ? 'Son désactivé' : 'Son activé'}
          >
            {muted ? '🔇' : '🔊'}
          </button>

          {inGame && (
            <button
              className="icon-btn"
              onClick={() => setConfirmQuit(true)}
              aria-label="Quitter la partie"
              title="Quitter la partie"
            >
              ✕
            </button>
          )}
        </div>
      </header>

      <Modal open={confirmQuit} onClose={() => setConfirmQuit(false)} ariaLabelledBy="quit-title">
        <h2 id="quit-title" className="modal-title">
          Quitter la partie&nbsp;?
        </h2>
        <p className="modal-text">
          La manche en cours sera perdue, mais les joueurs inscrits restent enregistrés.
        </p>
        <div className="modal-actions">
          <Button variant="ghost" onClick={() => setConfirmQuit(false)}>
            Rester
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setConfirmQuit(false)
              quitToSetup()
              sounds.tap()
            }}
          >
            Quitter
          </Button>
        </div>
      </Modal>
    </>
  )
}
