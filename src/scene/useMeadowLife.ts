import { useCallback, useEffect, useRef, useState } from 'react'
import {
  chooseNearbyWaypoint,
  sceneryObstacles,
  type RoamObstacle,
} from '../data/meadowRoam'
import {
  approachPoint,
  chooseSeat,
  occupancyKey,
  sitPoint,
  type InteractionTarget,
  type SeatId,
} from '../data/meadowInteractions'
import type { AvatarPose, Friend } from '../data/types'
import {
  easeInOutCubic,
  facingFromTravel,
  lerp,
  needsTurn,
  travelDurationMs,
  TURN_MS,
  walkFrameAtElapsed,
  type Facing,
} from './locomotion'

const LEAN_MS = 620
const SMELL_MS = 1180
const SIT_MS = 8400
const REDUCED_SIT_MS = 1800
const REDUCED_SMELL_MS = 900
const STROLL_SPEED = 30
const STROLL_MIN_MS = 2800
const STROLL_MAX_MS = 7200
const IDLE_MIN_MS = 9000
const IDLE_SPAN_MS = 8000
const PAUSE_MIN_MS = 4200
const PAUSE_SPAN_MS = 4600
const INTERACT_CHANCE = 0.32

export type LifeMode =
  | 'idle'
  | 'strolling'
  | 'pausing'
  | 'approaching'
  | 'interacting'
  | 'sitting'

export type LifePresence = {
  x: number
  y: number
  pose: AvatarPose
  facing: Facing
  bob: number
  walkFrame: number
  sortY?: number
  mode?: LifeMode
}

type ActorHome = {
  id: string
  x: number
  y: number
  pose: AvatarPose
}

type LifeOptions = {
  paused: boolean
  playerId: string
  playerHome: { x: number; y: number }
  friends: Friend[]
  targets: InteractionTarget[]
  obstacles?: RoamObstacle[]
}

