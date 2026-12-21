import type { AvatarPose, Friend, KindnessNote } from './types'
import type { WorldLog, WorldMember } from './worldTypes'
import { formatRelativeTime } from './relativeTime'

const PRESENCE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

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
    const recentlyActive = isRecentlyActive(member, now)
    const pose: AvatarPose = isCurrentUser || recentlyActive ? 'idle' : 'rest'

    return {
      id: member.userId,
      name: member.nickname,
      status: statusForMember(isCurrentUser, recentlyActive),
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

function isRecentlyActive(member: WorldMember, now: number) {
  const latest = Math.max(
    Date.parse(member.lastSeenAt) || 0,
    member.latestLogAt ? Date.parse(member.latestLogAt) || 0 : 0,
  )
  return latest > 0 && now - latest < PRESENCE_WINDOW_MS
}

function statusForMember(isCurrentUser: boolean, recentlyActive: boolean) {
  if (isCurrentUser) return 'Standing by the path'
  if (recentlyActive) return 'Stopped by the meadow'
  return 'Resting in the meadow'
}
