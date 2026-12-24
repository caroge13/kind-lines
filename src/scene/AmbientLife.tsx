import { useEffect, useState } from 'react'
import { AMBIENT_SPRITES } from './assets'

type AmbientLifeProps = {
  worldScale: number
  compact?: boolean
}

const PETALS = [
  { sprite: 0, x: 214, delay: '0s', duration: '14s', drift: 86 },
  { sprite: 1, x: 268, delay: '3.4s', duration: '16s', drift: 64 },
  { sprite: 2, x: 318, delay: '7.1s', duration: '15s', drift: 102 },
  { sprite: 0, x: 176, delay: '9.6s', duration: '17s', drift: 74 },
  { sprite: 1, x: 352, delay: '12.2s', duration: '13.5s', drift: 58 },
] as const

export function AmbientLife({ worldScale, compact = false }: AmbientLifeProps) {
  const [reducedMotion, setReducedMotion] = useState(false)
  const [flap, setFlap] = useState(false)
  const [butterflies, setButterflies] = useState([
    { x: 540, y: 360, facing: 1 as 1 | -1 },
    { x: 980, y: 520, facing: -1 as 1 | -1 },
  ])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const flapTimer = window.setInterval(() => {
      setFlap((current) => !current)
    }, 180)
    return () => window.clearInterval(flapTimer)
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion) return
    let frame = 0
    const started = performance.now()
    const tick = (now: number) => {
      const t = (now - started) / 1000
      setButterflies([
        {
          x: 520 + Math.sin(t * 0.28) * 150 + Math.sin(t * 0.11) * 40,
          y: 348 + Math.cos(t * 0.22) * 46,
          facing: Math.cos(t * 0.28) >= 0 ? 1 : -1,
        },
        {
          x: 1010 + Math.sin(t * 0.19 + 1.4) * 130,
          y: 508 + Math.cos(t * 0.17 + 0.6) * 38,
          facing: Math.cos(t * 0.19 + 1.4) >= 0 ? 1 : -1,
        },
      ])
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reducedMotion])

  if (reducedMotion) return null

  const petals = compact ? PETALS.slice(0, 3) : PETALS
  const visibleButterflies = compact ? butterflies.slice(0, 1) : butterflies
  const petalSize = Math.max(18, 28 * worldScale)
  const butterflySize = Math.max(16, 28 * worldScale)

  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 5200 }}>
      {petals.map((petal, index) => (
        <img
          key={`${petal.x}-${index}`}
          src={AMBIENT_SPRITES.petals[petal.sprite]}
          alt=""
          draggable={false}
          className="kl-petal absolute max-w-none select-none"
          style={{
            width: petalSize,
            height: petalSize,
            left: petal.x * worldScale,
            top: 92 * worldScale,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
            ['--petal-drift' as string]: `${petal.drift * worldScale}px`,
            ['--petal-fall' as string]: `${310 * worldScale}px`,
          }}
        />
      ))}
      {visibleButterflies.map((butterfly, index) => (
        <img
          key={`butterfly-${index}`}
          src={flap ? AMBIENT_SPRITES.butterflyFold : AMBIENT_SPRITES.butterflyOpen}
          alt=""
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            width: butterflySize,
            height: butterflySize,
            left: butterfly.x * worldScale,
            top: butterfly.y * worldScale,
            transform: `scaleX(${butterfly.facing})`,
          }}
        />
      ))}
    </div>
  )
}
