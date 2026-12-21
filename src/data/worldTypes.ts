export type Profile = {
  id: string
  nickname: string
  avatarKey: string
  createdAt: string
}

export type BootstrapState = {
  profile: Profile | null
  worldId: string | null
  worldName: string | null
}

export type WorldMember = {
  userId: string
  nickname: string
  avatarKey: string
  joinedAt: string
  lastSeenAt: string
  latestLogAt: string | null
}

export type WorldLog = {
  id: string
  userId: string
  note: string | null
  createdAt: string
}

export type MeadowState = {
  worldId: string
  worldName: string
  seedBalance: number
  members: WorldMember[]
  logs: WorldLog[]
}

export type InvitePreview = {
  valid: boolean
  reason?: 'invalid' | 'revoked'
  worldName?: string
  alreadyMember?: boolean
  inAnotherWorld?: boolean
}

export type LogKindnessResult = {
  logId: string
  userId: string
  note: string | null
  createdAt: string
  seedsAwarded: number
  seedBalance: number
  duplicate: boolean
}
