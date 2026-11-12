/**
 * Identifiants uniques (sans dépendance externe).
 * `crypto.randomUUID` est disponible sur tous les navigateurs modernes,
 * on garde un repli pour les environnements plus anciens.
 */
export function uid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
