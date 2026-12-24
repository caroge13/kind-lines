import type { Friend } from '../data/types'
import { getCharacterSprite } from './assets'

type FriendAvatarProps = {
  friend: Friend
  worldScale: number
  active?: boolean
  facing?: 1 | -1
  bob?: number
  walkFrame?: number
  interactive?: boolean
  onSelect: () => void
}

export function FriendAvatar({
  friend,
  worldScale,
  active = false,
  facing = 1,
  bob = 0,
  walkFrame = 0,
  interactive = true,
  onSelect,
}: FriendAvatarProps) {
  const resolvedFacing = friend.facing ?? facing
  const resolvedBob = friend.bob ?? bob
  const resolvedWalkFrame = friend.walkFrame ?? walkFrame
  const sprite = getCharacterSprite(
    friend.characterKey,
    friend.pose,
    friend.id,
    resolvedWalkFrame,
  )
  const targetHeight =
    friend.pose === 'rest' || friend.pose === 'sit' ? 118 : 132
  const scale = targetHeight / sprite.height
  const width = sprite.width * scale * worldScale
  const height = sprite.height * scale * worldScale
  const anchorX = resolvedFacing === 1 ? sprite.anchorX : 1 - sprite.anchorX

  return (
    <button
      type="button"
      onClick={interactive ? onSelect : undefined}
      disabled={!interactive}
      className={`kl-avatar group absolute border-0 bg-transparent p-0 disabled:cursor-default ${
        interactive ? 'cursor-pointer' : ''
      }`}
      style={{
        width,
        height,
        left: friend.x * worldScale - width * anchorX,
        top: friend.y * worldScale - height * sprite.anchorY,
        zIndex: Math.round(friend.sortY ?? friend.y),
      }}
      aria-label={`Open ${friend.name}'s recent kindnesses`}
    >
      <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded-full bg-panel/95 px-2.5 py-0.5 text-xs font-bold text-ink shadow-sm group-hover:block group-focus-visible:block">
        {friend.name}
      </span>
      <img
        src={sprite.src}
        alt=""
        draggable={false}
        className={`h-full w-full max-w-none select-none drop-shadow-[0_8px_10px_rgba(61,52,44,0.22)] ${
          interactive
            ? 'transition duration-200 group-hover:-translate-y-1 group-focus-visible:-translate-y-1'
            : ''
        } ${active ? 'scale-105 drop-shadow-[0_0_10px_rgba(111,139,92,0.5)]' : ''}`}
        style={{
          transform: `translateY(${-resolvedBob}px) scaleX(${resolvedFacing})`,
        }}
      />
    </button>
  )
}
