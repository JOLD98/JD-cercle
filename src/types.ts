/**
 * JD-cercle — modèle de données partagé
 */

/** Les phases (écrans) du cycle de jeu. */
export type Phase =
  | 'setup'       // Inscription des joueurs (+ easter egg admin)
  | 'admin'       // Dashboard secret de gestion des questions
  | 'draw'        // Tirage au sort (animation de suspense)
  | 'solo'        // Lecture isolée du secret
  | 'designation' // Le joueur pointe un participant
  | 'choice'      // La cible décide : découvrir / refuser
  | 'reveal'      // Révélation de la question (option "Découvrir")
  | 'refusal'     // La cible a refusé (option "Refuser")

/** Résultat du choix de la cible. */
export type Outcome = 'discovered' | 'refused'

/** Un participant inscrit à la partie. */
export interface Player {
  id: string
  name: string
  avatarId: string
}

/** Une question du jeu (par défaut ou ajoutée par l'administrateur). */
export interface Question {
  id: string
  text: string
  origin: 'default' | 'custom'
}

/** Limites de joueurs imposées par le cahier des charges. */
export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 12

/** Garde-fou de la base de questions côté administrateur. */
export const MAX_QUESTIONS = 200
