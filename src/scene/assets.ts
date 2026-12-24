import mapleIdle from '../assets/library/characters/maple-idle.png'
import mapleRest from '../assets/library/characters/maple-rest.png'
import mapleWalk from '../assets/library/characters/maple-walk.png'
import mapleWalk2 from '../assets/library/characters/maple-walk-2.png'
import rioIdle from '../assets/library/characters/rio-idle.png'
import rioRest from '../assets/library/characters/rio-rest.png'
import rioWalk from '../assets/library/characters/rio-walk.png'
import rioWalk2 from '../assets/library/characters/rio-walk-2.png'
import lunaIdle from '../assets/library/characters/luna-idle.png'
import lunaRest from '../assets/library/characters/luna-rest.png'
import lunaWalk from '../assets/library/characters/luna-walk.png'
import lunaWalk2 from '../assets/library/characters/luna-walk-2.png'
import bench from '../assets/library/decorations/bench.png'
import fence from '../assets/library/decorations/fence.png'
import lantern from '../assets/library/decorations/lantern.png'
import mushroom from '../assets/library/decorations/mushroom.png'
import pottedPlant from '../assets/library/decorations/potted-plant.png'
import wateringCan from '../assets/library/decorations/watering-can.png'
import birdbath from '../assets/library/decorations/birdbath.png'
import floweringShrub from '../assets/library/decorations/flowering-shrub.png'
import gardenSignpost from '../assets/library/decorations/garden-signpost.png'
import hydrangea from '../assets/library/decorations/hydrangea.png'
import lavender from '../assets/library/decorations/lavender.png'
import mossyRock from '../assets/library/decorations/mossy-rock.png'
import sunflower from '../assets/library/decorations/sunflower.png'
import flowersPink from '../assets/library/vegetation/flowers-pink.png'
import flowersWhite from '../assets/library/vegetation/flowers-white.png'
import shrub from '../assets/library/vegetation/shrub.png'
import meadow from '../assets/meadow.png'
import dirtTexture from '../assets/library/path/dirt.png'
import flattenedGrassTexture from '../assets/library/path/flattened-grass.png'
import wornGrassTexture from '../assets/library/path/worn-grass.png'
import type { AvatarPose } from '../data/types'

export type SpriteAsset = {
  key: string
  src: string
  width: number
  height: number
  /** Ground-contact point as a fraction of the sprite size. */
  anchorX: number
  anchorY: number
}

export const MEADOW_BACKGROUND = meadow
export const PATH_TEXTURES = {
  dirt: dirtTexture,
  flattened: flattenedGrassTexture,
  wornGrass: wornGrassTexture,
}

