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
} from './pathGeometry'
import {
  chooseExitRest,
  chooseWalkDirection,
  type WalkObstacle,
} from './walkPlan'

const PREPARE_MS = 520
const WALK_MS = 4000
const COMPLETE_MS = 780
const EXIT_MS = 520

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
  walkFrame: number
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
  obstacles?: WalkObstacle[]
}

type SequenceOptions = {
  rest?: PlayerRest
  onSettled?: (rest: PlayerRest) => void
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
    walkFrame: 0,
    path: null,
    walk: null,
    feedback: null,
    holdSeedBalance: null,
  }
}

export function useKindnessSequence({
  rest = PLAYER_REST,
  onSettled,
}: SequenceOptions = {}) {
  const restX = rest.x
  const restY = rest.y
  const restRef = useRef({ x: restX, y: restY })
  const onSettledRef = useRef(onSettled)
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
    onSettledRef.current = onSettled
  }, [onSettled])

  useEffect(() => {
    restRef.current = { x: restX, y: restY }
    if (playingRef.current) return
    setView((current) =>
      current.phase === 'idle'
        ? {
            ...current,
            player: {
              ...current.player,
              x: restX,
              y: restY,
            },
          }
        : current,
    )
  }, [restX, restY])

  const play = useCallback(
    (args: PlayArgs) => {
      if (playingRef.current) return false
      playingRef.current = true
      clearPlayback()

      const playerRest = restRef.current
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      const south = pointAtPathProgress(0)
      const north = pointAtPathProgress(1)
      const direction = chooseWalkDirection(playerRest, south, north)
      const walkStart = direction.start
      const walkEnd = direction.end
      const walkStartPoint = pointAtPathProgress(walkStart)
      const walkEndPoint = pointAtPathProgress(walkEnd)
      const exitRest = chooseExitRest(walkEnd, args.obstacles ?? [])
      const previousWear = pathWear(args.fromPath)
      const nextWear = pathWear(args.toPath)
      const freshWear = Math.min(1, Math.max(nextWear, previousWear + 0.16))
      const message = encouragementForCount(args.contributionCount)
      const travelFacing = (progress: number) => {
        const point = pointAtPathProgress(progress)
        return walkStart <= walkEnd
          ? facingFromAngle(point.angle)
          : facingFromAngle(point.angle + 180)
      }

      const finish = (settled: PlayerRest) => {
        playingRef.current = false
        restRef.current = settled
        onSettledRef.current?.(settled)
        setView({
          ...idleView(settled),
          facing: settled.x >= walkEndPoint.x ? 1 : -1,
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
            x: exitRest.x,
            y: exitRest.y,
            pose: 'idle',
            status: 'Standing by the path',
          },
          facing: exitRest.x >= walkEndPoint.x ? 1 : -1,
          bob: 0,
          walkFrame: 0,
          path: args.toPath,
          walk: null,
          feedback: { message, seeds: args.seedsAwarded },
          holdSeedBalance: null,
        })
        const done = window.setTimeout(() => finish(exitRest), 700)
        timersRef.current.push(done)
        return true
      }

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
        walkFrame: 0,
        path: args.fromPath,
        walk: { start: walkStart, current: walkStart, wear: freshWear },
        feedback: null,
        holdSeedBalance: args.previousSeedBalance,
      })

      runPhase(
        PREPARE_MS,
        (t) => {
          const walking = t > 0.42
          setView((current) => ({
            ...current,
            facing: walkStartPoint.x >= playerRest.x ? 1 : -1,
            bob: walking ? stepBob(t, 1.6) : 0,
            walkFrame: walking ? walkFrameAt(t) : 0,
            player: {
              ...current.player,
              x: lerp(playerRest.x, walkStartPoint.x, t),
              y: lerp(playerRest.y, walkStartPoint.y, t),
              pose: walking ? 'walk' : 'idle',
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
              setView((current) => ({
                ...current,
                facing: travelFacing(progress),
                bob: stepBob(t, 2),
                walkFrame: walkFrameAt(t),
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
              setView((current) => ({
                ...current,
                phase: 'completing',
                bob: 0,
                walkFrame: 0,
                walk: null,
                holdSeedBalance: null,
                feedback: { message, seeds: args.seedsAwarded },
                facing: exitRest.x >= walkEndPoint.x ? 1 : -1,
                player: {
                  x: walkEndPoint.x,
                  y: walkEndPoint.y,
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
                    phase: 'exiting',
                    path: args.toPath,
                    player: {
                      ...current.player,
                      pose: 'walk',
                      status: 'Stepping off the path',
                    },
                  }))

                  runPhase(
                    EXIT_MS,
                    (t) => {
                      const walking = t < 0.78
                      setView((current) => ({
                        ...current,
                        bob: walking ? stepBob(t, 1.4) : 0,
                        walkFrame: walking ? walkFrameAt(t) : 0,
                        facing: exitRest.x >= walkEndPoint.x ? 1 : -1,
                        player: {
                          ...current.player,
                          pose: walking ? 'walk' : 'idle',
                          x: lerp(walkEndPoint.x, exitRest.x, t),
                          y: lerp(walkEndPoint.y, exitRest.y, t),
                        },
                      }))
                    },
                    () => finish(exitRest),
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

function stepBob(t: number, amount: number) {
  return Math.abs(Math.sin(t * Math.PI * 12)) * amount
}

function walkFrameAt(t: number) {
  return Math.floor(t * 16) % 2
}
