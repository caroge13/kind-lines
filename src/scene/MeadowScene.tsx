import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { MeadowSlot, PlacedDecoration } from '../data/worldTypes'
import type {
  DecorationPlacement,
  Friend,
  MeadowCamera,
  PathProgress,
  PathWalkReveal,
} from '../data/types'
import { getSprite } from './assets'
import { AmbientLife } from './AmbientLife'
import { DecorationSprite } from './DecorationSprite'
import { DesirePath } from './DesirePath'
import { FriendAvatar } from './FriendAvatar'
import { MeadowBackdrop } from './MeadowBackdrop'
import { PlacementMarker } from './PlacementMarker'
import {
  interactionKindForAsset,
  sceneryInteractionName,
} from '../data/meadowInteractions'
import {
  clamp,
  getInitialPan,
  getWorldMetrics,
  type WorldMetrics,
} from './sceneLayout'

type PlacementPreview = {
  assetKey: string
  scale: number
  x: number
  y: number
}

type MeadowSceneProps = {
  friends: Friend[]
  scenery: DecorationPlacement[]
  decorations: PlacedDecoration[]
  path: PathProgress
  walk?: PathWalkReveal | null
  selectedFriendId: string | null
  selectedDecorationId: string | null
  playerFacing?: 1 | -1
  playerBob?: number
  playerWalkFrame?: number
  playerInteractive?: boolean
  friendsInteractive?: boolean
  decorationsInteractive?: boolean
  playerId: string
  placementSlots?: MeadowSlot[]
  selectedSlotId?: string | null
  placementPreview?: PlacementPreview | null
  settlingDecorationId?: string | null
  hiddenDecorationId?: string | null
  ambientEnabled?: boolean
  onSelectFriend: (friendId: string) => void
  onSelectDecoration: (decorationId: string) => void
  onSelectScenery?: (sceneryId: string) => void
  onSelectSlot?: (slotId: string) => void
  onCameraChange?: (camera: MeadowCamera) => void
}

