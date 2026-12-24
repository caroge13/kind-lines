export type Facing = 1 | -1

export const FACING_DX_THRESHOLD = 10
export const WALK_FRAME_MS = 280
export const WALK_STEP_DISTANCE = 22
export const TURN_MS = 360

export function nextFacing(
  previous: Facing,
  dx: number,
  threshold = FACING_DX_THRESHOLD,
): Facing {
  if (Math.abs(dx) < threshold) return previous
  return dx > 0 ? 1 : -1
}

export function facingFromTravel(
  previous: Facing,
  fromX: number,
  toX: number,
  threshold = FACING_DX_THRESHOLD,
): Facing {
  return nextFacing(previous, toX - fromX, threshold)
}

export function needsTurn(current: Facing, next: Facing) {
  return current !== next
}

export function walkFrameAtElapsed(elapsedMs: number, frameMs = WALK_FRAME_MS) {
  return Math.floor(Math.max(0, elapsedMs) / frameMs) % 2
}

export function walkFrameAtDistance(
  distance: number,
  step = WALK_STEP_DISTANCE,
) {
  return Math.floor(Math.max(0, distance) / step) % 2
}

export function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t
}

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

export function travelDurationMs(
  from: { x: number; y: number },
  to: { x: number; y: number },
  speed: number,
  minMs: number,
  maxMs: number,
) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  const raw = (distance / Math.max(speed, 1)) * 1000
  return Math.min(maxMs, Math.max(minMs, raw))
}
