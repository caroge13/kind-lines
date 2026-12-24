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

export type DecorationSizeClass = 'small' | 'medium' | 'large'

export type CatalogDecoration = {
  id: string
  name: string
  price: number
  assetKey: string
  scale: number
  sizeClass: DecorationSizeClass
}

export type MeadowSlot = {
  id: string
  x: number
  y: number
  sizeClass: DecorationSizeClass
}

export type PlacedDecoration = {
  id: string
  itemId: string
  name: string
  assetKey: string
  scale: number
  sizeClass: DecorationSizeClass
  ownerId: string
  ownerNickname: string
  slotId: string
  x: number
  y: number
}

export type OwnedDecoration = {
  id: string
  itemId: string
  name: string
  assetKey: string
  scale: number
  sizeClass: DecorationSizeClass
  slotId: string | null
  x: number | null
  y: number | null
  purchasedAt: string
}

export type MeadowState = {
  worldId: string
  worldName: string
  seedBalance: number
  members: WorldMember[]
  logs: WorldLog[]
  catalog: CatalogDecoration[]
  slots: MeadowSlot[]
  placedDecorations: PlacedDecoration[]
  inventory: OwnedDecoration[]
}

export type PurchaseDecorationResult = {
  owned: OwnedDecoration
  seedBalance: number
  duplicate: boolean
}

export type PlaceDecorationResult = {
  owned: OwnedDecoration
  placed: PlacedDecoration
}

export type DeleteDecorationsResult = {
  deletedIds: string[]
  seedBalance: number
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
