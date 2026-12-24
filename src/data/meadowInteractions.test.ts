import { describe, expect, it } from 'vitest'
import {
  approachPoint,
  collectInteractionTargets,
  interactionKindForAsset,
  sitPoint,
} from './meadowInteractions'

describe('meadow interactions', () => {
  it('treats flowers, plants, and benches as compatible objects', () => {
    expect(interactionKindForAsset('decorations/potted-plant')).toBe('smell')
    expect(interactionKindForAsset('decorations/lavender')).toBe('smell')
    expect(interactionKindForAsset('vegetation/flowers-pink')).toBe('smell')
    expect(interactionKindForAsset('decorations/bench')).toBe('sit')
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

  it('seats a friend slightly in front of the bench', () => {
    const seated = sitPoint({
      id: 'scenery-bench',
      kind: 'sit',
      name: 'Wooden bench',
      assetKey: 'decorations/bench',
      x: 1264,
      y: 492,
      scale: 0.28,
    })

    expect(seated.y).toBeLessThan(492)
    expect(seated.sortY).toBeGreaterThan(492)
  })
})
