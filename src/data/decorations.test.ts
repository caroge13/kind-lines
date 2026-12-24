import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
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

function readMigration(fileName: string) {
  return readFileSync(resolve('supabase/migrations', fileName), 'utf8')
}

function parseCatalog(sql: string) {
  const items = new Map<
    string,
    {
      name: string
      price: number
      assetKey: string
      scale: number
      sizeClass: string
    }
  >()
  const pattern =
    /\('([^']+)',\s*'([^']+)',\s*(\d+),\s*'([^']+)',\s*([0-9.]+),\s*'([^']+)',\s*true\)/g
  for (const match of sql.matchAll(pattern)) {
    items.set(match[1], {
      name: match[2],
      price: Number(match[3]),
      assetKey: match[4],
      scale: Number(match[5]),
      sizeClass: match[6],
    })
  }
  return items
}

function parseSlots(sql: string) {
  const slots = new Map<string, { x: number; y: number; sizeClass: string }>()
  const pattern = /\('(slot-\d+)',\s*(\d+),\s*(\d+),\s*'([^']+)'\)/g
  for (const match of sql.matchAll(pattern)) {
    slots.set(match[1], {
      x: Number(match[2]),
      y: Number(match[3]),
      sizeClass: match[4],
    })
  }
  return slots
}

function distance(
  a: { x: number; y: number },
  b: { x: number; y: number },
) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

describe('decoration catalogue', () => {
  it('matches the SQL catalogue seed data', () => {
    const sqlCatalog = parseCatalog(
      [
        readMigration('20261221_milestone6_shop_decorations.sql'),
        readMigration('20261223_milestone7_inventory_shop.sql'),
      ].join('\n'),
    )

    expect(sqlCatalog.size).toBe(DECORATION_CATALOG.length)
    for (const item of DECORATION_CATALOG) {
      expect(sqlCatalog.get(item.id)).toEqual({
        name: item.name,
        price: item.price,
        assetKey: item.assetKey,
        scale: item.scale,
        sizeClass: item.sizeClass,
      })
    }
  })

  it('matches the SQL slot seed data', () => {
    const sqlSlots = parseSlots(
      readMigration('20261221_milestone6_shop_decorations.sql'),
    )

    expect(sqlSlots.size).toBe(DECORATION_SLOTS.length)
    for (const slot of DECORATION_SLOTS) {
      expect(sqlSlots.get(slot.id)).toEqual({
        x: slot.x,
        y: slot.y,
        sizeClass: slot.sizeClass,
      })
    }
  })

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
