import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Modal } from './ui/Modal'
import { ADMIN_PIN } from '../lib/admin'
import { sounds } from '../lib/sfx'
import { haptic } from '../lib/haptics'

interface PinGateProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

/**
 * Modale de sécurité à code PIN 4 chiffres (easter egg de l'inscription).
 * Clavier numérique maison : plus rapide au pouce qu'un champ système,
 * et les 4 cases se remplissent avec une micro-animation.
 */
export function PinGate({ open, onClose, onSuccess }: PinGateProps) {
  const [digits, setDigits] = useState<string[]>([])
  const [error, setError] = useState(false)
  /* Miroir synchrone des chiffres : garantit qu'un enchaînement rapide de
     frappes (double-tap) ne lit jamais un état périmé. */
  const digitsRef = useRef<string[]>([])

  const reset = () => {
    digitsRef.current = []
    setDigits([])
    setError(false)
  }

  // À chaque ouverture/fermeture, on repart d'un état vierge.
  useEffect(() => {
    if (!open) reset()
  }, [open])

  const push = (d: string) => {
    if (error || digitsRef.current.length >= 4) return
    const next = [...digitsRef.current, d]
    digitsRef.current = next
    setDigits(next)
    sounds.tap()
    haptic(12)

    if (next.length < 4) return

    if (next.join('') === ADMIN_PIN) {
      // Succès : on laisse un court instant pour voir les 4 cases se compléter.
      window.setTimeout(() => {
        sounds.success()
        haptic([20, 40, 20])
        onSuccess()
      }, 240)
    } else {
      setError(true)
      sounds.error()
      haptic([50, 70, 50])
      window.setTimeout(() => {
        digitsRef.current = []
        setDigits([])
        setError(false)
      }, 640)
    }
  }

  const back = () => {
    if (error) return
    const next = digitsRef.current.slice(0, -1)
    digitsRef.current = next
    setDigits(next)
    sounds.tap()
  }

  return (
    <Modal open={open} onClose={onClose} ariaLabelledBy="pin-title">
      <div className="pin-head">
        <span className="pin-lock" aria-hidden="true">
          🔐
        </span>
        <h2 id="pin-title" className="modal-title">
          Accès réservé
        </h2>
        <p className="modal-text">Saisis le code à 4 chiffres pour ouvrir la console d’administration.</p>
      </div>

      <motion.div
        className={`pin-cells ${error ? 'is-error' : ''}`}
        animate={error ? { x: [0, -10, 9, -7, 5, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
        aria-label={`${digits.length} chiffre(s) saisi(s)`}
      >
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`pin-cell ${digits[i] ? 'is-filled' : ''} ${error ? 'is-error' : ''}`}>
            {digits[i] ?? ''}
          </span>
        ))}
      </motion.div>

      <div className="pin-pad">
        {KEYS.map((k) => (
          <button key={k} className="pin-key" onClick={() => push(k)}>
            {k}
          </button>
        ))}
        <span className="pin-key pin-key-empty" aria-hidden="true" />
        <button className="pin-key" onClick={() => push('0')}>
          0
        </button>
        <button className="pin-key pin-key-util" onClick={back} aria-label="Effacer">
          ⌫
        </button>
      </div>

      <button className="link-btn" onClick={onClose}>
        Annuler
      </button>
    </Modal>
  )
}