export function MeadowScene({
  friends,
  scenery,
  decorations,
  path,
  walk = null,
  selectedFriendId,
  selectedDecorationId,
  playerFacing = 1,
  playerBob = 0,
  playerWalkFrame = 0,
  playerInteractive = true,
  friendsInteractive = true,
  decorationsInteractive = true,
  playerId,
  placementSlots = [],
  selectedSlotId = null,
  placementPreview = null,
  settlingDecorationId = null,
  hiddenDecorationId = null,
  ambientEnabled = true,
  onSelectFriend,
  onSelectDecoration,
  onSelectScenery,
  onSelectSlot,
  onCameraChange,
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

  const [viewport, setViewport] = useState(() => readViewportSize())
  const [metrics, setMetrics] = useState<WorldMetrics | null>(() => {
    const size = readViewportSize()
    return size.width > 0 && size.height > 0
      ? getWorldMetrics(size.width, size.height)
      : null
  })
  const [pan, setPan] = useState(() => {
    const size = readViewportSize()
    if (size.width === 0 || size.height === 0) return { x: 0, y: 0 }
    return getInitialPan(
      size.width,
      size.height,
      getWorldMetrics(size.width, size.height),
    )
  })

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

  useEffect(() => {
    if (!metrics || !onCameraChange) return
    onCameraChange({
      panX: pan.x,
      panY: pan.y,
      scale: metrics.scale,
      viewportWidth: viewport.width,
      viewportHeight: viewport.height,
    })
  }, [metrics, onCameraChange, pan.x, pan.y, viewport.height, viewport.width])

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

  const visibleDecorations = decorations.filter(
    (decoration) => decoration.id !== hiddenDecorationId,
  )

  const layeredObjects = [
    ...scenery.map((item) => ({
      kind: 'scenery' as const,
      y: item.y,
      item,
    })),
    ...visibleDecorations.map((item) => ({
      kind: 'decoration' as const,
      y: item.y,
      item,
    })),
    ...friends.map((item) => ({
      kind: 'friend' as const,
      y: item.y,
      item,
    })),
    ...(placementPreview
      ? [
          {
            kind: 'preview' as const,
            y: placementPreview.y,
            item: placementPreview,
          },
        ]
      : []),
  ].sort((a, b) => a.y - b.y)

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
          {layeredObjects.map((layer) => {
            if (layer.kind === 'scenery') {
              const sceneryInteractive =
                Boolean(onSelectScenery) &&
                decorationsInteractive &&
                interactionKindForAsset(layer.item.assetKey) !== null
              return (
                <DecorationSprite
                  key={layer.item.id}
                  asset={getSprite(layer.item.assetKey)}
                  x={layer.item.x}
                  y={layer.item.y}
                  worldScale={metrics.scale}
                  scale={layer.item.scale}
                  zIndex={Math.round(layer.item.y)}
                  interactive={sceneryInteractive}
                  selected={layer.item.id === selectedDecorationId}
                  sway={isPlantAsset(layer.item.assetKey)}
                  label={
                    sceneryInteractive
                      ? sceneryInteractionName(layer.item)
                      : undefined
                  }
                  onSelect={() => onSelectScenery?.(layer.item.id)}
                />
              )
            }

            if (layer.kind === 'decoration') {
              return (
                <DecorationSprite
                  key={layer.item.id}
                  asset={getSprite(layer.item.assetKey)}
                  x={layer.item.x}
                  y={layer.item.y}
                  worldScale={metrics.scale}
                  scale={layer.item.scale}
                  zIndex={Math.round(layer.item.y)}
                  interactive={decorationsInteractive}
                  selected={layer.item.id === selectedDecorationId}
                  settling={layer.item.id === settlingDecorationId}
                  sway={isPlantAsset(layer.item.assetKey)}
                  label={layer.item.name}
                  onSelect={() => onSelectDecoration(layer.item.id)}
                />
              )
            }

            if (layer.kind === 'preview') {
              return (
                <DecorationSprite
                  key="placement-preview"
                  asset={getSprite(layer.item.assetKey)}
                  x={layer.item.x}
                  y={layer.item.y}
                  worldScale={metrics.scale}
                  scale={layer.item.scale}
                  zIndex={Math.round(layer.item.y)}
                  opacity={0.62}
                />
              )
            }

            const isPlayer = layer.item.id === playerId
            return (
              <FriendAvatar
                key={layer.item.id}
                friend={layer.item}
                worldScale={metrics.scale}
                active={layer.item.id === selectedFriendId}
                facing={layer.item.facing ?? (isPlayer ? playerFacing : 1)}
                bob={layer.item.bob ?? (isPlayer ? playerBob : 0)}
                walkFrame={
                  layer.item.walkFrame ?? (isPlayer ? playerWalkFrame : 0)
                }
                interactive={
                  friendsInteractive && (isPlayer ? playerInteractive : true)
                }
                onSelect={() => onSelectFriend(layer.item.id)}
              />
            )
          })}
          {placementSlots.map((slot) => (
            <PlacementMarker
              key={slot.id}
              x={slot.x}
              y={slot.y}
              worldScale={metrics.scale}
              selected={slot.id === selectedSlotId}
              onSelect={() => onSelectSlot?.(slot.id)}
            />
          ))}
          {ambientEnabled ? (
            <AmbientLife
              worldScale={metrics.scale}
              compact={viewport.width < 720}
            />
          ) : null}
        </div>
      ) : null}

      {canPan && placementSlots.length === 0 ? (
        <p className="pointer-events-none absolute bottom-[5.5rem] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-panel/80 px-3 py-1 text-xs font-bold text-ink-soft shadow-sm md:hidden">
          Drag to look around
        </p>
      ) : null}
    </div>
  )
}

function readViewportSize() {
  if (typeof window === 'undefined') return { width: 0, height: 0 }
  return { width: window.innerWidth, height: window.innerHeight }
}

function isPlantAsset(assetKey: string) {
  return (
    assetKey === 'decorations/potted-plant' ||
    assetKey === 'decorations/lavender' ||
    assetKey === 'decorations/sunflower' ||
    assetKey === 'decorations/hydrangea' ||
    assetKey === 'decorations/flowering-shrub' ||
    assetKey === 'vegetation/flowers-pink' ||
    assetKey === 'vegetation/flowers-white' ||
    assetKey === 'vegetation/shrub'
  )
}
