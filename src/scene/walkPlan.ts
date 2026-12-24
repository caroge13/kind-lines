import { PATH_FOOTPRINTS } from './pathGeometry'

export type WalkPoint = {
  x: number
  y: number
}

export type WalkObstacle = WalkPoint & {
  radius?: number
}

export type WalkDirection = {
  start: 0 | 1
  end: 0 | 1
}

export const PATH_SOUTH = { x: 812, y: 918 }
export const PATH_NORTH = { x: 872, y: 332 }

const SOUTH_EXITS: WalkPoint[] = [
  { x: 748, y: 868 },
  { x: 888, y: 878 },
  { x: 732, y: 804 },
  { x: 904, y: 838 },
]

const NORTH_EXITS: WalkPoint[] = [
  { x: 804, y: 382 },
  { x: 952, y: 368 },
  { x: 768, y: 430 },
  { x: 936, y: 412 },
]

const PATH_CLEARANCE = 46
const OBSTACLE_CLEARANCE = 54

export function distanceBetween(a: WalkPoint, b: WalkPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function chooseWalkDirection(
  player: WalkPoint,
  south: WalkPoint = PATH_SOUTH,
  north: WalkPoint = PATH_NORTH,
): WalkDirection {
  return distanceBetween(player, south) <= distanceBetween(player, north)
    ? { start: 0, end: 1 }
    : { start: 1, end: 0 }
}

export function distanceToPath(point: WalkPoint) {
  let best = Number.POSITIVE_INFINITY
  for (const sample of [PATH_SOUTH, ...PATH_FOOTPRINTS, PATH_NORTH]) {
    best = Math.min(best, distanceBetween(point, sample))
  }
  return best
}

export function chooseExitRest(
  endProgress: 0 | 1,
  obstacles: WalkObstacle[] = [],
): WalkPoint {
  const candidates = endProgress === 0 ? SOUTH_EXITS : NORTH_EXITS
  const open = candidates.find((candidate) => isOpenRest(candidate, obstacles))
  if (open) return open

  const endpoint = endProgress === 0 ? PATH_SOUTH : PATH_NORTH
  const fallback = {
    x: endpoint.x + (endProgress === 0 ? -64 : 64),
    y: endpoint.y + (endProgress === 0 ? -36 : 42),
  }
  return isOpenRest(fallback, obstacles) ? fallback : candidates[0]
}

function isOpenRest(point: WalkPoint, obstacles: WalkObstacle[]) {
  if (distanceToPath(point) < PATH_CLEARANCE) return false
  return obstacles.every((obstacle) => {
    const clearance = obstacle.radius ?? OBSTACLE_CLEARANCE
    return distanceBetween(point, obstacle) >= clearance
  })
}
