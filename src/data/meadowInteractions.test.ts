import { describe, expect, it } from 'vitest'
import {
  approachPoint,
  chooseSeat,
  collectInteractionTargets,
  interactionKindForAsset,
  occupancyKey,
  seatsForTarget,
  sitPoint,
} from './meadowInteractions'

const sceneryBench = {
  id: 'scenery-bench',
  kind: 'sit' as const,
  name: 'Garden bench',
  assetKey: 'decorations/gingham-bench',
  x: 408,
  y: 604,
  scale: 0.2,
}

const shopBench = {
  id: 'owned-bench',
  kind: 'sit' as const,
  name: 'Wooden bench',
  assetKey: 'decorations/bench',
  x: 900,
  y: 700,
  scale: 0.28,
}

describe('meadow interactions', () => {
  it('treats flowers, plants, and benches as compatible objects', () => {
    expect(interactionKindForAsset('decorations/potted-plant')).toBe('smell')
    expect(interactionKindForAsset('decorations/lavender')).toBe('smell')
    expect(interactionKindForAsset('vegetation/flowers-pink')).toBe('smell')
    expect(interactionKindForAsset('decorations/bench')).toBe('sit')
    expect(interactionKindForAsset('decorations/gingham-bench')).toBe('sit')
    expect(interactionKindForAsset('decorations/mushroom')).toBeNull()
    expect(interactionKindForAsset('vegetation/shrub')).toBeNull()
  })

  it('includes the permanent plant and bench with placed copies', () => {
    const targets = collectInteractionTargets([
      {
        id: 'owned-bench',
        name: 'Wooden bench',
        assetKey: 'decorations/bench',
        x: 900,
        y: 700,
        scale: 0.28,
      },
      {
        id: 'owned-mushroom',
        name: 'Mushroom',
        assetKey: 'decorations/mushroom',
        x: 500,
        y: 800,
        scale: 0.28,
      },
    ])

    expect(targets.map((target) => target.id)).toEqual([
      'scenery-plant',
      'scenery-bench',
      'owned-bench',
    ])
    expect(targets.find((target) => target.id === 'scenery-bench')?.assetKey).toBe(
      'decorations/gingham-bench',
    )
  })

  it('stands beside a plant and faces it', () => {
    const target = {
      id: 'scenery-plant',
      kind: 'smell' as const,
      name: 'Potted plant',
      assetKey: 'decorations/potted-plant',
      x: 692,
      y: 418,
      scale: 0.2,
    }

    const fromLeft = approachPoint({ x: 600, y: 500 }, target)
    expect(fromLeft.x).toBeLessThan(target.x)
    expect(fromLeft.facing).toBe(1)

    const fromRight = approachPoint({ x: 780, y: 500 }, target)
    expect(fromRight.x).toBeGreaterThan(target.x)
    expect(fromRight.facing).toBe(-1)
  })

  it('keeps shop benches on a single seat', () => {
    expect(seatsForTarget(shopBench)).toEqual(['main'])
    const seated = sitPoint(shopBench)
    expect(seated.y).toBeLessThan(shopBench.y)
    expect(seated.sortY).toBeGreaterThan(shopBench.y)
  })

  it('gives the scenery bench two fixed seats that do not recenter', () => {
    expect(seatsForTarget(sceneryBench)).toEqual(['left', 'right'])
    const left = sitPoint(sceneryBench, 'left')
    const right = sitPoint(sceneryBench, 'right')
    expect(left.x).toBeLessThan(sceneryBench.x)
    expect(right.x).toBeGreaterThan(sceneryBench.x)
    expect(left.x).not.toBe(sitPoint(sceneryBench, 'main').x)
  })

  it('assigns the nearest open seat and refuses a full bench', () => {
    const fromLeft = chooseSeat({ x: 300, y: 640 }, sceneryBench, [])
    expect(fromLeft).toBe('left')

    const remaining = chooseSeat(
      { x: 500, y: 640 },
      sceneryBench,
      [occupancyKey(sceneryBench.id, 'left')],
    )
    expect(remaining).toBe('right')

    const full = chooseSeat({ x: 400, y: 640 }, sceneryBench, [
      occupancyKey(sceneryBench.id, 'left'),
      occupancyKey(sceneryBench.id, 'right'),
    ])
    expect(full).toBeNull()
  })
})
