import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type {
  DecorationPlacement,
  Friend,
  PathProgress,
  PathWalkReveal,
} from '../data/types'
import { getSprite } from './assets'
import { DesirePath } from './DesirePath'
import { FriendAvatar } from './FriendAvatar'
import { MeadowBackdrop } from './MeadowBackdrop'
import { SceneObject } from './SceneObject'
import {
  clamp,
  getInitialPan,
  getWorldMetrics,
  type WorldMetrics,
} from './sceneLayout'

type MeadowSceneProps = {
  friends: Friend[]
  decorations: DecorationPlacement[]
  path: PathProgress
  walk?: PathWalkReveal | null
  selectedFriendId: string | null
  playerFacing?: 1 | -1
  playerBob?: number
  playerInteractive?: boolean
  playerId: string
  onSelectFriend: (friendId: string) => void
}

export function MeadowScene({
  friends,
  decorations,
  path,
  walk = null,
  selectedFriendId,
  playerFacing = 1,
  playerBob = 0,
  playerInteractive = true,
  playerId,
  onSelectFriend,
}: MeadowSceneProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const hasInitializedPan = useRef(false)
  const userHasPanned = useRef(false)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    panX: number
    panY: number
    moved: boolean
  } | null>(null)

  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const [metrics, setMetrics] = useState<WorldMetrics | null>(null)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const node = viewportRef.current
    if (!node) return

    const update = () => {
      const width = node.clientWidth
      const height = node.clientHeight
      const nextMetrics = getWorldMetrics(width, height)
      setViewport({ width, height })
      setMetrics(nextMetrics)
      if (width === 0 || height === 0) return

      setPan((current) => {
        const shouldRecenter = !hasInitializedPan.current || !userHasPanned.current
        const next = shouldRecenter
          ? getInitialPan(width, height, nextMetrics)
          : current
        return {
          x: clamp(next.x, nextMetrics.minPanX, nextMetrics.maxPanX),
          y: clamp(next.y, nextMetrics.minPanY, nextMetrics.maxPanY),
        }
      })
      hasInitializedPan.current = true
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const canPan =
    metrics !== null &&
    (metrics.worldWidth > viewport.width + 1 ||
      metrics.worldHeight > viewport.height + 1)

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!canPan || !metrics) return
    if ((event.target as HTMLElement).closest('button')) return

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Capture can fail for some pointer sources; dragging still works without it.
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || !metrics || drag.pointerId !== event.pointerId) return

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true
      userHasPanned.current = true
    }

    setPan({
      x: clamp(drag.panX + dx, metrics.minPanX, metrics.maxPanX),
      y: clamp(drag.panY + dy, metrics.minPanY, metrics.maxPanY),
    })
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null
    }
  }

  const layeredFriends = [...friends].sort((a, b) => a.y - b.y)
  const layeredDecorations = [...decorations].sort((a, b) => a.y - b.y)

  return (
    <div
      ref={viewportRef}
      className={`absolute inset-0 overflow-hidden ${canPan ? 'cursor-grab active:cursor-grabbing' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {metrics ? (
        <div
          className="absolute top-0 left-0"
          style={{
            width: metrics.worldWidth,
            height: metrics.worldHeight,
            transform: `translate(${pan.x}px, ${pan.y}px)`,
          }}
        >
          <MeadowBackdrop />
          <DesirePath progress={path} walk={walk} />
          {layeredDecorations.map((decoration) => (
            <SceneObject
              key={decoration.id}
              asset={getSprite(decoration.assetKey)}
              x={decoration.x}
              y={decoration.y}
              worldScale={metrics.scale}
              scale={decoration.scale}
              zIndex={Math.round(decoration.y)}
            />
          ))}
          {layeredFriends.map((friend) => {
            const isPlayer = friend.id === playerId
            return (
              <FriendAvatar
                key={friend.id}
                friend={friend}
                worldScale={metrics.scale}
                active={friend.id === selectedFriendId}
                facing={isPlayer ? playerFacing : 1}
                bob={isPlayer ? playerBob : 0}
                interactive={isPlayer ? playerInteractive : true}
                onSelect={() => onSelectFriend(friend.id)}
              />
            )
          })}
        </div>
      ) : null}

      {canPan ? (
        <p className="pointer-events-none absolute bottom-[5.5rem] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#fffaf3]/80 px-3 py-1 text-xs font-bold text-[#7a6b78] shadow-sm md:hidden">
          Drag to look around
        </p>
      ) : null}
    </div>
  )
}
