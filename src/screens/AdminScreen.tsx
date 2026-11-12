import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '../components/ui/Button'
import { useGameStore } from '../store/useGameStore'
import { sounds } from '../lib/sfx'
import { haptic } from '../lib/haptics'
import { MAX_QUESTIONS } from '../types'

/**
 * Dashboard administrateur — accessible uniquement via le code PIN 1357.
 * Ajout et suppression de questions, avec confirmation en deux taps
 * sur la corbeille pour éviter les suppressions accidentelles.
 */
export function AdminScreen() {
  const questions = useGameStore((s) => s.questions)
  const addQuestion = useGameStore((s) => s.addQuestion)
  const deleteQuestion = useGameStore((s) => s.deleteQuestion)
  const exitAdmin = useGameStore((s) => s.exitAdmin)

  const [draft, setDraft] = useState('')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [flash, setFlash] = useState(false)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = draft.trim()
    if (clean.length < 3) return
    if (questions.length >= MAX_QUESTIONS) return
    addQuestion(clean)
    setDraft('')
    haptic(20)
    setFlash(true)
    window.setTimeout(() => setFlash(false), 900)
  }

  const handleDelete = (id: string) => {
    if (confirmId !== id) {
      setConfirmId(id)
      haptic(15)
      return
    }
    deleteQuestion(id)
    setConfirmId(null)
    sounds.error()
    haptic([25, 40, 25])
  }

  return (
    <motion.section
      className="screen admin-screen"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <button className="back-btn" onClick={exitAdmin}>
        <span aria-hidden="true">←</span> Retour à l’inscription
      </button>

      <div className="admin-head">
        <motion.span
          className="admin-badge"
          initial={{ rotate: -8, scale: 0.8 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        >
          ⚙️
        </motion.span>
        <div>
          <p className="eyebrow">Mode administrateur</p>
          <h1 className="screen-title">Gestion des questions</h1>
        </div>
      </div>

      {/* ------------------------------------------- Ajout */}
      <motion.form
        className="card"
        onSubmit={handleAdd}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
      >
        <div className="form-head">
          <h2 className="section-title">Nouvelle question</h2>
          <AnimatePresence>
            {flash && (
              <motion.span
                className="tag tag-success"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
              >
                Ajoutée ✓
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <textarea
          className="input input-area"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ex : Pour toi, c’est qui le plus beau parmi tous les participants ?"
          rows={3}
          maxLength={200}
        />
        <div className="form-foot">
          <span className="char-count">
            {draft.length}/200
          </span>
          <Button
            type="submit"
            variant="wine"
            disabled={draft.trim().length < 3 || questions.length >= MAX_QUESTIONS}
          >
            ＋ Ajouter
          </Button>
        </div>
      </motion.form>

      {/* ------------------------------------------- Liste */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14 }}
      >
        <div className="form-head">
          <h2 className="section-title">Base de questions</h2>
          <span className="counter-pill">{questions.length}</span>
        </div>

        {questions.length === 0 ? (
          <p className="empty-state">
            Plus aucune question : le jeu aurait du mal à démarrer 😅
            <br />
            Ajoute-en une ci-dessus.
          </p>
        ) : (
          <ul className="question-list">
            <AnimatePresence initial={false}>
              {questions.map((q, i) => (
                <motion.li
                  key={q.id}
                  className={`question-row ${confirmId === q.id ? 'is-confirming' : ''}`}
                  layout
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 32, height: 0, marginBottom: 0 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                >
                  <span className="q-index">{i + 1}</span>
                  <span className="q-text">
                    {q.text}
                    {q.origin === 'custom' && <span className="tag tag-soft">perso</span>}
                  </span>
                  <button
                    className={`btn-delete ${confirmId === q.id ? 'is-confirming' : ''}`}
                    onClick={() => handleDelete(q.id)}
                    onBlur={() => setConfirmId((c) => (c === q.id ? null : c))}
                    aria-label={
                      confirmId === q.id ? `Confirmer la suppression : ${q.text}` : `Supprimer : ${q.text}`
                    }
                  >
                    {confirmId === q.id ? 'Supprimer ?' : '🗑️'}
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </motion.div>

      <p className="admin-foot">Les questions ajoutées sont immédiatement jouables dans la partie.</p>
    </motion.section>
  )
}
