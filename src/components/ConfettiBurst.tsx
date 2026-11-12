import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/useGameStore'

const COLORS = ['#FF4D8D', '#FFC44D', '#8B5CFF', '#4DFFA3', '#FF6B9D', '#7CE0FF']

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  size: number
  color: string
  life: number
}

/**
 * Confetti canvas léger (zéro dépendance).
 * S'abonne au compteur `confettiTick` du store : à chaque impulsion,
 * un nouvel essaim de particules est lancé. Inerte si l'utilisateur
 * a réduit les animations dans son système.
 */
export function ConfettiBurst() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const spawn = (count: number) => {
      const w = window.innerWidth
      const h = window.innerHeight
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: w / 2 + (Math.random() - 0.5) * w * 0.5,
          y: h * 0.42 + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 11,
          vy: -6 - Math.random() * 9,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.32,
          size: 6 + Math.random() * 7,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          life: 1,
        })
      }
    }

    const tick = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      ctx.clearRect(0, 0, w, h)

      const list = particlesRef.current
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        p.vy += 0.36 // gravité
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        p.life -= 0.011

        if (p.life <= 0 || p.y > h + 40) {
          list.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = Math.max(p.life, 0)
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.58)
        ctx.restore()
      }

      if (list.length > 0) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }

    const start = () => {
      if (rafRef.current === null) rafRef.current = requestAnimationFrame(tick)
    }

    const unsubscribe = useGameStore.subscribe((state, prev) => {
      if (state.confettiTick === prev.confettiTick) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      spawn(90)
      start()
    })

    return () => {
      unsubscribe()
      window.removeEventListener('resize', resize)
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      particlesRef.current = []
    }
  }, [])

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />
}
