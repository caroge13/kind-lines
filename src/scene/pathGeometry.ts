/**
 * Shared desire-path geometry in 1672×941 meadow coordinates.
 * Avatar walking and progressive deepening should both follow this curve.
 */
export const PATH_D =
  'M 812 918 C 786 858, 838 822, 808 768 C 774 706, 858 678, 836 616 C 812 548, 748 528, 786 468 C 828 402, 906 392, 872 332'

export type PathPoint = {
  x: number
  y: number
  angle: number
}

/**
 * Pre-sampled points along PATH_D. Runtime sampling needs a mounted SVG path,
 * so these stay available for footprints and later walking.
 */
export const PATH_FOOTPRINTS: PathPoint[] = [
  { x: 804.6, y: 877.8, angle: -86.6 },
  { x: 812.4, y: 837.3, angle: -75.8 },
  { x: 817.3, y: 796.5, angle: -96.7 },
  { x: 803.4, y: 757.9, angle: -109.4 },
  { x: 803.9, y: 717.6, angle: -68.5 },
  { x: 824.0, y: 681.6, angle: -58.9 },
  { x: 839.3, y: 643.6, angle: -84.1 },
  { x: 831.0, y: 603.8, angle: -114.9 },
  { x: 809.7, y: 568.5, angle: -126.4 },
  { x: 785.3, y: 535.2, angle: -121.9 },
  { x: 774.7, y: 496.3, angle: -81.1 },
  { x: 792.0, y: 459.3, angle: -53.3 },
  { x: 820.0, y: 429.0, angle: -41.6 },
  { x: 851.8, y: 402.7, angle: -40.2 },
  { x: 878.1, y: 371.4, angle: -71.0 },
]

/** Rio walks the full shared path for each kindness log. */
export const WALK_START_PROGRESS = 0
export const WALK_END_PROGRESS = 1

let measurePath: SVGPathElement | null = null

export function bindMeasurePath(path: SVGPathElement | null) {
  measurePath = path
}

export function getPathLength() {
  return measurePath?.getTotalLength() ?? 0
}

export function pointAtPathProgress(progress: number): PathPoint {
  const path = measurePath
  if (!path) {
    return fallbackPoint(progress)
  }

  const length = path.getTotalLength()
  const distance = clamp01(progress) * length
  const point = path.getPointAtLength(distance)
  const ahead = path.getPointAtLength(Math.min(length, distance + 2))
  const behind = path.getPointAtLength(Math.max(0, distance - 2))
  const from = distance >= length - 2 ? behind : point
  const to = distance >= length - 2 ? point : ahead

  return {
    x: point.x,
    y: point.y,
    angle: (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI,
  }
}

export function nearestPathProgress(x: number, y: number) {
  const path = measurePath
  if (!path) return WALK_START_PROGRESS

  const length = path.getTotalLength()
  let bestDistance = Number.POSITIVE_INFINITY
  let bestProgress = WALK_START_PROGRESS

  for (let distance = 0; distance <= length; distance += 2) {
    const point = path.getPointAtLength(distance)
    const delta = Math.hypot(point.x - x, point.y - y)
    if (delta < bestDistance) {
      bestDistance = delta
      bestProgress = distance / length
    }
  }

  return bestProgress
}

export function facingFromAngle(angle: number): 1 | -1 {
  const dx = Math.cos((angle * Math.PI) / 180)
  return dx < -0.12 ? -1 : 1
}

/** Sample evenly spaced points for future walk animation. */
export function samplePath(steps = 16): PathPoint[] {
  if (!measurePath) return []

  const points: PathPoint[] = []
  for (let index = 0; index <= steps; index += 1) {
    points.push(pointAtPathProgress(index / steps))
  }
  return points
}

function fallbackPoint(progress: number): PathPoint {
  const index = Math.round(clamp01(progress) * (PATH_FOOTPRINTS.length - 1))
  return PATH_FOOTPRINTS[index] ?? PATH_FOOTPRINTS[0]
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}