export function useMeadowLife({
  paused,
  playerId,
  playerHome,
  friends,
  targets,
  obstacles = [],
}: LifeOptions) {
  const [presence, setPresence] = useState<Record<string, LifePresence>>({})
  const presenceRef = useRef(presence)
  const pausedRef = useRef(paused)
  const playerIdRef = useRef(playerId)
  const playerHomeRef = useRef(playerHome)
  const friendsRef = useRef(friends)
  const targetsRef = useRef(targets)
  const obstaclesRef = useRef(obstacles)
  const busyActors = useRef(new Set<string>())
  const busySeats = useRef(new Set<string>())
  const actorEpoch = useRef<Record<string, number>>({})
  const actorFacing = useRef<Record<string, Facing>>({})
  const timersRef = useRef<number[]>([])
  const actorTimers = useRef<Record<string, number>>({})
  const waitersRef = useRef<Array<() => void>>([])
  const freezeEpoch = useRef(0)
  const interactionWaiters = useRef<Record<string, Promise<void>>>({})

  const writePresence = useCallback((actorId: string, next: LifePresence) => {
    presenceRef.current = { ...presenceRef.current, [actorId]: next }
    setPresence(presenceRef.current)
  }, [])

  const actorHome = useCallback((actorId: string): ActorHome | null => {
    if (actorId === playerIdRef.current) {
      const friend = friendsRef.current.find((item) => item.id === actorId)
      return {
        id: actorId,
        x: playerHomeRef.current.x,
        y: playerHomeRef.current.y,
        pose: friend?.pose === 'rest' ? 'rest' : 'idle',
      }
    }
    const friend = friendsRef.current.find((item) => item.id === actorId)
    if (!friend) return null
    return { id: friend.id, x: friend.x, y: friend.y, pose: friend.pose }
  }, [])

  const currentPoint = useCallback(
    (actorId: string) => {
      const live = presenceRef.current[actorId]
      if (live) return { x: live.x, y: live.y }
      const home = actorHome(actorId)
      return home ? { x: home.x, y: home.y } : null
    },
    [actorHome],
  )

  const currentFacing = useCallback((actorId: string): Facing => {
    return (
      presenceRef.current[actorId]?.facing ??
      actorFacing.current[actorId] ??
      1
    )
  }, [])

  const rememberFacing = useCallback((actorId: string, facing: Facing) => {
    actorFacing.current[actorId] = facing
  }, [])

  const occupiedPoints = useCallback(
    (exceptId?: string) => {
      const ids = [
        playerIdRef.current,
        ...friendsRef.current.map((friend) => friend.id),
      ]
      return ids.flatMap((id) => {
        if (!id || id === exceptId) return []
        const point = currentPoint(id)
        return point ? [point] : []
      })
    },
    [currentPoint],
  )

  const roamObstacles = useCallback((): RoamObstacle[] => {
    return [...sceneryObstacles(), ...obstaclesRef.current]
  }, [])

  const settleActor = useCallback(
    (actorId: string, mode: LifeMode = 'pausing') => {
      const point = currentPoint(actorId)
      if (!point) return
      const facing = currentFacing(actorId)
      writePresence(actorId, {
        x: point.x,
        y: point.y,
        pose: actorHome(actorId)?.pose === 'rest' ? 'rest' : 'idle',
        facing,
        bob: 0,
        walkFrame: 0,
        mode,
      })
    },
    [actorHome, currentFacing, currentPoint, writePresence],
  )

  const bumpActor = useCallback((actorId: string) => {
    actorEpoch.current[actorId] = (actorEpoch.current[actorId] ?? 0) + 1
    const timer = actorTimers.current[actorId]
    if (timer) {
      window.clearTimeout(timer)
      delete actorTimers.current[actorId]
    }
  }, [])

  const clearPlayback = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
    Object.values(actorTimers.current).forEach((timer) =>
      window.clearTimeout(timer),
    )
    actorTimers.current = {}
    waitersRef.current.forEach((resolve) => resolve())
    waitersRef.current = []
  }, [])

  const wait = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      waitersRef.current.push(resolve)
      const timer = window.setTimeout(() => {
        waitersRef.current = waitersRef.current.filter(
          (waiter) => waiter !== resolve,
        )
        resolve()
      }, ms)
      timersRef.current.push(timer)
    })
  }, [])

  const travel = useCallback(
    async (
      actorId: string,
      from: { x: number; y: number },
      to: { x: number; y: number },
      duration: number,
      mode: LifeMode,
      epoch: number,
    ) => {
      const facing = facingFromTravel(currentFacing(actorId), from.x, to.x)
      if (needsTurn(currentFacing(actorId), facing)) {
        rememberFacing(actorId, facing)
        writePresence(actorId, {
          x: from.x,
          y: from.y,
          pose: 'idle',
          facing,
          bob: 0,
          walkFrame: 0,
          mode: 'pausing',
        })
        await wait(TURN_MS)
        if (
          epoch !== (actorEpoch.current[actorId] ?? 0) ||
          pausedRef.current
        ) {
          settleActor(actorId, 'pausing')
          return
        }
      } else {
        rememberFacing(actorId, facing)
      }

      await new Promise<void>((resolve) => {
        const started = performance.now()
        const tick = (now: number) => {
          if (epoch !== (actorEpoch.current[actorId] ?? 0)) {
            resolve()
            return
          }
          if (pausedRef.current) {
            settleActor(actorId, 'pausing')
            resolve()
            return
          }
          const t = Math.min(1, (now - started) / duration)
          const eased = easeInOutCubic(t)
          const walking = t < 0.94
          writePresence(actorId, {
            x: lerp(from.x, to.x, eased),
            y: lerp(from.y, to.y, eased),
            pose: walking ? 'walk' : 'idle',
            facing,
            bob: walking ? Math.abs(Math.sin(t * Math.PI * 8)) * 1.1 : 0,
            walkFrame: walking ? walkFrameAtElapsed(now - started) : 0,
            mode,
          })
          if (t < 1) {
            requestAnimationFrame(tick)
            return
          }
          resolve()
        }
        requestAnimationFrame(tick)
      })
    },
    [currentFacing, rememberFacing, settleActor, wait, writePresence],
  )

  const freezeInPlace = useCallback(() => {
    freezeEpoch.current += 1
    Object.keys(actorEpoch.current).forEach((actorId) => {
      actorEpoch.current[actorId] = (actorEpoch.current[actorId] ?? 0) + 1
    })
    clearPlayback()
    busyActors.current.clear()
    busySeats.current.clear()
    Object.keys(presenceRef.current).forEach((actorId) => {
      settleActor(actorId, 'pausing')
    })
  }, [clearPlayback, settleActor])

  const releaseActor = useCallback(
    (actorId: string) => {
      bumpActor(actorId)
      busyActors.current.delete(actorId)
      const next = { ...presenceRef.current }
      delete next[actorId]
      presenceRef.current = next
      setPresence(next)
    },
    [bumpActor],
  )

  const getPlayerPoint = useCallback(() => {
    return currentPoint(playerIdRef.current)
  }, [currentPoint])

  useEffect(() => {
    presenceRef.current = presence
  }, [presence])

  useEffect(() => {
    pausedRef.current = paused
    playerIdRef.current = playerId
    playerHomeRef.current = playerHome
    friendsRef.current = friends
    targetsRef.current = targets
    obstaclesRef.current = obstacles
  }, [friends, obstacles, paused, playerHome, playerId, targets])

  useEffect(() => () => freezeInPlace(), [freezeInPlace])

  useEffect(() => {
    if (paused) freezeInPlace()
  }, [freezeInPlace, paused])

  const startInteraction = useCallback(
    (actorId: string, targetId: string) => {
      if (pausedRef.current) return false
      if (busyActors.current.has(actorId)) return false

      const target = targetsRef.current.find((item) => item.id === targetId)
      const home = actorHome(actorId)
      const start = currentPoint(actorId)
      if (!target || !home || !start) return false
      if (home.pose === 'rest') return false

      let seat: SeatId = 'main'
      if (target.kind === 'sit') {
        const claimed = chooseSeat(start, target, busySeats.current)
        if (!claimed) return false
        seat = claimed
      } else if (busySeats.current.has(occupancyKey(target.id))) {
        return false
      }

      bumpActor(actorId)
      const epoch = actorEpoch.current[actorId] ?? 0
      const occupancy = occupancyKey(target.id, seat)
      busyActors.current.add(actorId)
      busySeats.current.add(occupancy)

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      const approach = approachPoint(start, target, seat)
      const seated = target.kind === 'sit' ? sitPoint(target, seat) : null

      const finish = () => {
        if (epoch !== (actorEpoch.current[actorId] ?? 0)) return
        busySeats.current.delete(occupancy)
        busyActors.current.delete(actorId)
        if (target.kind === 'sit') {
          rememberFacing(actorId, approach.facing)
          writePresence(actorId, {
            x: approach.x,
            y: approach.y,
            pose: actorHome(actorId)?.pose === 'rest' ? 'rest' : 'idle',
            facing: approach.facing,
            bob: 0,
            walkFrame: 0,
            mode: 'pausing',
          })
          return
        }
        settleActor(actorId, 'pausing')
      }

      const run = async () => {
        if (reducedMotion) {
          if (target.kind === 'sit' && seated) {
            rememberFacing(actorId, seated.facing)
            writePresence(actorId, {
              ...seated,
              pose: 'sit',
              bob: 0,
              walkFrame: 0,
              mode: 'sitting',
            })
          } else {
            rememberFacing(actorId, approach.facing)
            writePresence(actorId, {
              x: approach.x,
              y: approach.y,
              pose: 'smell',
              facing: approach.facing,
              bob: 0,
              walkFrame: 0,
              mode: 'interacting',
            })
          }
          await wait(target.kind === 'sit' ? REDUCED_SIT_MS : REDUCED_SMELL_MS)
          finish()
          return
        }

        await travel(
          actorId,
          start,
          approach,
          travelDurationMs(start, approach, 32, 1800, 7200),
          'approaching',
          epoch,
        )
        if (epoch !== (actorEpoch.current[actorId] ?? 0)) return

        if (target.kind === 'smell') {
          rememberFacing(actorId, approach.facing)
          writePresence(actorId, {
            x: approach.x,
            y: approach.y,
            pose: 'lean',
            facing: approach.facing,
            bob: 0,
            walkFrame: 0,
            mode: 'interacting',
          })
          await wait(LEAN_MS)
          if (epoch !== (actorEpoch.current[actorId] ?? 0)) return
          writePresence(actorId, {
            x: approach.x,
            y: approach.y,
            pose: 'smell',
            facing: approach.facing,
            bob: 0,
            walkFrame: 0,
            mode: 'interacting',
          })
          await wait(SMELL_MS)
        } else if (seated) {
          rememberFacing(actorId, seated.facing)
          writePresence(actorId, {
            ...seated,
            pose: 'sit',
            bob: 0,
            walkFrame: 0,
            mode: 'sitting',
          })
          await wait(SIT_MS)
        }

        finish()
      }

      const pending = run()
      interactionWaiters.current[actorId] = pending
      void pending.finally(() => {
        if (interactionWaiters.current[actorId] === pending) {
          delete interactionWaiters.current[actorId]
        }
      })
      return true
    },
    [
      actorHome,
      bumpActor,
      currentPoint,
      rememberFacing,
      settleActor,
      travel,
      wait,
      writePresence,
    ],
  )

  const strollActor = useCallback(
    async (actorId: string, epoch: number) => {
      const start = currentPoint(actorId)
      if (!start) return false
      const destination = chooseNearbyWaypoint(
        start,
        roamObstacles(),
        occupiedPoints(actorId),
      )
      if (!destination) return false

      busyActors.current.add(actorId)
      const duration = travelDurationMs(
        start,
        destination,
        STROLL_SPEED,
        STROLL_MIN_MS,
        STROLL_MAX_MS,
      )
      await travel(actorId, start, destination, duration, 'strolling', epoch)
      busyActors.current.delete(actorId)
      if (epoch !== (actorEpoch.current[actorId] ?? 0)) return false
      settleActor(actorId, 'pausing')
      return true
    },
    [
      currentPoint,
      occupiedPoints,
      roamObstacles,
      settleActor,
      travel,
    ],
  )

  const runActorTurn = useCallback(
    async (actorId: string) => {
      if (pausedRef.current) return
      if (document.visibilityState !== 'visible') return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      if (busyActors.current.has(actorId)) return

      const home = actorHome(actorId)
      if (!home) return
      if (home.pose === 'rest') return

      const epoch = actorEpoch.current[actorId] ?? 0
      const actorPoint = currentPoint(actorId)
      const nearbyTargets = targetsRef.current.filter((target) => {
        if (target.kind === 'sit') {
          return actorPoint
            ? chooseSeat(actorPoint, target, busySeats.current) !== null
            : false
        }
        return !busySeats.current.has(occupancyKey(target.id))
      })
      const closest = actorPoint
        ? [...nearbyTargets].sort(
            (a, b) =>
              Math.hypot(actorPoint.x - a.x, actorPoint.y - a.y) -
              Math.hypot(actorPoint.x - b.x, actorPoint.y - b.y),
          )[0]
        : nearbyTargets[0]

      const shouldInteract =
        Boolean(closest) && Math.random() < INTERACT_CHANCE
      if (shouldInteract && closest) {
        const started = startInteraction(actorId, closest.id)
        if (started) {
          await interactionWaiters.current[actorId]
          return
        }
      }

      await strollActor(actorId, epoch)
    },
    [actorHome, currentPoint, startInteraction, strollActor],
  )

  const scheduleActorRef = useRef<(actorId: string, delay: number) => void>(
    () => {},
  )
  const scheduleActor = useCallback(
    (actorId: string, delay: number) => {
      const existing = actorTimers.current[actorId]
      if (existing) window.clearTimeout(existing)
      actorTimers.current[actorId] = window.setTimeout(() => {
        delete actorTimers.current[actorId]
        if (pausedRef.current) return
        void runActorTurn(actorId).finally(() => {
          if (pausedRef.current) return
          const rest =
            PAUSE_MIN_MS +
            Math.random() * PAUSE_SPAN_MS +
            Math.random() * IDLE_SPAN_MS
          scheduleActorRef.current(actorId, rest)
        })
      }, delay)
    },
    [runActorTurn],
  )
  useEffect(() => {
    scheduleActorRef.current = scheduleActor
  }, [scheduleActor])

  useEffect(() => {
    if (paused) return

    const restingIds = new Set(
      friends
        .filter((friend) => friend.pose === 'rest')
        .map((friend) => friend.id),
    )
    const actorIds = [
      playerId,
      ...friends
        .filter((friend) => friend.id !== playerId)
        .map((friend) => friend.id),
    ].filter((actorId) => actorId && !restingIds.has(actorId))

    actorIds.forEach((actorId, index) => {
      const delay =
        IDLE_MIN_MS +
        Math.random() * IDLE_SPAN_MS +
        index * 1400 +
        Math.random() * 1800
      scheduleActor(actorId, delay)
    })

    return () => {
      Object.values(actorTimers.current).forEach((timer) =>
        window.clearTimeout(timer),
      )
      actorTimers.current = {}
    }
  }, [friends, paused, playerId, scheduleActor])

  return {
    presence,
    startInteraction,
    releaseActor,
    getPlayerPoint,
  }
}
