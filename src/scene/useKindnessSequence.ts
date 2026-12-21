import { useCallback, useEffect, useRef, useState } from 'react'
import { encouragementForCount } from '../data/encouragements'
import { pathWear } from '../data/pathProgress'
import { PLAYER_REST } from '../data/player'
import type {
  Friend,
  PathProgress,
  PathWalkReveal,
  WalkPhase,
} from '../data/types'
import {
  facingFromAngle,
  pointAtPathProgress,
  WALK_END_PROGRESS,
  WALK_START_PROGRESS,
} from './pathGeometry'

const PREPARE_MS = 560
const WALK_MS = 4200
const COMPLETE_MS = 820
const RETURN_PATH_MS = 2000
const RETURN_REST_MS = 420

export type PlayerRest = {
  x: number
  y: number
}

export type KindnessSequenceView = {
  phase: WalkPhase
  locked: boolean
  player: Pick<Friend, 'x' | 'y' | 'pose' | 'status'>
  facing: 1 | -1
  bob: number
  path: PathProgress | null
  walk: PathWalkReveal | null
  feedback: { message: string; seeds: number } | null
  holdSeedBalance: number | null
}

type PlayArgs = {
  fromPath: PathProgress
  toPath: PathProgress
  seedsAwarded: number
  contributionCount: number
  previousSeedBalance: number
}

function idleView(rest: PlayerRest): KindnessSequenceView {
  return {
    phase: 'idle',
    locked: false,
    player: {
      x: rest.x,
      y: rest.y,
      pose: 'idle',
      status: 'Standing by the path',
    },
    facing: 1,
    bob: 0,
    path: null,
    walk: null,
    feedback: null,
    holdSeedBalance: null,
  }
}

