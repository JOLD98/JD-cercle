import { motion, type HTMLMotionProps } from 'framer-motion'

export type ButtonVariant = 'primary' | 'wine' | 'ghost' | 'danger' | 'soft'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'size'> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Occupe toute la largeur disponible. */
  block?: boolean
}

/**
 * Bouton tactile premium :
 * - whileTap => effet d'enfoncement immédiat au doigt
 * - whileHover => léger relief sur desktop (désactivé si le bouton ne l'est pas)
 * - hauteur minimale de 48 px pour un confort de pouce optimal
 */
export function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  className = '',
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      type="button"
      className={`btn btn-${variant} btn-${size} ${block ? 'btn-block' : ''} ${className}`}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.955 }}
      whileHover={disabled ? undefined : { y: -1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      {...rest}
    >
      {children}
    </motion.button>
  )
}
