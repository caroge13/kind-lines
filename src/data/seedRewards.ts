/** Configurable kindness rewards. Adjust these values without touching UI. */
export const SEED_REWARD_CONFIG = {
  /** Full reward for the first N logs in a UTC calendar day. */
  fullRewardCount: 3,
  fullReward: 12,
  /** Rewards for the next logs after the full-reward window. */
  diminishedRewards: [8, 5],
  /** Every later log still earns this many seeds. */
  floorReward: 3,
} as const

export function seedsForLogToday(
  logsAlreadyToday: number,
  config = SEED_REWARD_CONFIG,
): number {
  if (logsAlreadyToday < config.fullRewardCount) {
    return config.fullReward
  }

  const diminishedIndex = logsAlreadyToday - config.fullRewardCount
  return config.diminishedRewards[diminishedIndex] ?? config.floorReward
}

/** Half of the base reward, with halves rounded away from zero. */
export function reflectionBonusFor(baseReward: number) {
  return Math.round(baseReward * 0.5)
}

export function hasReflectionNote(note: string | null | undefined) {
  return Boolean(note?.trim())
}

/**
 * Display mirror of `log_kindness`. The server remains authoritative.
 * A non-empty note adds 50% of the daily base reward.
 */
export function seedsForKindnessLog(
  logsAlreadyToday: number,
  note: string | null | undefined = null,
  config = SEED_REWARD_CONFIG,
) {
  const baseReward = seedsForLogToday(logsAlreadyToday, config)
  return hasReflectionNote(note)
    ? baseReward + reflectionBonusFor(baseReward)
    : baseReward
}

export function isSameLocalDay(isoTimestamp: string, now = new Date()) {
  const date = new Date(isoTimestamp)
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

export function countLogsToday(
  timestamps: string[],
  now = new Date(),
): number {
  return timestamps.filter((timestamp) => isSameLocalDay(timestamp, now)).length
}
