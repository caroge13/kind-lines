import { countLogsToday, seedsForKindnessLog } from './seedRewards'
import type { KindnessContribution, LocalWorldState } from './types'

/** Milestone 2 prototype key. Preserved on disk and no longer read by the app. */
export const LOCAL_WORLD_STORAGE_KEY = 'kind-lines.local-world.v1'

const EMPTY_WORLD: LocalWorldState = {
  version: 1,
  contributions: [],
  seedBalance: 0,
}

let recordLock = false

export function createEmptyWorld(): LocalWorldState {
  return {
    version: 1,
    contributions: [],
    seedBalance: 0,
  }
}

export function loadLocalWorld(): LocalWorldState {
  if (typeof localStorage === 'undefined') return createEmptyWorld()

  try {
    const raw = localStorage.getItem(LOCAL_WORLD_STORAGE_KEY)
    if (!raw) return createEmptyWorld()
    return normalizeWorld(JSON.parse(raw))
  } catch {
    return createEmptyWorld()
  }
}

export function saveLocalWorld(world: LocalWorldState) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(LOCAL_WORLD_STORAGE_KEY, JSON.stringify(world))
}

export type RecordKindnessResult = {
  world: LocalWorldState
  contribution: KindnessContribution
}

/**
 * Records one kindness contribution and its seed reward.
 * Safe to call from UI; later this can wrap a Supabase insert.
 */
export function recordKindness(
  world: LocalWorldState,
  note: string | null,
  now = new Date(),
): RecordKindnessResult | null {
  if (recordLock) return null
  recordLock = true

  try {
    const trimmed = note?.trim() ? note.trim().slice(0, 200) : null
    const logsToday = countLogsToday(
      world.contributions.map((contribution) => contribution.createdAt),
      now,
    )
    const contribution: KindnessContribution = {
      id: createContributionId(),
      note: trimmed,
      createdAt: now.toISOString(),
      seedsAwarded: seedsForKindnessLog(logsToday, trimmed),
    }

    const nextWorld: LocalWorldState = {
      version: 1,
      contributions: [...world.contributions, contribution],
      seedBalance: world.seedBalance + contribution.seedsAwarded,
    }

    saveLocalWorld(nextWorld)
    return { world: nextWorld, contribution }
  } finally {
    recordLock = false
  }
}

function normalizeWorld(value: unknown): LocalWorldState {
  if (!value || typeof value !== 'object') return createEmptyWorld()

  const candidate = value as Partial<LocalWorldState>
  const contributions = Array.isArray(candidate.contributions)
    ? candidate.contributions.filter(isContribution)
    : []
  const earned = contributions.reduce(
    (sum, contribution) => sum + contribution.seedsAwarded,
    0,
  )

  return {
    version: 1,
    contributions,
    seedBalance:
      typeof candidate.seedBalance === 'number' && candidate.seedBalance >= earned
        ? candidate.seedBalance
        : earned,
  }
}

function isContribution(value: unknown): value is KindnessContribution {
  if (!value || typeof value !== 'object') return false
  const contribution = value as Partial<KindnessContribution>
  return (
    typeof contribution.id === 'string' &&
    (contribution.note === null || typeof contribution.note === 'string') &&
    typeof contribution.createdAt === 'string' &&
    typeof contribution.seedsAwarded === 'number'
  )
}

function createContributionId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `kind-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export { EMPTY_WORLD }