export function useKindnessSequence(rest: PlayerRest = PLAYER_REST) {
  const restRef = useRef(rest)
  const [view, setView] = useState<KindnessSequenceView>(() => idleView(rest))
  const frameRef = useRef<number | null>(null)
  const timersRef = useRef<number[]>([])
  const playingRef = useRef(false)

  const clearPlayback = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
  }, [])

  useEffect(() => clearPlayback, [clearPlayback])

  useEffect(() => {
    restRef.current = rest
    if (playingRef.current) return
    setView((current) =>
      current.phase === 'idle'
        ? {
            ...current,
            player: {
              ...current.player,
              x: rest.x,
              y: rest.y,
            },
          }
        : current,
    )
  }, [rest])

  const play = useCallback(
    (args: PlayArgs) => {
      if (playingRef.current) return false
      playingRef.current = true
      clearPlayback()

      const playerRest = restRef.current
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      const walkStart = WALK_START_PROGRESS
      const walkEnd = WALK_END_PROGRESS
      const previousWear = pathWear(args.fromPath)
      const nextWear = pathWear(args.toPath)
      const freshWear = Math.min(1, Math.max(nextWear, previousWear + 0.16))
      const message = encouragementForCount(args.contributionCount)

      const finish = () => {
        playingRef.current = false
        setView({
          ...idleView(restRef.current),
          feedback: { message, seeds: args.seedsAwarded },
        })
        const hide = window.setTimeout(() => {
          setView((current) =>
            current.phase === 'idle' ? { ...current, feedback: null } : current,
          )
        }, 4200)
        timersRef.current.push(hide)
      }

      if (reducedMotion) {
        setView({
          phase: 'completing',
          locked: true,
          player: {
            x: playerRest.x,
            y: playerRest.y,
            pose: 'idle',
            status: 'Standing by the path',
          },
          facing: 1,
          bob: 0,
          path: args.toPath,
          walk: null,
          feedback: { message, seeds: args.seedsAwarded },
          holdSeedBalance: null,
        })
        const done = window.setTimeout(finish, 700)
        timersRef.current.push(done)
        return true
      }

      const walkStartPoint = pointAtPathProgress(walkStart)

      const runPhase = (
        duration: number,
        onFrame: (t: number) => void,
        onDone: () => void,
      ) => {
        const started = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - started) / duration)
          onFrame(easeInOutCubic(t))
          if (t < 1) {
            frameRef.current = requestAnimationFrame(tick)
            return
          }
          onDone()
        }
        frameRef.current = requestAnimationFrame(tick)
      }

      setView({
        phase: 'preparing',
        locked: true,
        player: {
          x: playerRest.x,
          y: playerRest.y,
          pose: 'idle',
          status: 'Stepping onto the path',
        },
        facing: walkStartPoint.x >= playerRest.x ? 1 : -1,
        bob: 0,
        path: args.fromPath,
        walk: { start: walkStart, current: walkStart, wear: freshWear },
        feedback: null,
        holdSeedBalance: args.previousSeedBalance,
      })

      runPhase(
        PREPARE_MS,
        (t) => {
          setView((current) => ({
            ...current,
            player: {
              ...current.player,
              x: lerp(playerRest.x, walkStartPoint.x, t),
              y: lerp(playerRest.y, walkStartPoint.y, t),
              pose: t > 0.55 ? 'walk' : 'idle',
            },
          }))
        },
        () => {
          setView((current) => ({
            ...current,
            phase: 'walking',
            player: {
              ...current.player,
              pose: 'walk',
              status: 'Walking the path',
            },
          }))

          runPhase(
            WALK_MS,
            (t) => {
              const progress = lerp(walkStart, walkEnd, t)
              const point = pointAtPathProgress(progress)
              const step = Math.abs(Math.sin(t * Math.PI * 14))
              setView((current) => ({
                ...current,
                facing: facingFromAngle(point.angle),
                bob: step * 2.2,
                player: {
                  ...current.player,
                  x: point.x,
                  y: point.y,
                  pose: 'walk',
                },
                walk: {
                  start: walkStart,
                  current: progress,
                  wear: freshWear,
                },
              }))
            },
            () => {
              const endPoint = pointAtPathProgress(walkEnd)
              setView((current) => ({
                ...current,
                phase: 'completing',
                bob: 0,
                walk: null,
                holdSeedBalance: null,
                feedback: { message, seeds: args.seedsAwarded },
                player: {
                  x: endPoint.x,
                  y: endPoint.y,
                  pose: 'idle',
                  status: 'Standing by the path',
                },
              }))

              runPhase(
                COMPLETE_MS,
                (t) => {
                  setView((current) => ({
                    ...current,
                    path: {
                      baseline: lerp(args.fromPath.baseline, args.toPath.baseline, t),
                      vibrancy: lerp(args.fromPath.vibrancy, args.toPath.vibrancy, t),
                      reveal: 1,
                    },
                  }))
                },
                () => {
                  setView((current) => ({
                    ...current,
                    phase: 'returning',
                    path: args.toPath,
                    player: {
                      ...current.player,
                      pose: 'walk',
                      status: 'Returning to the meadow',
                    },
                  }))

                  runPhase(
                    RETURN_PATH_MS,
                    (t) => {
                      const progress = lerp(walkEnd, walkStart, t)
                      const point = pointAtPathProgress(progress)
                      const step = Math.abs(Math.sin(t * Math.PI * 10))
                      setView((current) => ({
                        ...current,
                        facing: facingFromAngle(point.angle + 180),
                        bob: step * 1.8,
                        player: {
                          ...current.player,
                          x: point.x,
                          y: point.y,
                          pose: 'walk',
                        },
                      }))
                    },
                    () => {
                      runPhase(
                        RETURN_REST_MS,
                        (t) => {
                          setView((current) => ({
                            ...current,
                            bob: 0,
                            facing: restRef.current.x >= walkStartPoint.x ? 1 : -1,
                            player: {
                              ...current.player,
                              pose: t > 0.45 ? 'idle' : 'walk',
                              x: lerp(walkStartPoint.x, restRef.current.x, t),
                              y: lerp(walkStartPoint.y, restRef.current.y, t),
                            },
                          }))
                        },
                        finish,
                      )
                    },
                  )
                },
              )
            },
          )
        },
      )

      return true
    },
    [clearPlayback],
  )

  return { view, play }
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}
