import { useCallback, useEffect, useRef, useState } from 'react'
import type { AvatarPose, Friend } from '../data/types'
import {
  approachPoint,
  sitPoint,
  type InteractionTarget,
} from '../data/meadowInteractions'

const APPROACH_MS = 820
const LEAN_MS = 620
const SMELL_MS = 1180
const SIT_MS = 4200
const RETURN_MS = 820
const AMBIENT_MIN_MS = 17000
const AMBIENT_SPAN_MS = 9000

export type LifePresence = {
  x: number
  y: number
  pose: AvatarPose
  facing: 1 | -1
  bob: number
  walkFrame: number
  sortY?: number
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
}

export function useMeadowLife({
  paused,
  playerId,
  playerHome,
  friends,
  targets,
}: LifeOptions) {
  const [presence, setPresence] = useState<Record<string, LifePresence>>({})
  const presenceRef = useRef(presence)
  const pausedRef = useRef(paused)
  const playerIdRef = useRef(playerId)
  const playerHomeRef = useRef(playerHome)
  const friendsRef = useRef(friends)
  const targetsRef = useRef(targets)
  const busyActors = useRef(new Set<string>())
  const busyTargets = useRef(new Set<string>())
  const timersRef = useRef<number[]>([])
  const waitersRef = useRef<Array<() => void>>([])
  const epochRef = useRef(0)

  const clearPlayback = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
    waitersRef.current.forEach((resolve) => resolve())
    waitersRef.current = []
  }, [])

  const actorHome = useCallback((actorId: string): ActorHome | null => {
    if (actorId === playerIdRef.current) {
      return {
        id: actorId,
        x: playerHomeRef.current.x,
        y: playerHomeRef.current.y,
        pose: 'idle',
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

  const writePresence = useCallback((actorId: string, next: LifePresence) => {
    setPresence((current) => ({ ...current, [actorId]: next }))
  }, [])

  const clearActor = useCallback((actorId: string) => {
    busyActors.current.delete(actorId)
    setPresence((current) => {
      if (!(actorId in current)) return current
      const next = { ...current }
      delete next[actorId]
      return next
    })
  }, [])

  const cancelAll = useCallback(() => {
    epochRef.current += 1
    clearPlayback()
    busyActors.current.clear()
    busyTargets.current.clear()
    setPresence({})
  }, [clearPlayback])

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
  }, [friends, paused, playerHome, playerId, targets])

  useEffect(() => () => cancelAll(), [cancelAll])

  useEffect(() => {
    if (paused) cancelAll()
  }, [cancelAll, paused])

  const startInteraction = useCallback(
    (actorId: string, targetId: string) => {
      if (pausedRef.current) return false
      if (busyActors.current.has(actorId) || busyTargets.current.has(targetId)) {
        return false
      }

      const target = targetsRef.current.find((item) => item.id === targetId)
      const home = actorHome(actorId)
      const start = currentPoint(actorId)
      if (!target || !home || !start) return false
      if (actorId !== playerIdRef.current && home.pose === 'rest') return false

      const epoch = epochRef.current
      busyActors.current.add(actorId)
      busyTargets.current.add(targetId)

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      const approach = approachPoint(start, target)
      const seated = target.kind === 'sit' ? sitPoint(target) : null

      const finish = () => {
        if (epoch !== epochRef.current) return
        busyTargets.current.delete(targetId)
        clearActor(actorId)
      }

      const wait = (ms: number) =>
        new Promise<void>((resolve) => {
          waitersRef.current.push(resolve)
          const timer = window.setTimeout(() => {
            waitersRef.current = waitersRef.current.filter(
              (waiter) => waiter !== resolve,
            )
            resolve()
          }, ms)
          timersRef.current.push(timer)
        })

      const travel = (
        from: { x: number; y: number },
        to: { x: number; y: number },
        facing: 1 | -1,
        duration: number,
      ) =>
        new Promise<void>((resolve) => {
          const started = performance.now()
          const tick = (now: number) => {
            if (epoch !== epochRef.current) {
              resolve()
              return
            }
            const t = Math.min(1, (now - started) / duration)
            const eased = easeInOutCubic(t)
            writePresence(actorId, {
              x: lerp(from.x, to.x, eased),
              y: lerp(from.y, to.y, eased),
              pose: t < 0.92 ? 'walk' : 'idle',
              facing,
              bob: t < 0.92 ? Math.abs(Math.sin(t * Math.PI * 10)) * 1.5 : 0,
              walkFrame: Math.floor(t * 14) % 2,
            })
            if (t < 1) {
              requestAnimationFrame(tick)
              return
            }
            resolve()
          }
          requestAnimationFrame(tick)
        })

      const run = async () => {
        if (reducedMotion) {
          if (target.kind === 'sit' && seated) {
            writePresence(actorId, {
              ...seated,
              pose: 'sit',
              bob: 0,
              walkFrame: 0,
            })
          } else {
            writePresence(actorId, {
              x: approach.x,
              y: approach.y,
              pose: 'smell',
              facing: approach.facing,
              bob: 0,
              walkFrame: 0,
            })
          }
          await wait(900)
          finish()
          return
        }

        await travel(start, approach, approach.facing, APPROACH_MS)
        if (epoch !== epochRef.current) return

        if (target.kind === 'smell') {
          writePresence(actorId, {
            x: approach.x,
            y: approach.y,
            pose: 'lean',
            facing: approach.facing,
            bob: 0,
            walkFrame: 0,
          })
          await wait(LEAN_MS)
          if (epoch !== epochRef.current) return
          writePresence(actorId, {
            x: approach.x,
            y: approach.y,
            pose: 'smell',
            facing: approach.facing,
            bob: 0,
            walkFrame: 0,
          })
          await wait(SMELL_MS)
        } else if (seated) {
          writePresence(actorId, {
            ...seated,
            pose: 'sit',
            bob: 0,
            walkFrame: 0,
          })
          await wait(SIT_MS)
        }

        if (epoch !== epochRef.current) return
        const latestHome = actorHome(actorId) ?? home
        await travel(
          currentPoint(actorId) ?? approach,
          latestHome,
          latestHome.x >= (currentPoint(actorId)?.x ?? approach.x) ? 1 : -1,
          RETURN_MS,
        )
        finish()
      }

      void run()
      return true
    },
    [actorHome, clearActor, currentPoint, writePresence],
  )

  useEffect(() => {
    if (paused) return

    let cancelled = false
    let timer = 0

    const schedule = () => {
      const delay = AMBIENT_MIN_MS + Math.random() * AMBIENT_SPAN_MS
      timer = window.setTimeout(() => {
        if (cancelled || pausedRef.current) return
        if (document.visibilityState !== 'visible') {
          schedule()
          return
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          schedule()
          return
        }

        const availableTargets = targetsRef.current.filter(
          (target) => !busyTargets.current.has(target.id),
        )
        const actors = [
          playerIdRef.current,
          ...friendsRef.current
            .filter(
              (friend) =>
                friend.id !== playerIdRef.current && friend.pose !== 'rest',
            )
            .map((friend) => friend.id),
        ].filter((id) => id && !busyActors.current.has(id))

        if (availableTargets.length > 0 && actors.length > 0) {
          const actorId = actors[Math.floor(Math.random() * actors.length)]
          const actorPoint = currentPoint(actorId)
          const nearby = actorPoint
            ? [...availableTargets].sort(
                (a, b) =>
                  distance(actorPoint, a) - distance(actorPoint, b),
              )
            : availableTargets
          const target = nearby[0]
          if (actorId && target) startInteraction(actorId, target.id)
        }

        schedule()
      }, delay)
    }

    schedule()
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [currentPoint, paused, startInteraction])

  return {
    presence,
    startInteraction,
    cancelAll,
    getPlayerPoint,
  }
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function distance(
  from: { x: number; y: number },
  to: { x: number; y: number },
) {
  return Math.hypot(from.x - to.x, from.y - to.y)
}
