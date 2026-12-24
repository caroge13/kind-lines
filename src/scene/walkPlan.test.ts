import { describe, expect, it } from 'vitest'
import {
  PATH_NORTH,
  PATH_SOUTH,
  chooseExitRest,
  chooseWalkDirection,
  distanceToPath,
} from './walkPlan'

describe('chooseWalkDirection', () => {
  it('starts at the nearer path endpoint', () => {
    expect(chooseWalkDirection({ x: 852, y: 748 })).toEqual({ start: 0, end: 1 })
    expect(chooseWalkDirection({ x: 900, y: 360 })).toEqual({ start: 1, end: 0 })
  })

  it('uses the provided endpoint coordinates', () => {
    expect(
      chooseWalkDirection(
        { x: 10, y: 10 },
        { x: 0, y: 0 },
        { x: 100, y: 100 },
      ),
    ).toEqual({ start: 0, end: 1 })
  })
})

describe('chooseExitRest', () => {
  it('settles away from the path after either direction', () => {
    const southExit = chooseExitRest(0)
    const northExit = chooseExitRest(1)

    expect(distanceToPath(southExit)).toBeGreaterThan(40)
    expect(distanceToPath(northExit)).toBeGreaterThan(40)
    expect(southExit.y).toBeGreaterThan(PATH_SOUTH.y - 140)
    expect(northExit.y).toBeLessThan(PATH_NORTH.y + 140)
  })

  it('skips a blocked rest spot', () => {
    const preferred = chooseExitRest(1)
    const next = chooseExitRest(1, [{ ...preferred, radius: 80 }])
    expect(next).not.toEqual(preferred)
    expect(distanceToPath(next)).toBeGreaterThan(40)
  })
})