export const SPRITES = {
  'characters/maple-idle': sprite('characters/maple-idle', mapleIdle, 196, 303, 0.6173, 0.9868),
  'characters/maple-walk': sprite('characters/maple-walk', mapleWalk, 211, 302, 0.7488, 0.9868),
  'characters/maple-walk-2': sprite('characters/maple-walk-2', mapleWalk2, 98, 146, 0.4676, 0.9658),
  'characters/maple-rest': sprite('characters/maple-rest', mapleRest, 302, 265, 0.4934, 0.9811),
  'characters/rio-idle': sprite('characters/rio-idle', rioIdle, 186, 328, 0.5591, 0.9878),
  'characters/rio-walk': sprite('characters/rio-walk', rioWalk, 201, 318, 0.7015, 0.9874),
  'characters/rio-walk-2': sprite('characters/rio-walk-2', rioWalk2, 102, 164, 0.5146, 0.9756),
  'characters/rio-rest': sprite('characters/rio-rest', rioRest, 334, 302, 0.488, 0.9868),
  'characters/luna-idle': sprite('characters/luna-idle', lunaIdle, 191, 340, 0.5602, 0.9882),
  'characters/luna-walk': sprite('characters/luna-walk', lunaWalk, 214, 342, 0.715, 0.9883),
  'characters/luna-walk-2': sprite('characters/luna-walk-2', lunaWalk2, 109, 156, 0.4339, 0.9744),
  'characters/luna-rest': sprite('characters/luna-rest', lunaRest, 338, 296, 0.503, 0.9831),
  'decorations/bench': sprite('decorations/bench', bench, 579, 411, 0.5, 0.9878),
  'decorations/fence': sprite('decorations/fence', fence, 531, 335, 0.5, 0.9881),
  'decorations/lantern': sprite('decorations/lantern', lantern, 292, 470, 0.5959, 0.9915),
  'decorations/mushroom': sprite('decorations/mushroom', mushroom, 225, 228, 0.4711, 0.9781),
  'decorations/potted-plant': sprite('decorations/potted-plant', pottedPlant, 289, 356, 0.4948, 0.986),
  'decorations/watering-can': sprite('decorations/watering-can', wateringCan, 342, 289, 0.5351, 0.9827),
  'decorations/lavender': sprite('decorations/lavender', lavender, 124, 137, 0.5, 0.9708),
  'decorations/sunflower': sprite('decorations/sunflower', sunflower, 141, 150, 0.5, 0.9667),
  'decorations/mossy-rock': sprite('decorations/mossy-rock', mossyRock, 161, 112, 0.5, 0.9554),
  'decorations/hydrangea': sprite('decorations/hydrangea', hydrangea, 147, 125, 0.5, 0.968),
  'decorations/garden-signpost': sprite('decorations/garden-signpost', gardenSignpost, 94, 140, 0.5, 0.9714),
  'decorations/flowering-shrub': sprite('decorations/flowering-shrub', floweringShrub, 166, 144, 0.5, 0.9722),
  'decorations/birdbath': sprite('decorations/birdbath', birdbath, 116, 129, 0.5, 0.969),
  'vegetation/flowers-pink': sprite('vegetation/flowers-pink', flowersPink, 413, 284, 0.4722, 0.9859),
  'vegetation/flowers-white': sprite('vegetation/flowers-white', flowersWhite, 374, 277, 0.5134, 0.9856),
  'vegetation/shrub': sprite('vegetation/shrub', shrub, 471, 287, 0.4947, 0.9861),
} as const satisfies Record<string, SpriteAsset>

export type SpriteKey = keyof typeof SPRITES

export const CHARACTER_KEYS = ['maple', 'rio', 'luna'] as const

const CHARACTER_SPRITES: Record<string, Record<AvatarPose, SpriteKey>> = {
  maple: {
    idle: 'characters/maple-idle',
    walk: 'characters/maple-walk',
    rest: 'characters/maple-rest',
  },
  rio: {
    idle: 'characters/rio-idle',
    walk: 'characters/rio-walk',
    rest: 'characters/rio-rest',
  },
  luna: {
    idle: 'characters/luna-idle',
    walk: 'characters/luna-walk',
    rest: 'characters/luna-rest',
  },
}

const CHARACTER_WALK_FRAMES: Record<string, readonly [SpriteKey, SpriteKey]> = {
  maple: ['characters/maple-walk', 'characters/maple-walk-2'],
  rio: ['characters/rio-walk', 'characters/rio-walk-2'],
  luna: ['characters/luna-walk', 'characters/luna-walk-2'],
}

export function getSprite(key: string): SpriteAsset {
  const spriteAsset = SPRITES[key as SpriteKey]
  if (!spriteAsset) {
    throw new Error(`Unknown sprite: ${key}`)
  }
  return spriteAsset
}

/** Extra friends reuse a known sprite set until more character art exists. */
export function resolveCharacterKey(characterKey: string, friendId: string) {
  if (characterKey in CHARACTER_SPRITES) return characterKey
  const fallbackIndex =
    Math.abs(hashString(friendId)) % CHARACTER_KEYS.length
  return CHARACTER_KEYS[fallbackIndex]
}

export function getCharacterSprite(
  characterKey: string,
  pose: AvatarPose,
  friendId: string,
  walkFrame = 0,
) {
  const resolved = resolveCharacterKey(characterKey, friendId)
  if (pose === 'walk') {
    const frames = CHARACTER_WALK_FRAMES[resolved]
    return getSprite(frames[walkFrame % frames.length] ?? frames[0])
  }
  return getSprite(CHARACTER_SPRITES[resolved][pose])
}

function sprite(
  key: string,
  src: string,
  width: number,
  height: number,
  anchorX: number,
  anchorY: number,
): SpriteAsset {
  return { key, src, width, height, anchorX, anchorY }
}

function hashString(value: string) {
  return [...value].reduce((hash, char) => hash * 31 + char.charCodeAt(0), 7)
}
