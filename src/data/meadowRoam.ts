import { PATH_FOOTPRINTS } from '../scene/pathGeometry'
import { MEADOW_SCENERY } from './meadowScenery'

export type RoamPoint = {
  x: number
  y: number
}

export type RoamObstacle = RoamPoint & {
  radius?: number
}

export const ROAM_WAYPOINTS: RoamPoint[] = [
  { x: 548, y: 548 },
  { x: 612, y: 688 },
  { x: 534, y: 812 },
  { x: 668, y: 792 },
  { x: 724, y: 548 },
  { x: 700, y: 848 },
  { x: 936, y: 548 },
  { x: 1012, y: 688 },
  { x: 1088, y: 812 },
  { x: 980, y: 868 },
  { x: 628, y: 620 },
  { x: 1104, y: 612 },
]

const PATH_CLEARANCE = 58
const OBSTACLE_CLEARANCE = 56
const ACTOR_CLEARANCE = 54
const MIN_STROLL = 72
const MAX_STROLL = 210

export function isPondOrWater(point: RoamPoint) {
  return point.x > 1260 && point.y > 640
}

export function isTreeOrRockMass(point: RoamPoint) {
  if (point.x < 310 && point.y < 500) return true
  if (point.x > 1360 && point.y < 520) return true
  if (point.x < 280 && point.y > 760) return true
  return false
}

export function isOnOpenLawn(point: RoamPoint) {
  return (
    point.x >= 430 &&
    point.x <= 1240 &&
    point.y >= 430 &&
    point.y <= 900 &&
    !isPondOrWater(point) &&
    !isTreeOrRockMass(point)
  )
}

export function distanceBetween(a: RoamPoint, b: RoamPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function distanceToPath(point: RoamPoint) {
  let best = Number.POSITIVE_INFINITY
  for (const sample of PATH_FOOTPRINTS) {
    best = Math.min(best, distanceBetween(point, sample))
  }
  return best
}

export function isSafeRoamPoint(
  point: RoamPoint,
  obstacles: RoamObstacle[] = [],
  occupied: RoamPoint[] = [],
) {
  if (!isOnOpenLawn(point)) return false
  if (distanceToPath(point) < PATH_CLEARANCE) return false
  if (
    obstacles.some((obstacle) => {
      const clearance = obstacle.radius ?? OBSTACLE_CLEARANCE
      return distanceBetween(point, obstacle) < clearance
    })
  ) {
    return false
  }
  return occupied.every(
    (other) => distanceBetween(point, other) >= ACTOR_CLEARANCE,
  )
}

export function sceneryObstacles(): RoamObstacle[] {
  return MEADOW_SCENERY.map((item) => ({
    x: item.x,
    y: item.y,
    radius: item.assetKey === 'decorations/gingham-bench' ? 108 : 62,
  }))
}

export function chooseNearbyWaypoint(
  from: RoamPoint,
  obstacles: RoamObstacle[] = [],
  occupied: RoamPoint[] = [],
  random = Math.random,
): RoamPoint | null {
  const nearby = ROAM_WAYPOINTS.filter((point) => {
    const distance = distanceBetween(from, point)
    return (
      distance >= MIN_STROLL &&
      distance <= MAX_STROLL &&
      isSafeRoamPoint(point, obstacles, occupied)
    )
  })

  if (nearby.length > 0) {
    return nearby[Math.floor(random() * nearby.length)] ?? null
  }

  const fallback = ROAM_WAYPOINTS.filter((point) =>
    isSafeRoamPoint(point, obstacles, occupied),
  )
  if (fallback.length === 0) return null

  fallback.sort((a, b) => distanceBetween(from, a) - distanceBetween(from, b))
  return fallback[0] ?? null
}
