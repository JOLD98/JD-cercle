import { avatarById } from '../../data/avatars'

interface AvatarProps {
  avatarId: string
  /** Taille en pixels (carré). */
  size?: number
  /** Ajoute un anneau lumineux (joueur en évidence). */
  ring?: boolean
  className?: string
}

/**
 * Pastille d'avatar : dégradé festif + emoji, parfaitement lisible
 * aussi bien en 40 px (liste) qu'en 128 px (vainqueur du tirage).
 */
export function Avatar({ avatarId, size = 56, ring = false, className = '' }: AvatarProps) {
  const def = avatarById(avatarId)
  return (
    <span
      className={`avatar ${ring ? 'avatar-ring' : ''} ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.5),
        backgroundImage: `linear-gradient(135deg, ${def.from}, ${def.to})`,
      }}
      aria-hidden="true"
    >
      {def.emoji}
    </span>
  )
}
