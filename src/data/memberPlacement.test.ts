import { describe, expect, it } from 'vitest'
import {
  membersToFriends,
  PATH_REST_AFTER_MS,
} from './memberPlacement'
import type { WorldLog, WorldMember } from './worldTypes'

const NOW = Date.parse('2027-01-02T12:00:00.000Z')

function member(overrides: Partial<WorldMember> = {}): WorldMember {
  return {
    userId: 'friend-1',
    nickname: 'Maple',
    avatarKey: 'maple',
    joinedAt: '2026-12-01T12:00:00.000Z',
    lastSeenAt: '2027-01-02T11:00:00.000Z',
    latestLogAt: '2027-01-02T00:00:00.000Z',
    ...overrides,
  }
}

function log(overrides: Partial<WorldLog> = {}): WorldLog {
  return {
    id: 'log-1',
    userId: 'friend-1',
    note: 'Left a kind note.',
    createdAt: '2027-01-02T00:00:00.000Z',
    ...overrides,
  }
}

describe('membersToFriends rest pose', () => {
  it('keeps a friend idle when they walked the path within 24 hours', () => {
    const friends = membersToFriends(
      [member({ latestLogAt: new Date(NOW - PATH_REST_AFTER_MS + 1).toISOString() })],
      [],
      'player',
      NOW,
    )

    expect(friends[0]?.pose).toBe('idle')
    expect(friends[0]?.status).toBe('Stopped by the meadow')
  })

  it('rests a friend once 24 hours have passed since their last path walk', () => {
    const friends = membersToFriends(
      [member({ latestLogAt: new Date(NOW - PATH_REST_AFTER_MS).toISOString() })],
      [],
      'player',
      NOW,
    )

    expect(friends[0]?.pose).toBe('rest')
    expect(friends[0]?.status).toBe('Resting in the meadow')
  })

  it('ignores a recent meadow visit when the last path walk is older than a day', () => {
    const friends = membersToFriends(
      [
        member({
          lastSeenAt: new Date(NOW - 60 * 60 * 1000).toISOString(),
          latestLogAt: new Date(NOW - PATH_REST_AFTER_MS - 1).toISOString(),
        }),
      ],
      [],
      'player',
      NOW,
    )

    expect(friends[0]?.pose).toBe('rest')
  })

  it('rests the current user after 24 hours without a path walk', () => {
    const friends = membersToFriends(
      [
        member({
          userId: 'player',
          nickname: 'Rio',
          avatarKey: 'rio',
          latestLogAt: new Date(NOW - PATH_REST_AFTER_MS - 1).toISOString(),
        }),
      ],
      [],
      'player',
      NOW,
    )

    expect(friends[0]?.pose).toBe('rest')
    expect(friends[0]?.status).toBe('Resting in the meadow')
  })

  it('stands the current user after a recent path walk', () => {
    const friends = membersToFriends(
      [
        member({
          userId: 'player',
          latestLogAt: new Date(NOW - 2 * 60 * 60 * 1000).toISOString(),
        }),
      ],
      [],
      'player',
      NOW,
    )

    expect(friends[0]?.pose).toBe('idle')
    expect(friends[0]?.status).toBe('Standing by the path')
  })

  it('uses a newer local log when latestLogAt is stale', () => {
    const friends = membersToFriends(
      [
        member({
          latestLogAt: new Date(NOW - PATH_REST_AFTER_MS - 1).toISOString(),
        }),
      ],
      [log({ createdAt: new Date(NOW - 30 * 60 * 1000).toISOString() })],
      'player',
      NOW,
    )

    expect(friends[0]?.pose).toBe('idle')
  })

  it('keeps a brand-new member idle until a day after joining if they have not walked', () => {
    const friends = membersToFriends(
      [
        member({
          joinedAt: new Date(NOW - 2 * 60 * 60 * 1000).toISOString(),
          latestLogAt: null,
        }),
      ],
      [],
      'player',
      NOW,
    )

    expect(friends[0]?.pose).toBe('idle')
  })

  it('rests a member who joined more than a day ago and never walked', () => {
    const friends = membersToFriends(
      [
        member({
          joinedAt: new Date(NOW - PATH_REST_AFTER_MS).toISOString(),
          latestLogAt: null,
        }),
      ],
      [],
      'player',
      NOW,
    )

    expect(friends[0]?.pose).toBe('rest')
  })
})
