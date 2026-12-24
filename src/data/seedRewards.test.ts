import { describe, expect, it } from 'vitest'
import {
  hasReflectionNote,
  reflectionBonusFor,
  seedsForKindnessLog,
  seedsForLogToday,
} from './seedRewards'

describe('daily seed rewards', () => {
  it('keeps the existing diminishing base formula', () => {
    expect(seedsForLogToday(0)).toBe(12)
    expect(seedsForLogToday(2)).toBe(12)
    expect(seedsForLogToday(3)).toBe(8)
    expect(seedsForLogToday(4)).toBe(5)
    expect(seedsForLogToday(5)).toBe(3)
    expect(seedsForLogToday(12)).toBe(3)
  })
})

describe('reflection bonus', () => {
  it('adds 50% of the base reward and rounds halves up', () => {
    expect(reflectionBonusFor(12)).toBe(6)
    expect(reflectionBonusFor(8)).toBe(4)
    expect(reflectionBonusFor(5)).toBe(3)
    expect(reflectionBonusFor(3)).toBe(2)
    expect(seedsForKindnessLog(0, 'Helped a neighbor')).toBe(18)
    expect(seedsForKindnessLog(3, 'Left a kind note')).toBe(12)
    expect(seedsForKindnessLog(4, 'Checked in')).toBe(8)
    expect(seedsForKindnessLog(5, 'Shared a smile')).toBe(5)
  })

  it('awards the bonus only for non-whitespace notes', () => {
    expect(hasReflectionNote(null)).toBe(false)
    expect(hasReflectionNote('')).toBe(false)
    expect(hasReflectionNote('   ')).toBe(false)
    expect(hasReflectionNote('Thanked a friend')).toBe(true)
    expect(seedsForKindnessLog(0, null)).toBe(12)
    expect(seedsForKindnessLog(0, '   ')).toBe(12)
    expect(seedsForKindnessLog(0, '  Held the door  ')).toBe(18)
  })
})
