import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_QUESTIONS } from '../data/defaultQuestions'
import { AVATARS } from '../data/avatars'
import { uid } from '../lib/id'
import { sounds, sfx } from '../lib/sfx'
import { MAX_PLAYERS, MIN_PLAYERS, type Outcome, type Phase, type Player, type Question } from '../types'

/** Construit la liste active des questions : défauts (moins ceux supprimés) + personnalisées. */
function buildQuestions(custom: Question[], removedDefaultIds: string[]): Question[] {
  const defaults: Question[] = DEFAULT_QUESTIONS.map((text, i) => ({
    id: `default-${i}`,
    text,
    origin: 'default',
  }))
  return [...defaults.filter((q) => !removedDefaultIds.includes(q.id)), ...custom]
}

/** Nombre maximum de fois qu'un même joueur peut être tiré au sort. */
export const MAX_PICKS = 3

/** Nettoie les données persistées (joueurs trop nombreux, avatars invalides ou déjà pris, noms vides). */
function sanitizePlayers(raw: unknown): Player[] {
  if (!Array.isArray(raw)) return []
  const avatarIds = AVATARS.map((a) => a.id)
  const valid = new Set(avatarIds)
  const taken = new Set<string>()
  const out: Player[] = []

  for (const p of raw) {
    if (!p || typeof p.name !== 'string' || typeof p.avatarId !== 'string') continue
    const name = p.name.trim().slice(0, 16)
    if (name.length === 0) continue

    // Un avatar ne peut être utilisé qu'une fois : on prend le premier libre.
    let avatarId = valid.has(p.avatarId) && !taken.has(p.avatarId) ? p.avatarId : ''
    if (!avatarId) avatarId = avatarIds.find((id) => !taken.has(id)) ?? avatarIds[0]
    taken.add(avatarId)

    out.push({ ...p, name, avatarId })
    if (out.length >= MAX_PLAYERS) break
  }
  return out
}

interface DrawResult {
  activePlayerId: string | null
  currentQuestionId: string | null
  lastPlayerId: string | null
  lastQuestionId: string | null
  drawCounts: Record<string, number>
}

/**
 * Tire au sort un joueur ET une question.
 *
 * Équité du tirage : un joueur ne peut pas être choisi plus de MAX_PICKS fois
 * tant que d'autres joueurs n'ont pas encore été tirés — on pioche toujours
 * parmi les joueurs les moins souvent désignés. On évite en plus de reprendre
 * exactement la même paire qu'à la manche précédente.
 */
function pickDraw(state: {
  players: Player[]
  questions: Question[]
  lastPlayerId: string | null
  lastQuestionId: string | null
  drawCounts: Record<string, number>
}): DrawResult {
  const { players, questions, lastPlayerId, lastQuestionId } = state

  // On oublie les compteurs des joueurs qui ont quitté le cercle.
  const counts: Record<string, number> = {}
  for (const p of players) {
    const c = state.drawCounts[p.id]
    if (typeof c === 'number' && c > 0) counts[p.id] = c
  }

  const previousPool =
    players.length > 1 && lastPlayerId ? players.filter((p) => p.id !== lastPlayerId) : players

  // Plafond de MAX_PICKS : si tout le monde l'atteint, on remet les compteurs à zéro.
  let eligible = previousPool.filter((p) => (counts[p.id] ?? 0) < MAX_PICKS)
  if (eligible.length === 0) {
    for (const id of Object.keys(counts)) counts[id] = 0
    eligible = previousPool
  }

  // On ne tire que parmi les joueurs les moins souvent désignés.
  const minCount = Math.min(...eligible.map((p) => counts[p.id] ?? 0))
  const pool = eligible.filter((p) => (counts[p.id] ?? 0) === minCount)

  const questionPool =
    questions.length > 1 && lastQuestionId ? questions.filter((q) => q.id !== lastQuestionId) : questions

  const active = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null
  const question = questionPool.length ? questionPool[Math.floor(Math.random() * questionPool.length)] : null

  if (active) counts[active.id] = (counts[active.id] ?? 0) + 1

  return {
    activePlayerId: active?.id ?? null,
    currentQuestionId: question?.id ?? null,
    lastPlayerId: active?.id ?? null,
    lastQuestionId: question?.id ?? null,
    drawCounts: counts,
  }
}

interface GameState {
  /* --- écran courant --- */
  phase: Phase

  /* --- inscrits & questions (persistés) --- */
  players: Player[]
  questions: Question[]
  customQuestions: Question[]
  removedDefaultIds: string[]
  muted: boolean

  /* --- état de la manche courante --- */
  round: number
  activePlayerId: string | null
  targetId: string | null
  currentQuestionId: string | null
  outcome: Outcome | null
  lastPlayerId: string | null
  lastQuestionId: string | null
  /** Nombre de tirages par joueur — garantit l'équité (max 3×). */
  drawCounts: Record<string, number>

  /* --- impulsion pour le confetti --- */
  confettiTick: number

  /* --- actions : inscriptions --- */
  addPlayer: (name: string, avatarId: string) => boolean
  removePlayer: (id: string) => void
  clearPlayers: () => void

  /* --- actions : navigation --- */
  enterAdmin: () => void
  exitAdmin: () => void
  startGame: () => void
  quitToSetup: () => void

