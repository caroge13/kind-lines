import { describe, expect, it } from 'vitest'
import {
  chooseCopiesToDelete,
  chooseCopiesToPlace,
  groupInventory,
} from './inventory'
import type { OwnedDecoration } from './worldTypes'

function owned(
  id: string,
  itemId: string,
  slotId: string | null = null,
): OwnedDecoration {
  return {
    id,
    itemId,
    name: itemId === 'mushroom' ? 'Mushroom' : 'Lavender',
    assetKey: itemId === 'mushroom' ? 'decorations/mushroom' : 'decorations/lavender',
    scale: 0.28,
    sizeClass: 'small',
    slotId,
    x: slotId ? 10 : null,
    y: slotId ? 20 : null,
    purchasedAt: '2026-12-23T00:00:00.000Z',
  }
}

describe('groupInventory', () => {
  it('stacks identical items without merging instance ids', () => {
    const stacks = groupInventory([
      owned('a', 'mushroom'),
      owned('b', 'mushroom', 'slot-01'),
      owned('c', 'lavender'),
    ])

    expect(stacks).toHaveLength(2)
    const mushrooms = stacks.find((stack) => stack.itemId === 'mushroom')
    expect(mushrooms?.total).toBe(2)
    expect(mushrooms?.placed.map((item) => item.id)).toEqual(['b'])
    expect(mushrooms?.available.map((item) => item.id)).toEqual(['a'])
  })
})

describe('inventory quantities', () => {
  it('places only unplaced copies', () => {
    const [stack] = groupInventory([
      owned('a', 'mushroom'),
      owned('b', 'mushroom'),
      owned('c', 'mushroom', 'slot-02'),
    ])

    expect(chooseCopiesToPlace(stack, 5)).toEqual(['a', 'b'])
  })

  it('deletes unplaced copies before placed ones', () => {
    const [stack] = groupInventory([
      owned('placed', 'mushroom', 'slot-03'),
      owned('free-1', 'mushroom'),
      owned('free-2', 'mushroom'),
    ])

    expect(chooseCopiesToDelete(stack, 2)).toEqual(['free-1', 'free-2'])
    expect(chooseCopiesToDelete(stack, 3)).toEqual(['free-1', 'free-2', 'placed'])
  })
})
