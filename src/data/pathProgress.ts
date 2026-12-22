import type { KindnessContribution, PathProgress } from './types'

export const DAY_MS = 24 * 60 * 60 * 1000

/** Permanent path tuning. */
export const BASELINE_START = 0.08
export const BASELINE_RANGE = 0.66
export const BASELINE_K = 18

/** Recent-activity tuning. */
export const ACTIVITY_DECAY_DAYS = 9.5
export const VIBRANCY_SATURATION = 3

/**
 * Permanent path wear from cumulative logs.
 * Starts faint, then rises smoothly and never decreases.
 */
export function baselineFromCount(count: number) {
  const safeCount = Math.max(0, count)
  return (
    BASELINE_START + BASELINE_RANGE * (1 - Math.exp(-safeCount / BASELINE_K))
  )
}

export function ageInDays(isoTimestamp: string, now = Date.now()) {
  const then = Date.parse(isoTimestamp)
  if (Number.isNaN(then)) return Number.POSITIVE_INFINITY
  return Math.max(0, (now - then) / DAY_MS)
}

/**
 * Smooth recent-activity score from contribution timestamps.
 * Each log starts at 1 and decays continuously with age.
 */
export function activityScoreFromContributions(
  contributions: KindnessContribution[],
  now = Date.now(),
) {
  return contributions.reduce((score, contribution) => {
    const age = ageInDays(contribution.createdAt, now)
    if (!Number.isFinite(age)) return score
    return score + Math.exp(-age / ACTIVITY_DECAY_DAYS)
  }, 0)
}

export function vibrancyFromActivityScore(activityScore: number) {
  const safeScore = Math.max(0, activityScore)
  return 1 - Math.exp(-safeScore / VIBRANCY_SATURATION)
}

export function vibrancyFromContributions(
  contributions: KindnessContribution[],
  now = Date.now(),
) {
  return vibrancyFromActivityScore(
    activityScoreFromContributions(contributions, now),
  )
}

export function derivePathProgress(
  contributions: KindnessContribution[],
  now = Date.now(),
): PathProgress {
  return {
    baseline: baselineFromCount(contributions.length),
    vibrancy: vibrancyFromContributions(contributions, now),
    reveal: 1,
  }
}

/**
 * Combined intensity used by the walk overlay.
 * Permanent baseline carries the lasting trail; vibrancy adds a bounded lift.
 */
export function pathWear(progress: PathProgress) {
  const baseline = clamp01(progress.baseline)
  const vibrancy = clamp01(progress.vibrancy)
  return clamp(baseline * 0.78 + vibrancy * 0.28, 0.08, 0.92)
}

export function mockContributions(
  count: number,
  lastAgeDays: number,
  now = Date.now(),
): KindnessContribution[] {
  const safeCount = Math.max(0, Math.floor(count))
  const lastAgeMs = Math.max(0, lastAgeDays) * DAY_MS

  return Array.from({ length: safeCount }, (_, index) => {
    const ageMs =
      lastAgeDays <= 0
        ? index * 2 * 60 * 60 * 1000
        : lastAgeMs + index * DAY_MS
    return {
      id: `preview-${safeCount}-${lastAgeDays}-${index}`,
      note: null,
      createdAt: new Date(now - ageMs).toISOString(),
      seedsAwarded: 0,
    }
  })
}

function clamp01(value: number) {
  return clamp(value, 0, 1)
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