  /* --- actions : déroulé de manche --- */
  onDrawLanded: () => void
  beginDesignation: () => void
  chooseTarget: (id: string) => void
  resolveChoice: (outcome: Outcome) => void
  endRound: () => void

  /* --- actions : dashboard admin --- */
  addQuestion: (text: string) => void
  deleteQuestion: (id: string) => void

  /* --- actions : divers --- */
  toggleMute: () => void
  celebrate: () => void
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      phase: 'setup',

      players: [],
      questions: buildQuestions([], []),
      customQuestions: [],
      removedDefaultIds: [],
      muted: false,

      round: 1,
      activePlayerId: null,
      targetId: null,
      currentQuestionId: null,
      outcome: null,
      lastPlayerId: null,
      lastQuestionId: null,
      drawCounts: {},

      confettiTick: 0,

      addPlayer: (name, avatarId) => {
        const clean = name.trim().slice(0, 16)
        const { players } = get()
        if (!clean || players.length >= MAX_PLAYERS) return false
        if (players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) return false
        // Un avatar ne peut être utilisé qu'une seule fois.
        if (players.some((p) => p.avatarId === avatarId)) return false
        set({ players: [...players, { id: uid(), name: clean, avatarId }] })
        sounds.success()
        return true
      },

      removePlayer: (id) => set((s) => ({ players: s.players.filter((p) => p.id !== id) })),
      clearPlayers: () => set({ players: [] }),

      enterAdmin: () => set({ phase: 'admin' }),
      exitAdmin: () => set({ phase: 'setup' }),

      startGame: () => {
        const s = get()
        if (s.players.length < MIN_PLAYERS) return
        set({
          phase: 'draw',
          round: 1,
          targetId: null,
          outcome: null,
          ...pickDraw({ ...s, drawCounts: {} }),
        })
      },

      quitToSetup: () =>
        set({
          phase: 'setup',
          round: 1,
          activePlayerId: null,
          targetId: null,
          currentQuestionId: null,
          outcome: null,
          drawCounts: {},
        }),

      onDrawLanded: () => set({ phase: 'solo' }),

      // Le joueur secret revient vers le groupe, sans jamais révéler sa question.
      beginDesignation: () => set({ phase: 'designation' }),

      chooseTarget: (id) => set({ targetId: id, phase: 'choice' }),

      resolveChoice: (outcome) => {
        set((s) => ({
          outcome,
          phase: outcome === 'discovered' ? 'reveal' : 'refusal',
          confettiTick: outcome === 'discovered' ? s.confettiTick + 1 : s.confettiTick,
        }))
        if (outcome === 'discovered') sounds.reveal()
        else sounds.tap()
      },

      endRound: () => {
        const s = get()
        set({
          phase: 'draw',
          round: s.round + 1,
          targetId: null,
          outcome: null,
          ...pickDraw(s),
        })
      },

      addQuestion: (text) => {
        const clean = text.trim()
        if (!clean) return
        const q: Question = { id: uid(), text: clean.slice(0, 200), origin: 'custom' }
        set((s) => ({
          customQuestions: [...s.customQuestions, q],
          questions: [...s.questions, q],
        }))
        sounds.success()
      },

      deleteQuestion: (id) =>
        set((s) => {
          const isCustom = s.customQuestions.some((q) => q.id === id)
          const customQuestions = isCustom ? s.customQuestions.filter((q) => q.id !== id) : s.customQuestions
          const removedDefaultIds = isCustom
            ? s.removedDefaultIds
            : [...s.removedDefaultIds, id]
          return {
            customQuestions,
            removedDefaultIds,
            questions: buildQuestions(customQuestions, removedDefaultIds),
          }
        }),

      toggleMute: () =>
        set((s) => {
          const muted = !s.muted
          sfx.enabled = !muted
          if (!muted) sounds.tap()
          return { muted }
        }),

      celebrate: () => set((s) => ({ confettiTick: s.confettiTick + 1 })),
    }),
    {
      name: 'jd-cercle-v1',
      // On ne persiste que ce qui doit survivre à un rechargement de la page :
      // la manche en cours est volontairement remise à zéro.
      partialize: (s) => ({
        players: s.players,
        customQuestions: s.customQuestions,
        removedDefaultIds: s.removedDefaultIds,
        muted: s.muted,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>
        const customQuestions = Array.isArray(p.customQuestions) ? p.customQuestions : []
        const removedDefaultIds = Array.isArray(p.removedDefaultIds) ? p.removedDefaultIds : []
        const muted = typeof p.muted === 'boolean' ? p.muted : false
        sfx.enabled = !muted
        return {
          ...current,
          players: sanitizePlayers(p.players),
          customQuestions,
          removedDefaultIds,
          questions: buildQuestions(customQuestions, removedDefaultIds),
          muted,
        }
      },
    },
  ),
)

/* ------------------------------------------------------------------ */
/* Sélecteurs hors composant (utilisés par les écrans)                  */
/* ------------------------------------------------------------------ */

export function useActivePlayer(): Player | null {
  return useGameStore((s) => s.players.find((p) => p.id === s.activePlayerId) ?? null)
}

export function useTargetPlayer(): Player | null {
  return useGameStore((s) => s.players.find((p) => p.id === s.targetId) ?? null)
}

export function useCurrentQuestion(): Question | null {
  return useGameStore((s) => s.questions.find((q) => q.id === s.currentQuestionId) ?? null)
}
