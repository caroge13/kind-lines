import { describe, expect, it } from 'vitest'
import { MEMBER_SLOTS } from './memberPlacement'
import { MEADOW_SCENERY } from './meadowScenery'
import { PATH_FOOTPRINTS } from '../scene/pathGeometry'
import {
  DECORATION_CATALOG,
  DECORATION_SLOTS,
  availableSlotsForItem,
  slotFitsItem,
} from './decorations'

function distance(
  a: { x: number; y: number },
  b: { x: number; y: number },
) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

describe('decoration catalogue', () => {
  it('keeps the approved shop items and prices', () => {
    expect(DECORATION_CATALOG.map((item) => [item.id, item.price])).toEqual([
      ['mushroom', 12],
      ['watering-can', 18],
      ['potted-plant', 24],
      ['lantern', 36],
      ['fence', 48],
      ['bench', 60],
      ['lavender', 14],
      ['flowers-pink', 14],
      ['flowers-white', 14],
      ['sunflower', 16],
      ['mossy-rock', 16],
      ['hydrangea', 18],
      ['garden-signpost', 22],
      ['flowering-shrub', 26],
      ['garden-shrub', 28],
      ['birdbath', 34],
    ])
  })

  it('lets smaller items use larger slots', () => {
    expect(slotFitsItem('small', 'small')).toBe(true)
    expect(slotFitsItem('medium', 'small')).toBe(true)
    expect(slotFitsItem('large', 'medium')).toBe(true)
    expect(slotFitsItem('small', 'medium')).toBe(false)
    expect(slotFitsItem('medium', 'large')).toBe(false)
  })

  it('hides occupied slots unless the item is already there', () => {
    const open = availableSlotsForItem(
      DECORATION_SLOTS,
      ['slot-01', 'slot-19'],
      'small',
    )
    expect(open.some((slot) => slot.id === 'slot-01')).toBe(false)

    const moving = availableSlotsForItem(
      DECORATION_SLOTS,
      ['slot-01', 'slot-19'],
      'large',
      'slot-19',
    )
    expect(moving.some((slot) => slot.id === 'slot-19')).toBe(true)
    expect(moving.every((slot) => slot.sizeClass === 'large')).toBe(true)
  })
})

describe('decoration slots', () => {
  it('keeps slots on open lawn away from the path, friends, and scenery', () => {
    expect(DECORATION_SLOTS).toHaveLength(22)

    for (const slot of DECORATION_SLOTS) {
      expect(slot.x).toBeGreaterThan(400)
      expect(slot.x).toBeLessThan(1420)
      expect(slot.y).toBeGreaterThan(400)
      expect(slot.y).toBeLessThan(920)

      for (const footprint of PATH_FOOTPRINTS) {
        expect(distance(slot, footprint)).toBeGreaterThan(78)
      }
      for (const friend of MEMBER_SLOTS) {
        expect(distance(slot, friend)).toBeGreaterThan(72)
      }
      for (const scenery of MEADOW_SCENERY) {
        expect(distance(slot, scenery)).toBeGreaterThan(68)
      }
    }
  })

  it('spaces slots far enough apart to avoid heavy overlap', () => {
    for (let i = 0; i < DECORATION_SLOTS.length; i += 1) {
      for (let j = i + 1; j < DECORATION_SLOTS.length; j += 1) {
        expect(distance(DECORATION_SLOTS[i], DECORATION_SLOTS[j])).toBeGreaterThan(
          78,
        )
      }
    }
  })
})
