import mapleIdle from '../assets/library/characters/maple-idle.png'
import mapleLean from '../assets/library/characters/maple-lean.png'
import mapleRest from '../assets/library/characters/maple-rest.png'
import mapleSit from '../assets/library/characters/maple-sit.png'
import mapleSmell from '../assets/library/characters/maple-smell.png'
import mapleWalk from '../assets/library/characters/maple-walk.png'
import mapleWalk2 from '../assets/library/characters/maple-walk-2.png'
import rioIdle from '../assets/library/characters/rio-idle.png'
import rioLean from '../assets/library/characters/rio-lean.png'
import rioRest from '../assets/library/characters/rio-rest.png'
import rioSit from '../assets/library/characters/rio-sit.png'
import rioSmell from '../assets/library/characters/rio-smell.png'
import rioWalk from '../assets/library/characters/rio-walk.png'
import rioWalk2 from '../assets/library/characters/rio-walk-2.png'
import lunaIdle from '../assets/library/characters/luna-idle.png'
import lunaLean from '../assets/library/characters/luna-lean.png'
import lunaRest from '../assets/library/characters/luna-rest.png'
import lunaSit from '../assets/library/characters/luna-sit.png'
import lunaSmell from '../assets/library/characters/luna-smell.png'
import lunaWalk from '../assets/library/characters/luna-walk.png'
import lunaWalk2 from '../assets/library/characters/luna-walk-2.png'
import cedarIdle from '../assets/library/characters/cedar-idle.png'
import cedarLean from '../assets/library/characters/cedar-lean.png'
import cedarRest from '../assets/library/characters/cedar-rest.png'
import cedarSit from '../assets/library/characters/cedar-sit.png'
import cedarSmell from '../assets/library/characters/cedar-smell.png'
import cedarWalk from '../assets/library/characters/cedar-walk.png'
import cedarWalk2 from '../assets/library/characters/cedar-walk-2.png'
import ivyIdle from '../assets/library/characters/ivy-idle.png'
import ivyLean from '../assets/library/characters/ivy-lean.png'
import ivyRest from '../assets/library/characters/ivy-rest.png'
import ivySit from '../assets/library/characters/ivy-sit.png'
import ivySmell from '../assets/library/characters/ivy-smell.png'
import ivyWalk from '../assets/library/characters/ivy-walk.png'
import ivyWalk2 from '../assets/library/characters/ivy-walk-2.png'
import theoIdle from '../assets/library/characters/theo-idle.png'
import theoLean from '../assets/library/characters/theo-lean.png'
import theoRest from '../assets/library/characters/theo-rest.png'
import theoSit from '../assets/library/characters/theo-sit.png'
import theoSmell from '../assets/library/characters/theo-smell.png'
import theoWalk from '../assets/library/characters/theo-walk.png'
import theoWalk2 from '../assets/library/characters/theo-walk-2.png'
import butterflyFold from '../assets/library/ambient/butterfly-fold.png'
import butterflyOpen from '../assets/library/ambient/butterfly-open.png'
import petal01 from '../assets/library/ambient/petal-01.png'
import petal02 from '../assets/library/ambient/petal-02.png'
import petal03 from '../assets/library/ambient/petal-03.png'
import bench from '../assets/library/decorations/bench.png'
import ginghamBench from '../assets/library/decorations/gingham-bench.png'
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

export const AMBIENT_SPRITES = {
  butterflyOpen,
  butterflyFold,
  petals: [petal01, petal02, petal03],
} as const

