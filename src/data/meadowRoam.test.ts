import { describe, expect, it } from 'vitest'
import {
  ROAM_WAYPOINTS,
  chooseNearbyWaypoint,
  isPondOrWater,
  isSafeRoamPoint,
  isTreeOrRockMass,
  sceneryObstacles,
} from './meadowRoam'

describe('meadow roaming', () => {
  it('keeps waypoints off water, trees, and the path', () => {
    for (const point of ROAM_WAYPOINTS) {
      expect(isPondOrWater(point)).toBe(false)
      expect(isTreeOrRockMass(point)).toBe(false)
      expect(isSafeRoamPoint(point, sceneryObstacles())).toBe(true)
    }
  })

  it('rejects pond destinations', () => {
    expect(isSafeRoamPoint({ x: 1420, y: 820 })).toBe(false)
  })

  it('chooses a nearby safe waypoint from a lawn start', () => {
    const next = chooseNearbyWaypoint({ x: 668, y: 792 }, [], [], () => 0)
    expect(next).not.toBeNull()
    expect(next).not.toEqual({ x: 668, y: 792 })
    expect(isSafeRoamPoint(next!)).toBe(true)
  })
})
