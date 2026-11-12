/**
 * Petit moteur sonore 100 % synthétisé (Web Audio API).
 * Aucun fichier audio à charger : les sons sont générés à la volée,
 * ce qui garde le bundle minuscule et fonctionne hors-ligne.
 *
 * Toute la API est protégée par try/catch : si l'AudioContext est indisponible
 * (autoplay bloqué, navigateur sans API), le jeu continue simplement en silence.
 */

let ctx: AudioContext | null = null

/** État du son piloté depuis le store (persisté en localStorage). */
export const sfx = {
  enabled: true,
}

function audio(): AudioContext | null {
  if (!sfx.enabled) return null
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      ctx = new Ctor()
    }
    // Certains navigateurs créent le contexte en état "suspended" : on le reprend.
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

/** Émet une note simple (fréquence, durée, type d'onde, volume). */
function tone(freq: number, duration: number, opts: { delay?: number; type?: OscillatorType; gain?: number; slideTo?: number } = {}) {
  const ac = audio()
  if (!ac) return
  const { delay = 0, type = 'sine', gain = 0.05, slideTo } = opts
  try {
    const t0 = ac.currentTime + delay
    const osc = ac.createOscillator()
    const amp = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration)
    amp.gain.setValueAtTime(0.0001, t0)
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012)
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
    osc.connect(amp).connect(ac.destination)
    osc.start(t0)
    osc.stop(t0 + duration + 0.02)
  } catch {
    /* silence */
  }
}

export const sounds = {
  /** Clic léger (micro-interaction). */
  tap() {
    tone(520, 0.07, { type: 'triangle', gain: 0.035, slideTo: 720 })
  },
  /** Tick du tirage au sort. */
  tick() {
    tone(880, 0.05, { type: 'square', gain: 0.022 })
  },
  /** Victoire du tirage : petite sonnerie ascendante. */
  win() {
    tone(659, 0.16, { type: 'triangle', gain: 0.05 })
    tone(880, 0.18, { type: 'triangle', gain: 0.05, delay: 0.1 })
    tone(1175, 0.3, { type: 'triangle', gain: 0.05, delay: 0.22 })
  },
  /** Ouverture d'un secret. */
  reveal() {
    tone(392, 0.35, { type: 'sine', gain: 0.05 })
    tone(523, 0.35, { type: 'sine', gain: 0.04, delay: 0.06 })
    tone(659, 0.45, { type: 'sine', gain: 0.04, delay: 0.12 })
  },
  /** Erreur de code PIN. */
  error() {
    tone(220, 0.16, { type: 'sawtooth', gain: 0.04, slideTo: 130 })
  },
  /** Succès (code PIN validé, question ajoutée…). */
  success() {
    tone(587, 0.12, { type: 'sine', gain: 0.05 })
    tone(880, 0.2, { type: 'sine', gain: 0.05, delay: 0.1 })
  },
  /** Tranche du vin (révélation). */
  drink() {
    tone(300, 0.4, { type: 'sine', gain: 0.05, slideTo: 640 })
  },
}