export const SPRITES = {
  'characters/maple-idle': sprite('characters/maple-idle', mapleIdle, 196, 303, 0.6173, 0.9868),
  'characters/maple-walk': sprite('characters/maple-walk', mapleWalk, 211, 302, 0.7488, 0.9868),
  'characters/maple-walk-2': sprite('characters/maple-walk-2', mapleWalk2, 98, 146, 0.5324, 0.9658),
  'characters/maple-rest': sprite('characters/maple-rest', mapleRest, 302, 265, 0.4934, 0.9811),
  'characters/maple-lean': sprite('characters/maple-lean', mapleLean, 204, 313, 0.3382, 0.9872),
  'characters/maple-smell': sprite('characters/maple-smell', mapleSmell, 218, 289, 0.3349, 0.9862),
  'characters/maple-sit': sprite('characters/maple-sit', mapleSit, 210, 327, 0.7762, 0.9878),
  'characters/rio-idle': sprite('characters/rio-idle', rioIdle, 186, 328, 0.5591, 0.9878),
  'characters/rio-walk': sprite('characters/rio-walk', rioWalk, 201, 318, 0.7015, 0.9874),
  'characters/rio-walk-2': sprite('characters/rio-walk-2', rioWalk2, 102, 164, 0.4854, 0.9756),
  'characters/rio-rest': sprite('characters/rio-rest', rioRest, 334, 302, 0.488, 0.9868),
  'characters/rio-lean': sprite('characters/rio-lean', rioLean, 198, 319, 0.3384, 0.9875),
  'characters/rio-smell': sprite('characters/rio-smell', rioSmell, 225, 309, 0.2978, 0.9871),
  'characters/rio-sit': sprite('characters/rio-sit', rioSit, 179, 328, 0.7486, 0.9848),
  'characters/luna-idle': sprite('characters/luna-idle', lunaIdle, 191, 340, 0.5602, 0.9882),
  'characters/luna-walk': sprite('characters/luna-walk', lunaWalk, 214, 342, 0.715, 0.9883),
  'characters/luna-walk-2': sprite('characters/luna-walk-2', lunaWalk2, 109, 156, 0.5661, 0.9744),
  'characters/luna-rest': sprite('characters/luna-rest', lunaRest, 338, 296, 0.503, 0.9831),
  'characters/luna-lean': sprite('characters/luna-lean', lunaLean, 209, 309, 0.3828, 0.9871),
  'characters/luna-smell': sprite('characters/luna-smell', lunaSmell, 222, 290, 0.3288, 0.9862),
  'characters/luna-sit': sprite('characters/luna-sit', lunaSit, 192, 318, 0.7396, 0.9874),
  'characters/cedar-idle': sprite('characters/cedar-idle', cedarIdle, 253, 469, 0.5771, 0.9915),
  'characters/cedar-walk': sprite('characters/cedar-walk', cedarWalk, 284, 463, 0.6373, 0.9914),
  'characters/cedar-walk-2': sprite('characters/cedar-walk-2', cedarWalk2, 284, 467, 0.669, 0.9914),
  'characters/cedar-rest': sprite('characters/cedar-rest', cedarRest, 257, 491, 0.5953, 0.9919),
  'characters/cedar-lean': sprite('characters/cedar-lean', cedarLean, 315, 460, 0.4317, 0.9913),
  'characters/cedar-smell': sprite('characters/cedar-smell', cedarSmell, 251, 493, 0.5896, 0.9919),
  'characters/cedar-sit': sprite('characters/cedar-sit', cedarSit, 377, 657, 0.7347, 0.9939),
  'characters/ivy-idle': sprite('characters/ivy-idle', ivyIdle, 271, 453, 0.5978, 0.9912),
  'characters/ivy-walk': sprite('characters/ivy-walk', ivyWalk, 289, 452, 0.7474, 0.9912),
  'characters/ivy-walk-2': sprite('characters/ivy-walk-2', ivyWalk2, 284, 452, 0.5739, 0.9912),
  'characters/ivy-rest': sprite('characters/ivy-rest', ivyRest, 262, 454, 0.5916, 0.9912),
  'characters/ivy-lean': sprite('characters/ivy-lean', ivyLean, 334, 485, 0.4162, 0.9918),
  'characters/ivy-smell': sprite('characters/ivy-smell', ivySmell, 285, 499, 0.5614, 0.992),
  'characters/ivy-sit': sprite('characters/ivy-sit', ivySit, 429, 656, 0.7855, 0.9939),
  'characters/theo-idle': sprite('characters/theo-idle', theoIdle, 251, 464, 0.5777, 0.9914),
  'characters/theo-walk': sprite('characters/theo-walk', theoWalk, 267, 455, 0.5955, 0.9912),
  'characters/theo-walk-2': sprite('characters/theo-walk-2', theoWalk2, 260, 455, 0.6154, 0.9912),
  'characters/theo-rest': sprite('characters/theo-rest', theoRest, 254, 465, 0.563, 0.9914),
  'characters/theo-lean': sprite('characters/theo-lean', theoLean, 348, 454, 0.3477, 0.9912),
  'characters/theo-smell': sprite('characters/theo-smell', theoSmell, 311, 412, 0.4277, 0.9903),
  'characters/theo-sit': sprite('characters/theo-sit', theoSit, 398, 656, 0.7487, 0.9939),
  'decorations/bench': sprite('decorations/bench', bench, 579, 411, 0.5, 0.9878),
  'decorations/gingham-bench': sprite('decorations/gingham-bench', ginghamBench, 1160, 655, 0.5, 0.9939),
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

export const CHARACTER_KEYS = [
  'maple',
  'rio',
  'luna',
  'cedar',
  'ivy',
  'theo',
] as const

const CHARACTER_SPRITES: Record<string, Record<AvatarPose, SpriteKey>> = {
  maple: {
    idle: 'characters/maple-idle',
    walk: 'characters/maple-walk',
    rest: 'characters/maple-rest',
    lean: 'characters/maple-lean',
    smell: 'characters/maple-smell',
    sit: 'characters/maple-sit',
  },
  rio: {
    idle: 'characters/rio-idle',
    walk: 'characters/rio-walk',
    rest: 'characters/rio-rest',
    lean: 'characters/rio-lean',
    smell: 'characters/rio-smell',
    sit: 'characters/rio-sit',
  },
  luna: {
    idle: 'characters/luna-idle',
    walk: 'characters/luna-walk',
    rest: 'characters/luna-rest',
    lean: 'characters/luna-lean',
    smell: 'characters/luna-smell',
    sit: 'characters/luna-sit',
  },
  cedar: {
    idle: 'characters/cedar-idle',
    walk: 'characters/cedar-walk',
    rest: 'characters/cedar-rest',
    lean: 'characters/cedar-lean',
    smell: 'characters/cedar-smell',
    sit: 'characters/cedar-sit',
  },
  ivy: {
    idle: 'characters/ivy-idle',
    walk: 'characters/ivy-walk',
    rest: 'characters/ivy-rest',
    lean: 'characters/ivy-lean',
    smell: 'characters/ivy-smell',
    sit: 'characters/ivy-sit',
  },
  theo: {
    idle: 'characters/theo-idle',
    walk: 'characters/theo-walk',
    rest: 'characters/theo-rest',
    lean: 'characters/theo-lean',
    smell: 'characters/theo-smell',
    sit: 'characters/theo-sit',
  },
}

const CHARACTER_WALK_FRAMES: Record<string, readonly [SpriteKey, SpriteKey]> = {
  maple: ['characters/maple-walk', 'characters/maple-walk-2'],
  rio: ['characters/rio-walk', 'characters/rio-walk-2'],
  luna: ['characters/luna-walk', 'characters/luna-walk-2'],
  cedar: ['characters/cedar-walk', 'characters/cedar-walk-2'],
  ivy: ['characters/ivy-walk', 'characters/ivy-walk-2'],
  theo: ['characters/theo-walk', 'characters/theo-walk-2'],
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
