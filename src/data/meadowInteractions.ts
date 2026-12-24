import type { DecorationPlacement } from './types'
import { MEADOW_SCENERY } from './meadowScenery'

export type InteractionKind = 'smell' | 'sit'
export type SeatId = 'left' | 'right' | 'main'

export type InteractionTarget = {
  id: string
  kind: InteractionKind
  name: string
  assetKey: string
  x: number
  y: number
  scale: number
}

const SMELL_ASSET_KEYS = new Set([
  'decorations/potted-plant',
  'decorations/lavender',
  'decorations/sunflower',
  'decorations/hydrangea',
  'decorations/flowering-shrub',
  'vegetation/flowers-pink',
  'vegetation/flowers-white',
])

const SIT_ASSET_KEYS = new Set(['decorations/bench', 'decorations/gingham-bench'])

const SCENERY_NAMES: Record<string, string> = {
  'scenery-plant': 'Potted plant',
  'scenery-bench': 'Garden bench',
}

export function interactionKindForAsset(assetKey: string): InteractionKind | null {
  if (SMELL_ASSET_KEYS.has(assetKey)) return 'smell'
  if (SIT_ASSET_KEYS.has(assetKey)) return 'sit'
  return null
}

export function sceneryInteractionName(scenery: DecorationPlacement) {
  return SCENERY_NAMES[scenery.id] ?? 'Meadow fixture'
}

export function seatsForTarget(target: InteractionTarget): SeatId[] {
  if (target.kind !== 'sit') return []
  return target.assetKey === 'decorations/gingham-bench'
    ? ['left', 'right']
    : ['main']
}

export function occupancyKey(targetId: string, seat: SeatId = 'main') {
  return `${targetId}:${seat}`
}

export function collectInteractionTargets(
  placed: Array<{
    id: string
    name: string
    assetKey: string
    x: number
    y: number
    scale: number
  }>,
): InteractionTarget[] {
  const sceneryTargets = MEADOW_SCENERY.flatMap((item) => {
    const kind = interactionKindForAsset(item.assetKey)
    if (!kind) return []
    return [
      {
        id: item.id,
        kind,
        name: sceneryInteractionName(item),
        assetKey: item.assetKey,
        x: item.x,
        y: item.y,
        scale: item.scale,
      },
    ]
  })

  const placedTargets = placed.flatMap((item) => {
    const kind = interactionKindForAsset(item.assetKey)
    if (!kind) return []
    return [
      {
        id: item.id,
        kind,
        name: item.name,
        assetKey: item.assetKey,
        x: item.x,
        y: item.y,
        scale: item.scale,
      },
    ]
  })

  return [...sceneryTargets, ...placedTargets]
}

export function approachPoint(
  actor: { x: number; y: number },
  target: InteractionTarget,
  seat: SeatId = 'main',
) {
  if (target.kind === 'sit') {
    const seated = sitPoint(target, seat)
    return {
      x: seated.x,
      y: target.y + 36,
      facing: (actor.x <= seated.x ? 1 : -1) as 1 | -1,
    }
  }

  const side = actor.x <= target.x ? -1 : 1
  const reach = Math.max(46, 92 * target.scale)
  return {
    x: target.x + side * reach,
    y: target.y + 16,
    facing: (side < 0 ? 1 : -1) as 1 | -1,
  }
}

export function sitPoint(target: InteractionTarget, seat: SeatId = 'main') {
  if (seat === 'left') {
    return {
      x: target.x - 52,
      y: target.y - 22,
      sortY: target.y + 14,
      facing: 1 as const,
    }
  }
  if (seat === 'right') {
    return {
      x: target.x + 48,
      y: target.y - 22,
      sortY: target.y + 14,
      facing: 1 as const,
    }
  }
  return {
    x: target.x + 8,
    y: target.y - 28,
    sortY: target.y + 10,
    facing: 1 as const,
  }
}

export function chooseSeat(
  actor: { x: number; y: number },
  target: InteractionTarget,
  occupied: Iterable<string>,
): SeatId | null {
  const taken = new Set(occupied)
  const open = seatsForTarget(target).filter(
    (seat) => !taken.has(occupancyKey(target.id, seat)),
  )
  if (open.length === 0) return null
  return [...open].sort((a, b) => {
    const aPoint = sitPoint(target, a)
    const bPoint = sitPoint(target, b)
    return (
      Math.hypot(actor.x - aPoint.x, actor.y - aPoint.y) -
      Math.hypot(actor.x - bPoint.x, actor.y - bPoint.y)
    )
  })[0] ?? null
}

export function interactionLabel(kind: InteractionKind) {
  return kind === 'smell' ? 'Smell the flowers' : 'Sit for a moment'
}
