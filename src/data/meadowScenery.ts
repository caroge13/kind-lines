import type { DecorationPlacement } from './types'

/**
 * Permanent unowned meadow scenery.
 * These stay in the world even after the shop opens. Shop purchases add extra copies.
 */
export const MEADOW_SCENERY: DecorationPlacement[] = [
  {
    id: 'scenery-mushroom',
    assetKey: 'decorations/mushroom',
    ownerId: null,
    x: 230,
    y: 670,
    scale: 0.28,
  },
  {
    id: 'scenery-lantern',
    assetKey: 'decorations/lantern',
    ownerId: null,
    x: 900,
    y: 600,
    scale: 0.22,
  },
  {
    id: 'scenery-plant',
    assetKey: 'decorations/potted-plant',
    ownerId: null,
    x: 692,
    y: 418,
    scale: 0.2,
  },
  {
    id: 'scenery-bench',
    assetKey: 'decorations/gingham-bench',
    ownerId: null,
    x: 408,
    y: 444,
    scale: 0.2,
  },
  {
    id: 'scenery-watering-can',
    assetKey: 'decorations/watering-can',
    ownerId: null,
    x: 1400,
    y: 500,
    scale: 0.2,
  },
  {
    id: 'scenery-fence',
    assetKey: 'decorations/fence',
    ownerId: null,
    x: 1180,
    y: 775,
    scale: 0.22,
  },
]
