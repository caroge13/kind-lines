import type { KindnessContribution, PathProgress } from './types'

const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

/**
 * Permanent path wear from cumulative logs.
 * Starts faint, then rises smoothly and never decreases.
 */
export function baselineFromCount(count: number) {
  const start = 0.08
  const max = 0.8
  const rate = 0.2
  return start + (max - start) * (1 - Math.exp(-count * rate))
}

/**
 * Recent activity warmth. Prepared for later time-based fading:
 * logs older than the presence window stop contributing.
 * Milestone 5 can replace this with a gentler clock fade.
 */
export function vibrancyFromContributions(
  contributions: KindnessContribution[],
  now = Date.now(),
) {
  const recentCount = contributions.filter((contribution) => {
    const age = now - new Date(contribution.createdAt).getTime()
    return age >= 0 && age < RECENT_WINDOW_MS
  }).length

  const max = 0.42
  const rate = 0.38
  return max * (1 - Math.exp(-recentCount * rate))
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

export function pathWear(progress: PathProgress) {
  return Math.min(
    1,
    Math.max(0.08, progress.baseline * 0.72 + progress.vibrancy * 0.38),
  )
}
