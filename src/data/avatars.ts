/**
 * Galerie d'avatars — 12 au maximum : humains, animaux et le joker.
 * Chacun combine un emoji et un dégradé festif pour rester reconnaissable
 * même réduit à une pastille de 40 px pendant le tirage au sort.
 * Règle du jeu : un avatar ne peut être utilisé qu'une seule fois.
 */

export interface AvatarDef {
  id: string
  emoji: string
  from: string
  to: string
}

export const AVATARS: AvatarDef[] = [
  /* --- Humains --- */
  { id: 'femme', emoji: '👩', from: '#FF9A9E', to: '#E11D48' },
  { id: 'homme', emoji: '👨', from: '#A5B4FC', to: '#3730A3' },
  { id: 'fille', emoji: '👧', from: '#99F6E4', to: '#0D9488' },
  { id: 'garcon', emoji: '👦', from: '#93C5FD', to: '#2563EB' },
  { id: 'barbu', emoji: '🧔', from: '#F5D0A9', to: '#9A3412' },
  { id: 'mamie', emoji: '👵', from: '#DDD6FE', to: '#7C3AED' },

  /* --- Animaux --- */
  { id: 'renard', emoji: '🦊', from: '#FFA95C', to: '#EA580C' },
  { id: 'hibou', emoji: '🦉', from: '#A5F3FC', to: '#0E7490' },
  { id: 'panda', emoji: '🐼', from: '#F1F5F9', to: '#475569' },
  { id: 'lion', emoji: '🦁', from: '#FDE047', to: '#B45309' },
  { id: 'grenouille', emoji: '🐸', from: '#97F3B8', to: '#16A34A' },

  /* --- Le joker --- */
  { id: 'joker', emoji: '🃏', from: '#F0ABFC', to: '#A21CAF' },
]

const BY_ID = new Map(AVATARS.map((a) => [a.id, a]))

/** Retourne l'avatar demandé, avec repli sûr sur le premier. */
export function avatarById(id: string): AvatarDef {
  return BY_ID.get(id) ?? AVATARS[0]
}
