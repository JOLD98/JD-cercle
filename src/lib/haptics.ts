/**
 * Retour haptique discret (vibrations des mobiles).
 * Protégé : absent sur desktop, ou bloqué par le navigateur => no-op.
 */
export function haptic(pattern: number | number[] = 15): void {
  try {
    const nav = navigator as Navigator & { vibrate?: (p: number | number[]) => boolean }
    nav.vibrate?.(pattern)
  } catch {
    /* silence */
  }
}
