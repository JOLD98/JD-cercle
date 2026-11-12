import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { PinGate } from '../components/PinGate'
import { AVATARS } from '../data/avatars'
import { useGameStore } from '../store/useGameStore'
import { sounds } from '../lib/sfx'
import { haptic } from '../lib/haptics'
import { MAX_PLAYERS, MIN_PLAYERS } from '../types'

/**
 * Écran d'accueil & inscription.
 * Contient l'easter egg : le bouton "?" flottant, volontairement discret,
 * qui ouvre la modale de code PIN (1357) puis le dashboard administrateur.
 */
export function HomeScreen() {
  const players = useGameStore((s) => s.players)
  const addPlayer = useGameStore((s) => s.addPlayer)
  const removePlayer = useGameStore((s) => s.removePlayer)
  const clearPlayers = useGameStore((s) => s.clearPlayers)
  const startGame = useGameStore((s) => s.startGame)
  const enterAdmin = useGameStore((s) => s.enterAdmin)

  const [name, setName] = useState('')
  const [avatarId, setAvatarId] = useState(() => {
    // On propose d'emblée un avatar libre (aucun ne peut être utilisé deux fois).
    const used = new Set(players.map((p) => p.avatarId))
    return AVATARS.find((a) => !used.has(a.id))?.id ?? AVATARS[0].id
  })
  const [error, setError] = useState<string | null>(null)
  const [pinOpen, setPinOpen] = useState(false)

  const canLaunch = players.length >= MIN_PLAYERS
  const rosterFull = players.length >= MAX_PLAYERS
  const takenAvatars = new Set(players.map((p) => p.avatarId))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = name.trim()

    if (clean.length < 2) {
      setError('Le nom doit contenir au moins 2 caractères.')
      haptic([30, 50, 30])
      return
    }
    if (rosterFull) {
      setError('C’est complet : 12 joueurs maximum.')
      haptic([30, 50, 30])
      return
    }
    if (players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
      setError(`« ${clean} » est déjà dans la liste.`)
      haptic([30, 50, 30])
      return
    }
    if (takenAvatars.has(avatarId)) {
      setError('Cet avatar est déjà pris — choisis-en un autre.')
      haptic([30, 50, 30])
      return
    }

    if (addPlayer(clean, avatarId)) {
      setName('')
      setError(null)
      haptic(18)
      // On propose un avatar encore non utilisé pour aller plus vite.
      const free = AVATARS.find((a) => !takenAvatars.has(a.id) && a.id !== avatarId)
      if (free) setAvatarId(free.id)
    } else {
      setError('Cet avatar est déjà pris — choisis-en un autre.')
      haptic([30, 50, 30])
    }
  }

  return (
    <motion.section
      className="screen home-screen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* ---------------------------------------------------------- Hero */}
      <div className="hero">
        <motion.p
          className="hero-kicker"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          🍷✨ soirée en cours
        </motion.p>
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          JD<span className="hero-sep">·</span>cercle
        </motion.h1>
        <motion.p
          className="hero-sub"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          Tirages au sort, questions secrètes et révélations — de {MIN_PLAYERS} à {MAX_PLAYERS} joueurs.
        </motion.p>
      </div>

      {/* ------------------------------------------------- Formulaire */}
      <motion.form
        className="card player-form"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.26, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="form-head">
          <h2 className="section-title">Inscrire un joueur</h2>
          <span className="counter-pill">
            {players.length}/{MAX_PLAYERS}
          </span>
        </div>

        <label className="field-label" htmlFor="player-name">
          Nom
        </label>
        <input
          id="player-name"
          className="input"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (error) setError(null)
          }}
          placeholder="Ex : Camille"
          maxLength={16}
          autoComplete="off"
          enterKeyHint="done"
          disabled={rosterFull}
        />

        <span className="field-label" id="avatar-label">
          Avatar
        </span>
        <div className="avatar-gallery" role="radiogroup" aria-labelledby="avatar-label">
          {AVATARS.map((a, i) => {
            const selected = avatarId === a.id
            const taken = takenAvatars.has(a.id)
            return (
              <motion.button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={taken ? `Avatar ${a.emoji} (déjà pris)` : `Avatar ${a.emoji}`}
                className={`avatar-pick ${selected ? 'is-selected' : ''} ${taken ? 'is-taken' : ''}`}
                onClick={() => {
                  setAvatarId(a.id)
                  sounds.tap()
                }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.012, type: 'spring', stiffness: 500, damping: 30 }}
                whileTap={{ scale: 0.88 }}
                disabled={rosterFull || taken}
                title={taken ? 'Déjà pris' : undefined}
              >
                <span
                  className="avatar-pick-face"
                  style={{ backgroundImage: `linear-gradient(135deg, ${a.from}, ${a.to})` }}
                >
                  {a.emoji}
                </span>
                {taken && <span className="avatar-pick-lock" aria-hidden="true">🔒</span>}
              </motion.button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.p
              key={error}
              className="form-error"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              role="alert"
            >
              ⚠️ {error}
            </motion.p>
          )}
        </AnimatePresence>

        <Button type="submit" variant="wine" size="lg" block disabled={rosterFull}>
          {rosterFull ? 'Liste complète' : 'Ajouter à la liste'}
        </Button>
      </motion.form>

      {/* ------------------------------------------------- Liste des joueurs */}
      <motion.div
        className="card roster-card"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.34, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="form-head">
          <h2 className="section-title">Le cercle</h2>
          {players.length > 0 && (
            <button
              className="link-btn link-btn-tiny"
              onClick={() => {
                clearPlayers()
                sounds.tap()
              }}
            >
              Vider
            </button>
          )}
        </div>

        {players.length === 0 ? (
          <p className="empty-state">
            Ajoute au moins {MIN_PLAYERS} joueurs pour lancer la partie.
            <br />
            <span className="empty-hint">Le premier ajout démarre la magie ✨</span>
          </p>
        ) : (
          <ul className="roster">
            <AnimatePresence initial={false}>
              {players.map((p, i) => (
                <motion.li
                  key={p.id}
                  className="roster-item"
                  layout
                  initial={{ opacity: 0, scale: 0.85, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85, x: -20 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                >
                  <span className="roster-rank">{i + 1}</span>
                  <Avatar avatarId={p.avatarId} size={40} />
                  <span className="roster-name">{p.name}</span>
                  <button
                    className="icon-btn icon-btn-ghost"
                    onClick={() => {
                      removePlayer(p.id)
                      sounds.tap()
                    }}
                    aria-label={`Retirer ${p.name}`}
                  >
                    ✕
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </motion.div>

      {/* ------------------------------------------------- Lancement */}
      <motion.div
        className="launch-zone"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.42, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <Button
          variant="primary"
          size="lg"
          block
          disabled={!canLaunch}
          onClick={() => {
            sounds.win()
            haptic([20, 40, 20])
            startGame()
          }}
        >
          🎲 Lancer la partie
        </Button>
        <p className="launch-hint">
          {canLaunch
            ? `${players.length} joueur${players.length > 1 ? 's' : ''} prêts — que la fête commence !`
            : `Encore ${MIN_PLAYERS - players.length} joueur${MIN_PLAYERS - players.length > 1 ? 's' : ''} minimum.`}
        </p>
      </motion.div>

      {/* ------------------------------------- Easter egg : bouton "?" discret */}
      <motion.button
        className="fab-help"
        onClick={() => {
          sounds.tap()
          setPinOpen(true)
        }}
        aria-label="Accès privé"
        title="?"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 300, damping: 22 }}
        whileTap={{ scale: 0.9 }}
      >
        ?
      </motion.button>

      <PinGate
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        onSuccess={() => {
          setPinOpen(false)
          enterAdmin()
        }}
      />
    </motion.section>
  )
}
