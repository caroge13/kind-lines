export const SCENE_WIDTH = 1672
export const SCENE_HEIGHT = 941

export type WorldMetrics = {
  scale: number
  worldWidth: number
  worldHeight: number
  minPanX: number
  maxPanX: number
  minPanY: number
  maxPanY: number
}

/** Cover the viewport with a uniformly scaled meadow, then pan if needed. */
export function getWorldMetrics(
  viewportWidth: number,
  viewportHeight: number,
): WorldMetrics {
  const scale = Math.max(
    viewportWidth / SCENE_WIDTH,
    viewportHeight / SCENE_HEIGHT,
  )
  const worldWidth = SCENE_WIDTH * scale
  const worldHeight = SCENE_HEIGHT * scale

  return {
    scale,
    worldWidth,
    worldHeight,
    minPanX: Math.min(0, viewportWidth - worldWidth),
    maxPanX: 0,
    minPanY: Math.min(0, viewportHeight - worldHeight),
    maxPanY: 0,
  }
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** Start with the path near the visual center, especially on narrow screens. */
export function worldToScreen(
  worldX: number,
  worldY: number,
  camera: { panX: number; panY: number; scale: number },
) {
  return {
    x: camera.panX + worldX * camera.scale,
    y: camera.panY + worldY * camera.scale,
  }
}

export function getInitialPan(
  viewportWidth: number,
  viewportHeight: number,
  metrics: WorldMetrics,
) {
  const pathFocusX = 840 * metrics.scale
  const pathFocusY = 560 * metrics.scale

  return {
    x: clamp(
      viewportWidth / 2 - pathFocusX,
      metrics.minPanX,
      metrics.maxPanX,
    ),
    y: clamp(
      viewportHeight / 2 - pathFocusY,
      metrics.minPanY,
      metrics.maxPanY,
    ),
  }
}
