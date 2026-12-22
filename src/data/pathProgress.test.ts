import { describe, expect, it } from 'vitest'
import type { KindnessContribution } from './types'
import {
  activityScoreFromContributions,
  baselineFromCount,
  DAY_MS,
  derivePathProgress,
  mockContributions,
  pathWear,
  vibrancyFromContributions,
} from './pathProgress'

const NOW = Date.parse('2027-01-01T00:00:00.000Z')

function logsAt(agesInDays: number[], now = NOW): KindnessContribution[] {
  return agesInDays.map((age, index) => ({
    id: `log-${index}`,
    note: null,
    createdAt: new Date(now - age * DAY_MS).toISOString(),
    seedsAwarded: 0,
  }))
}

describe('baselineFromCount', () => {
  it('stays faint with no contributions and rises with early logs', () => {
    expect(baselineFromCount(0)).toBeCloseTo(0.08, 5)
    expect(baselineFromCount(1)).toBeGreaterThan(baselineFromCount(0))
    expect(baselineFromCount(5)).toBeGreaterThan(baselineFromCount(1))
    expect(baselineFromCount(15)).toBeGreaterThan(baselineFromCount(5))
    expect(baselineFromCount(50)).toBeGreaterThan(baselineFromCount(15))
    expect(baselineFromCount(100)).toBeGreaterThan(baselineFromCount(50))
  })

  it('never decreases as contributions increase', () => {
    let previous = baselineFromCount(0)
    for (let count = 1; count <= 120; count += 1) {
      const next = baselineFromCount(count)
      expect(next).toBeGreaterThanOrEqual(previous)
      previous = next
    }
  })

  it('keeps a mature path below a road-like ceiling', () => {
    expect(baselineFromCount(100)).toBeLessThan(0.75)
    expect(baselineFromCount(400)).toBeLessThan(0.75)
  })
})

describe('vibrancyFromContributions', () => {
  it('is strongest for contributions made today', () => {
    const today = vibrancyFromContributions(logsAt([0]), NOW)
    const threeDays = vibrancyFromContributions(logsAt([3]), NOW)
    const week = vibrancyFromContributions(logsAt([7]), NOW)
    const twoWeeks = vibrancyFromContributions(logsAt([14]), NOW)
    const month = vibrancyFromContributions(logsAt([30]), NOW)

    expect(today).toBeGreaterThan(threeDays)
    expect(threeDays).toBeGreaterThan(week)
    expect(week).toBeGreaterThan(twoWeeks)
    expect(twoWeeks).toBeGreaterThan(month)
    expect(month).toBeGreaterThan(0)
    expect(month).toBeLessThan(0.05)
  })

  it('fades smoothly instead of resetting at a week boundary', () => {
    const day6 = vibrancyFromContributions(logsAt([6.9]), NOW)
    const day7 = vibrancyFromContributions(logsAt([7]), NOW)
    const day8 = vibrancyFromContributions(logsAt([7.1]), NOW)
    expect(day6).toBeGreaterThan(day7)
    expect(day7).toBeGreaterThan(day8)
    expect(day6 - day8).toBeLessThan(0.02)
  })

  it('lets several same-day logs raise activity without leaving bounds', () => {
    const one = vibrancyFromContributions(logsAt([0]), NOW)
    const three = vibrancyFromContributions(logsAt([0, 0.05, 0.1]), NOW)
    expect(three).toBeGreaterThan(one)
    expect(three).toBeLessThanOrEqual(1)
  })

  it('uses elapsed time across month and year boundaries', () => {
    const newYear = Date.parse('2027-01-01T12:00:00.000Z')
    const contributions = logsAt([2], newYear)
    const later = vibrancyFromContributions(contributions, newYear + 5 * DAY_MS)
    const sooner = vibrancyFromContributions(contributions, newYear)
    expect(later).toBeLessThan(sooner)
  })

  it('treats equivalent UTC timestamps the same regardless of offset', () => {
    const utc = vibrancyFromContributions(
      [
        {
          id: 'utc',
          note: null,
          createdAt: '2026-12-31T18:00:00.000Z',
          seedsAwarded: 0,
        },
      ],
      NOW,
    )
    const offset = vibrancyFromContributions(
      [
        {
          id: 'offset',
          note: null,
          createdAt: '2026-12-31T11:00:00.000-07:00',
          seedsAwarded: 0,
        },
      ],
      NOW,
    )
    expect(offset).toBeCloseTo(utc, 8)
  })
})

describe('derivePathProgress', () => {
  it('keeps permanent progress when recent activity fades', () => {
    const contributions = mockContributions(15, 0, NOW)
    const fresh = derivePathProgress(contributions, NOW)
    const later = derivePathProgress(contributions, NOW + 30 * DAY_MS)

    expect(later.baseline).toBe(fresh.baseline)
    expect(later.vibrancy).toBeLessThan(fresh.vibrancy)
  })

  it('raises or maintains metrics when a new contribution arrives', () => {
    const previous = logsAt([10, 12, 20])
    const next = [
      ...previous,
      {
        id: 'new',
        note: 'Helped a friend',
        createdAt: new Date(NOW).toISOString(),
        seedsAwarded: 0,
      },
    ]

    const before = derivePathProgress(previous, NOW)
    const after = derivePathProgress(next, NOW)
    expect(after.baseline).toBeGreaterThan(before.baseline)
    expect(after.vibrancy).toBeGreaterThan(before.vibrancy)
  })

  it('does not change progression for a duplicate history', () => {
    const contributions = logsAt([0.2, 3, 9])
    expect(derivePathProgress(contributions, NOW)).toEqual(
      derivePathProgress(contributions, NOW),
    )
  })
})

describe('pathWear', () => {
  it('stays inside the intended visual bounds', () => {
    const empty = pathWear(derivePathProgress([], NOW))
    const matureQuiet = pathWear(
      derivePathProgress(mockContributions(100, 30, NOW), NOW),
    )
    const matureFresh = pathWear(
      derivePathProgress(mockContributions(100, 0, NOW), NOW),
    )

    expect(empty).toBeGreaterThanOrEqual(0.08)
    expect(matureQuiet).toBeGreaterThan(empty)
    expect(matureFresh).toBeGreaterThan(matureQuiet)
    expect(matureFresh).toBeLessThanOrEqual(0.92)
  })
})

describe('activityScoreFromContributions', () => {
  it('ignores invalid timestamps', () => {
    expect(
      activityScoreFromContributions(
        [
          {
            id: 'bad',
            note: null,
            createdAt: 'not-a-date',
            seedsAwarded: 0,
          },
        ],
        NOW,
      ),
    ).toBe(0)
  })
})
