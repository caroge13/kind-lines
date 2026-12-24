import type { AvatarPose, Friend, KindnessNote } from './types'
import type { WorldLog, WorldMember } from './worldTypes'
import { formatRelativeTime } from './relativeTime'

/** Avatars rest after this long without walking the path. */
export const PATH_REST_AFTER_MS = 24 * 60 * 60 * 1000

/** Deterministic lawn spots. Extra members cycle with a small offset. */
export const MEMBER_SLOTS = [
  { x: 852, y: 748 },
  { x: 692, y: 678 },
  { x: 978, y: 612 },
  { x: 760, y: 820 },
  { x: 1048, y: 736 },
  { x: 588, y: 742 },
  { x: 1112, y: 648 },
  { x: 908, y: 668 },
] as const

export function slotForIndex(index: number) {
  const slot = MEMBER_SLOTS[index % MEMBER_SLOTS.length]
  const cycle = Math.floor(index / MEMBER_SLOTS.length)
  return {
    x: slot.x + cycle * 18,
    y: slot.y + cycle * 10,
  }
}

export function membersToFriends(
  members: WorldMember[],
  logs: WorldLog[],
  currentUserId: string,
  now = Date.now(),
): Friend[] {
  const ordered = [...members].sort((a, b) => {
    const joined = a.joinedAt.localeCompare(b.joinedAt)
    return joined !== 0 ? joined : a.userId.localeCompare(b.userId)
  })

  return ordered.map((member, index) => {
    const slot = slotForIndex(index)
    const isCurrentUser = member.userId === currentUserId
    const recentlyWalked = hasWalkedRecently(member, logs, now)
    const pose: AvatarPose = recentlyWalked ? 'idle' : 'rest'

    return {
      id: member.userId,
      name: member.nickname,
      status: statusForMember(isCurrentUser, recentlyWalked),
      pose,
      characterKey: member.avatarKey,
      x: slot.x,
      y: slot.y,
      notes: notesForMember(member.userId, logs, now),
    }
  })
}

export function notesForMember(
  userId: string,
  logs: WorldLog[],
  now = Date.now(),
): KindnessNote[] {
  return logs
    .filter((log) => log.userId === userId && log.note)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8)
    .map((log) => ({
      id: log.id,
      text: log.note ?? '',
      when: formatRelativeTime(log.createdAt, now),
    }))
}

export function lastPathWalkAt(member: WorldMember, logs: WorldLog[] = []) {
  let latest = member.latestLogAt ? Date.parse(member.latestLogAt) : Number.NaN
  for (const log of logs) {
    if (log.userId !== member.userId) continue
    const walkedAt = Date.parse(log.createdAt)
    if (Number.isNaN(walkedAt)) continue
    if (Number.isNaN(latest) || walkedAt > latest) latest = walkedAt
  }
  if (!Number.isNaN(latest)) return latest

  const joined = Date.parse(member.joinedAt)
  return Number.isNaN(joined) ? 0 : joined
}

function hasWalkedRecently(
  member: WorldMember,
  logs: WorldLog[],
  now: number,
) {
  const lastWalk = lastPathWalkAt(member, logs)
  return lastWalk > 0 && now - lastWalk < PATH_REST_AFTER_MS
}

function statusForMember(isCurrentUser: boolean, recentlyWalked: boolean) {
  if (!recentlyWalked) return 'Resting in the meadow'
  if (isCurrentUser) return 'Standing by the path'
  return 'Stopped by the meadow'
}
