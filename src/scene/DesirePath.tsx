import { useEffect, useId, useRef } from 'react'
import { BASELINE_RANGE, BASELINE_START } from '../data/pathProgress'
import type { PathProgress, PathWalkReveal } from '../data/types'
import { PATH_TEXTURES } from './assets'
import { bindMeasurePath, PATH_D, PATH_FOOTPRINTS } from './pathGeometry'
import { clamp, SCENE_HEIGHT, SCENE_WIDTH } from './sceneLayout'

type DesirePathProps = {
  progress: PathProgress
  walk?: PathWalkReveal | null
}

export function DesirePath({ progress, walk = null }: DesirePathProps) {
  const reactId = useId().replace(/:/g, '')
  const measureRef = useRef<SVGPathElement>(null)
  const reveal = clamp(progress.reveal, 0, 1)
  const walkVibrancy = walk
    ? Math.min(1, Math.max(progress.vibrancy, 0.58 + walk.wear * 0.34))
    : progress.vibrancy

  useEffect(() => {
    bindMeasurePath(measureRef.current)
    return () => bindMeasurePath(null)
  }, [])

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path ref={measureRef} d={PATH_D} fill="none" stroke="none" />

      <PathTextures id={reactId} />

      <PathWearLayer
        id={`${reactId}-base`}
        textureId={reactId}
        baseline={progress.baseline}
        vibrancy={progress.vibrancy}
        revealStart={0}
        revealEnd={reveal}
      />

      {walk && Math.abs(walk.current - walk.start) > 0.001 ? (
        <PathWearLayer
          id={`${reactId}-walk`}
          textureId={reactId}
          baseline={progress.baseline}
          vibrancy={walkVibrancy}
          revealStart={Math.min(walk.start, walk.current)}
          revealEnd={Math.max(walk.start, walk.current)}
        />
      ) : null}
    </svg>
  )
}

function PathTextures({ id }: { id: string }) {
  return (
    <defs>
      <pattern
        id={`${id}-flat`}
        patternUnits="userSpaceOnUse"
        width="168"
        height="168"
      >
        <image href={PATH_TEXTURES.flattened} width="168" height="168" />
      </pattern>
      <pattern
        id={`${id}-worn`}
        patternUnits="userSpaceOnUse"
        width="152"
        height="152"
      >
        <image href={PATH_TEXTURES.wornGrass} width="152" height="152" />
      </pattern>
      <pattern
        id={`${id}-dirt`}
        patternUnits="userSpaceOnUse"
        width="140"
        height="140"
      >
        <image href={PATH_TEXTURES.dirt} width="140" height="140" />
      </pattern>
    </defs>
  )
}

function PathWearLayer({
  id,
  textureId,
  baseline,
  vibrancy,
  revealStart,
  revealEnd,
}: {
  id: string
  textureId: string
  baseline: number
  vibrancy: number
  revealStart: number
  revealEnd: number
}) {
  const core = clamp(baseline, 0, 1)
  const fresh = clamp(vibrancy, 0, 1)
  const quiet = 1 - fresh
  const rawEstablished = clamp((core - BASELINE_START) / BASELINE_RANGE, 0, 1)
  const established =
    rawEstablished <= 0 ? 0 : 0.16 + 0.84 * rawEstablished
  const grassRemain = clamp(
    0.34 + (1 - established) * 0.28 + quiet * 0.26,
    0.22,
    0.92,
  )
  const wornWidth = 34 + established * 16 + fresh * 4
  const earthWidth = 4 + established * 16 + fresh * 3
  const holeBias = -1.28 + grassRemain * 0.62
  const dirtBias = -2.05 + established * 0.62 + fresh * 0.16
  const footprintTone =
    established + fresh * 0.35 > 0.48 ? '#7c6844' : '#9aa45a'
  const start = clamp(revealStart, 0, 1)
  const end = clamp(revealEnd, 0, 1)
  const length = Math.max(0, end - start)

  return (
    <>
      <defs>
        <filter id={`${id}-holes`} x="-35%" y="-35%" width="170%" height="170%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05"
            numOctaves="4"
            seed="11"
            result="warp"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="warp"
            scale={20 + quiet * 6}
            xChannelSelector="R"
            yChannelSelector="G"
            result="warped"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.09"
            numOctaves="3"
            seed="5"
            result="noise"
          />
          <feColorMatrix in="noise" type="luminanceToAlpha" result="noiseAlpha" />
          <feComponentTransfer in="noiseAlpha" result="threshold">
            <feFuncA type="linear" slope="3.6" intercept={holeBias} />
          </feComponentTransfer>
          <feComposite in="warped" in2="threshold" operator="in" />
        </filter>
        <filter id={`${id}-clumps`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.06"
            numOctaves="3"
            seed="9"
            result="noise"
          />
          <feColorMatrix in="noise" type="luminanceToAlpha" result="noiseAlpha" />
          <feComponentTransfer in="noiseAlpha" result="threshold">
            <feFuncA type="linear" slope="4.2" intercept={dirtBias} />
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="threshold" operator="in" />
          <feGaussianBlur stdDeviation="0.45" />
        </filter>
        <mask id={`${id}-reveal`}>
          <path
            d={PATH_D}
            fill="none"
            stroke="white"
            strokeWidth="132"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${length} 1`}
            strokeDashoffset={-start}
          />
        </mask>
      </defs>

      <g mask={`url(#${id}-reveal)`}>
        <path
          d={PATH_D}
          fill="none"
          stroke={`url(#${textureId}-flat)`}
          strokeWidth={wornWidth + 24 + fresh * 4}
          strokeLinecap="round"
          opacity={0.1 + established * 0.28 + fresh * 0.16}
          filter={`url(#${id}-holes)`}
          style={{ mixBlendMode: 'multiply' }}
        />
        <path
          d={PATH_D}
          fill="none"
          stroke={`url(#${textureId}-worn)`}
          strokeWidth={wornWidth}
          strokeLinecap="round"
          opacity={0.08 + established * 0.28 + fresh * 0.1}
          filter={`url(#${id}-holes)`}
          style={{ mixBlendMode: 'multiply' }}
        />
        <path
          d={PATH_D}
          fill="none"
          stroke="#d4dc78"
          strokeWidth={wornWidth * 0.74}
          strokeLinecap="round"
          opacity={0.12 + grassRemain * 0.16}
          filter={`url(#${id}-holes)`}
          style={{ mixBlendMode: 'soft-light' }}
        />
        <path
          d={PATH_D}
          fill="none"
          stroke={`url(#${textureId}-dirt)`}
          strokeWidth={earthWidth}
          strokeLinecap="round"
          opacity={established * 0.5 + fresh * 0.1}
          filter={`url(#${id}-clumps)`}
          style={{ mixBlendMode: 'multiply' }}
        />

        {PATH_FOOTPRINTS.map((point, index) => (
          <g
            key={`${point.x}-${point.y}`}
            transform={`translate(${point.x} ${point.y}) rotate(${point.angle - 90})`}
            opacity={established * 0.06 + fresh * 0.16}
          >
            <ellipse
              cx={index % 2 === 0 ? -4.2 : 4.2}
              cy="-4.6"
              rx="2.5"
              ry="4.6"
              fill={footprintTone}
            />
            <ellipse
              cx={index % 2 === 0 ? 4.2 : -3.4}
              cy="5"
              rx="2.5"
              ry="4.6"
              fill={footprintTone}
            />
          </g>
        ))}
      </g>
    </>
  )
}
