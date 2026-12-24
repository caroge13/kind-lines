export type AvatarPose = 'idle' | 'walk' | 'rest' | 'lean' | 'smell' | 'sit'

export type CharacterKey = 'maple' | 'rio' | 'luna' | 'cedar' | 'ivy' | 'theo'

export type KindnessNote = {
  id: string
  text: string
  when: string
}

export type Friend = {
  id: string
  name: string
  status: string
  pose: AvatarPose
  /** Sprite set to use. Extra friends can reuse a key until more art exists. */
  characterKey: CharacterKey | string
  /** Ground-contact point in meadow world coordinates. */
  x: number
  y: number
  notes: KindnessNote[]
  facing?: 1 | -1
  bob?: number
  walkFrame?: number
  sortY?: number
}

export type PathProgress = {
  /** Permanent wear from cumulative kindness. Never returns to zero. */
  baseline: number
  /** Temporary warmth from recent activity. */
  vibrancy: number
  /** How far along the path is currently revealed, from 0 to 1. */
  reveal: number
}

export type PathWalkReveal = {
  /** Path progress where this walk began, 0 to 1. */
  start: number
  /** Path progress currently under the avatar's feet, 0 to 1. */
  current: number
  /** Wear to paint behind the walker. */
  wear: number
}

export type MeadowCamera = {
  panX: number
  panY: number
  scale: number
  viewportWidth: number
  viewportHeight: number
}

export type DecorationPlacement = {
  id: string
  assetKey: string
  ownerId: string | null
  x: number
  y: number
  scale: number
}

export type WorldPreview = {
  name: string
  seeds: number
  path: PathProgress
  friends: Friend[]
  decorations: DecorationPlacement[]
}

export type KindnessContribution = {
  id: string
  note: string | null
  createdAt: string
  seedsAwarded: number
}

export type LocalWorldState = {
  version: 1
  contributions: KindnessContribution[]
  seedBalance: number
}

export type WalkPhase =
  | 'idle'
  | 'preparing'
  | 'walking'
  | 'completing'
  | 'exiting'
