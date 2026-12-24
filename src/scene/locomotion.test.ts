import { describe, expect, it } from 'vitest'
import {
  facingFromTravel,
  needsTurn,
  nextFacing,
  travelDurationMs,
  walkFrameAtDistance,
  walkFrameAtElapsed,
} from './locomotion'

describe('facing hysteresis', () => {
  it('keeps the previous facing for tiny horizontal noise', () => {
    expect(nextFacing(1, 4)).toBe(1)
    expect(nextFacing(-1, -3)).toBe(-1)
    expect(nextFacing(1, 0)).toBe(1)
  })

  it('updates facing only after a meaningful direction change', () => {
    expect(nextFacing(1, -18)).toBe(-1)
    expect(nextFacing(-1, 16)).toBe(1)
  })

  it('derives facing from the travel vector rather than the walk frame', () => {
    expect(facingFromTravel(1, 400, 520)).toBe(1)
    expect(facingFromTravel(1, 520, 400)).toBe(-1)
    expect(facingFromTravel(-1, 500, 506)).toBe(-1)
  })
})

describe('walk frames', () => {
  it('alternates footsteps from elapsed time', () => {
    expect(walkFrameAtElapsed(0)).toBe(0)
    expect(walkFrameAtElapsed(280)).toBe(1)
    expect(walkFrameAtElapsed(560)).toBe(0)
  })

  it('alternates footsteps from distance travelled', () => {
    expect(walkFrameAtDistance(0)).toBe(0)
    expect(walkFrameAtDistance(22)).toBe(1)
    expect(walkFrameAtDistance(44)).toBe(0)
  })
})

describe('turning', () => {
  it('asks for a turn only when the walk facing changes', () => {
    expect(needsTurn(1, 1)).toBe(false)
    expect(needsTurn(1, -1)).toBe(true)
  })
})

describe('travel duration', () => {
  it('keeps short strolls inside the configured range', () => {
    const duration = travelDurationMs(
      { x: 600, y: 700 },
      { x: 700, y: 740 },
      78,
      1200,
      2800,
    )
    expect(duration).toBeGreaterThanOrEqual(1200)
    expect(duration).toBeLessThanOrEqual(2800)
  })
})
