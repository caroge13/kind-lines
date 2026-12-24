import type { DecorationPlacement } from './types'
import { MEADOW_SCENERY } from './meadowScenery'

export type InteractionKind = 'smell' | 'sit'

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

const SIT_ASSET_KEYS = new Set(['decorations/bench'])

const SCENERY_NAMES: Record<string, string> = {
  'scenery-plant': 'Potted plant',
  'scenery-bench': 'Wooden bench',
}

export function interactionKindForAsset(assetKey: string): InteractionKind | null {
  if (SMELL_ASSET_KEYS.has(assetKey)) return 'smell'
  if (SIT_ASSET_KEYS.has(assetKey)) return 'sit'
  return null
}

export function sceneryInteractionName(scenery: DecorationPlacement) {
  return SCENERY_NAMES[scenery.id] ?? 'Meadow fixture'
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
) {
  if (target.kind === 'sit') {
    return {
      x: target.x - 78,
      y: target.y + 34,
      facing: 1 as const,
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

export function sitPoint(target: InteractionTarget) {
  return {
    x: target.x + 8,
    y: target.y - 28,
    sortY: target.y + 10,
    facing: 1 as const,
  }
}

export function interactionLabel(kind: InteractionKind) {
  return kind === 'smell' ? 'Smell the flowers' : 'Sit for a moment'
}
