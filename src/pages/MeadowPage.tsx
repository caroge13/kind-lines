import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DecorationPanel } from '../components/chrome/DecorationPanel'
import { FriendProfilePanel } from '../components/chrome/FriendProfilePanel'
import { InvitePanel } from '../components/chrome/InvitePanel'
import { KindnessCta } from '../components/chrome/KindnessCta'
import { KindnessFeedback } from '../components/chrome/KindnessFeedback'
import { KindnessModal } from '../components/chrome/KindnessModal'
import { MeadowHeader } from '../components/chrome/MeadowHeader'
import { PlacementBar } from '../components/chrome/PlacementBar'
import { HowToPlayPanel } from '../components/chrome/HowToPlayPanel'
import { InventoryPanel } from '../components/chrome/InventoryPanel'
import { availableSlotsForItem } from '../data/decorations'
import { friendlyError } from '../data/errors'
import {
  collectInteractionTargets,
  interactionKindForAsset,
  interactionLabel,
  sceneryInteractionName,
} from '../data/meadowInteractions'
import { sceneryObstacles } from '../data/meadowRoam'
import { MEADOW_SCENERY } from '../data/meadowScenery'
import { membersToFriends } from '../data/memberPlacement'
import { derivePathProgress, mockContributions } from '../data/pathProgress'
import { isPathPreviewEnabled } from '../data/pathPreview'
import { PLAYER_REST } from '../data/player'
import type { KindnessContribution, MeadowCamera, PathProgress } from '../data/types'
import type { MeadowState, OwnedDecoration } from '../data/worldTypes'
import { getSprite } from '../scene/assets'
import { MeadowScene } from '../scene/MeadowScene'
import { useKindnessSequence } from '../scene/useKindnessSequence'
import { useMeadowLife } from '../scene/useMeadowLife'
import type { WalkObstacle } from '../scene/walkPlan'
import { useSession } from '../session/SessionProvider'
import {
  createClientRequestId,
  deleteDecorations,
  getMeadowState,
  logKindness,
  placeDecoration,
  purchaseDecoration,
  putAwayDecoration,
} from '../services/kindLinesApi'
import { StatusPage } from './StatusPage'

const PathPreviewPanel = import.meta.env.DEV
  ? lazy(() =>
      import('../components/chrome/PathPreviewPanel').then((module) => ({
        default: module.PathPreviewPanel,
      })),
    )
  : null

type PlacementMode = {
  ownedIds: string[]
  moving: boolean
}

export function MeadowPage() {
  const session = useSession()
  const [meadow, setMeadow] = useState<MeadowState | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null)
  const [selectedDecorationId, setSelectedDecorationId] = useState<string | null>(
    null,
  )
  const [kindnessOpen, setKindnessOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [shopOpen, setShopOpen] = useState(false)
  const [shopBusyItemId, setShopBusyItemId] = useState<string | null>(null)
  const [shopMessage, setShopMessage] = useState<string | null>(null)
  const [shopError, setShopError] = useState<string | null>(null)
  const [placement, setPlacement] = useState<PlacementMode | null>(null)
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)
  const [placementBusy, setPlacementBusy] = useState(false)
  const [placementError, setPlacementError] = useState<string | null>(null)
  const [settlingDecorationId, setSettlingDecorationId] = useState<string | null>(
    null,
  )
  const [evaluatedAt, setEvaluatedAt] = useState(() => Date.now())
  const pathPreviewEnabled = isPathPreviewEnabled()
  const [previewPath, setPreviewPath] = useState<PathProgress | null>(() =>
    pathPreviewEnabled
      ? derivePathProgress(mockContributions(15, 0), Date.now())
      : null,
  )
  const [playerStand, setPlayerStand] = useState<{ x: number; y: number } | null>(
    null,
  )
  const [camera, setCamera] = useState<MeadowCamera | null>(null)

  const playerId = session.profile?.id ?? ''
  const friends = useMemo(
    () =>
      meadow && playerId
        ? membersToFriends(meadow.members, meadow.logs, playerId, evaluatedAt)
        : [],
    [evaluatedAt, meadow, playerId],
  )
  const lawnRest = friends.find((friend) => friend.id === playerId) ?? PLAYER_REST
  const playerRest = playerStand ?? lawnRest
  const settleTimerRef = useRef<number | null>(null)
  const [settlingAfterWalk, setSettlingAfterWalk] = useState(false)
  const handleSettled = useCallback((rest: { x: number; y: number }) => {
    setPlayerStand(rest)
    setSettlingAfterWalk(true)
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current)
    }
    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null
      setSettlingAfterWalk(false)
    }, 1800)
  }, [])
  useEffect(() => {
    return () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current)
      }
    }
  }, [])
  const handleCameraChange = useCallback((next: MeadowCamera) => {
    setCamera(next)
  }, [])
  const { view, play } = useKindnessSequence({
    rest: {
      x: playerRest.x,
      y: playerRest.y,
    },
    onSettled: handleSettled,
  })
  const walkObstacles = useMemo<WalkObstacle[]>(() => {
    const others = friends
      .filter((friend) => friend.id !== playerId)
      .map((friend) => ({ x: friend.x, y: friend.y, radius: 58 }))
    const scenery = sceneryObstacles()
    const placed = (meadow?.placedDecorations ?? []).map((item) => ({
      x: item.x,
      y: item.y,
      radius: Math.max(52, getSprite(item.assetKey).width * item.scale * 0.28),
    }))
    return [...others, ...scenery, ...placed]
  }, [friends, meadow?.placedDecorations, playerId])

  const contributions = useMemo<KindnessContribution[]>(
    () =>
      (meadow?.logs ?? []).map((log) => ({
        id: log.id,
        note: log.note,
        createdAt: log.createdAt,
        seedsAwarded: 0,
      })),
    [meadow?.logs],
  )

  const derivedPath = useMemo(
    () => derivePathProgress(contributions, evaluatedAt),
    [contributions, evaluatedAt],
  )

  const loadMeadow = useCallback(async () => {
    setLoadError(null)
    try {
      const state = await getMeadowState()
      setMeadow(state)
    } catch (caught) {
      setLoadError(
        friendlyError(
          caught,
          'The meadow could not be loaded. Please try again in a moment.',
        ),
      )
    }
  }, [])

  useEffect(() => {
    void loadMeadow()
  }, [loadMeadow])

  useEffect(() => {
    const refreshClock = () => setEvaluatedAt(Date.now())
    const refreshMeadow = () => {
      refreshClock()
      if (!view.locked && !saving && !placementBusy) {
        void getMeadowState()
          .then(setMeadow)
          .catch(() => {
            // Keep the current meadow if a quiet refresh fails.
          })
      }
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refreshMeadow()
    }
    window.addEventListener('focus', refreshMeadow)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('focus', refreshMeadow)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [placementBusy, saving, view.locked])

  const sequenceLocked = view.locked || saving
  const interactionTargets = useMemo(
    () => collectInteractionTargets(meadow?.placedDecorations ?? []),
    [meadow?.placedDecorations],
  )
  const lifePaused =
    sequenceLocked ||
    settlingAfterWalk ||
    Boolean(placement) ||
    kindnessOpen ||
    inviteOpen ||
    helpOpen ||
    shopOpen ||
    Boolean(selectedFriendId)
  const life = useMeadowLife({
    paused: lifePaused,
    playerId,
    playerHome: { x: playerRest.x, y: playerRest.y },
    friends,
    targets: interactionTargets,
    obstacles: walkObstacles,
  })

  const sceneFriends = friends.map((friend) => {
    const base =
      friend.id === playerId
        ? {
            ...friend,
            x: view.player.x,
            y: view.player.y,
            ...(view.phase === 'idle'
              ? {}
              : { pose: view.player.pose, status: view.player.status }),
          }
        : friend
    const live =
      friend.id === playerId && sequenceLocked
        ? undefined
        : life.presence[friend.id]
    return live ? { ...base, ...live } : base
  })

  const selectedFriend =
    sceneFriends.find((friend) => friend.id === selectedFriendId) ?? null
  const selectedPlaced =
    meadow?.placedDecorations.find(
      (decoration) => decoration.id === selectedDecorationId,
    ) ?? null
  const selectedScenery =
    MEADOW_SCENERY.find((item) => item.id === selectedDecorationId) ?? null
  const selectedDecoration = selectedPlaced
    ? selectedPlaced
    : selectedScenery && interactionKindForAsset(selectedScenery.assetKey)
      ? {
          id: selectedScenery.id,
          name: sceneryInteractionName(selectedScenery),
          assetKey: selectedScenery.assetKey,
          scale: selectedScenery.scale,
          x: selectedScenery.x,
          y: selectedScenery.y,
        }
      : null
  const selectedInteraction = selectedDecoration
    ? interactionKindForAsset(selectedDecoration.assetKey)
    : null
  const placingItem =
    meadow?.inventory.find((item) => item.id === placement?.ownedIds[0]) ?? null

  const displayedSeeds = view.holdSeedBalance ?? meadow?.seedBalance ?? 0
  const displayedPath = view.path ?? previewPath ?? derivedPath
  const shopReady = Boolean(meadow?.catalog.length && meadow.slots.length)

  const occupiedSlotIds = (meadow?.placedDecorations ?? []).map(
    (decoration) => decoration.slotId,
  )
  const placementSlots =
    placingItem && meadow
      ? availableSlotsForItem(
          meadow.slots,
          occupiedSlotIds,
          placingItem.sizeClass,
          placingItem.slotId,
        )
      : []
  const selectedSlot =
    placementSlots.find((slot) => slot.id === selectedSlotId) ?? null

  const closeOverlays = () => {
    setSelectedFriendId(null)
    setSelectedDecorationId(null)
    setKindnessOpen(false)
    setInviteOpen(false)
    setHelpOpen(false)
    setShopOpen(false)
  }

  const cancelPlacement = () => {
    setPlacement(null)
    setSelectedSlotId(null)
    setPlacementError(null)
    setPlacementBusy(false)
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (sequenceLocked || placementBusy) return
      if (placement) {
        cancelPlacement()
        return
      }
      closeOverlays()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [placement, placementBusy, sequenceLocked])

  const applyOwnedUpdate = (
    owned: OwnedDecoration,
    placedDecorations: MeadowState['placedDecorations'],
    seedBalance = meadow?.seedBalance ?? 0,
  ) => {
    setMeadow((current) => {
      if (!current) return current
      const inventory = current.inventory.some((item) => item.id === owned.id)
        ? current.inventory.map((item) => (item.id === owned.id ? owned : item))
        : [owned, ...current.inventory]
      return {
        ...current,
        seedBalance,
        inventory,
        placedDecorations,
      }
    })
  }

  const submitKindness = async (note: string | null) => {
    if (sequenceLocked || !meadow || placement) return

    const previousPath = derivedPath
    const previousSeeds = meadow.seedBalance
    const personalCount =
      meadow.logs.filter((log) => log.userId === playerId).length + 1
    const requestId = createClientRequestId()

    const walkFrom = life.getPlayerPoint() ?? {
      x: playerRest.x,
      y: playerRest.y,
    }
    const walkFacing =
      life.presence[playerId]?.facing ?? view.facing

    setSaving(true)
    setSaveError(null)

    try {
      const result = await logKindness(meadow.worldId, note, requestId)
      const alreadyPresent = meadow.logs.some((log) => log.id === result.logId)
      const nextLogs = alreadyPresent
        ? meadow.logs
        : [
            ...meadow.logs,
            {
              id: result.logId,
              userId: result.userId,
              note: result.note,
              createdAt: result.createdAt,
            },
          ]

      setMeadow({
        ...meadow,
        logs: nextLogs,
        seedBalance: result.seedBalance,
        members: meadow.members.map((member) =>
          member.userId === playerId
            ? { ...member, latestLogAt: result.createdAt }
            : member,
        ),
      })
      setKindnessOpen(false)

      life.releaseActor(playerId)
      play({
        fromPath: previousPath,
        toPath: derivePathProgress(
          nextLogs.map((log) => ({
            id: log.id,
            note: log.note,
            createdAt: log.createdAt,
            seedsAwarded: 0,
          })),
        ),
        seedsAwarded: result.seedsAwarded,
        contributionCount: personalCount,
        previousSeedBalance: previousSeeds,
        obstacles: walkObstacles,
        from: walkFrom,
        fromFacing: walkFacing,
      })
    } catch (caught) {
      setSaveError(
        friendlyError(
          caught,
          'That step could not be saved. Please try again in a moment.',
        ),
      )
    } finally {
      setSaving(false)
    }
  }

  const buyItem = async (itemId: string) => {
    if (!meadow || shopBusyItemId) return false
    setShopBusyItemId(itemId)
    setShopError(null)
    setShopMessage(null)
    try {
      const result = await purchaseDecoration(itemId, createClientRequestId())
      applyOwnedUpdate(result.owned, meadow.placedDecorations, result.seedBalance)
      setShopMessage(`${result.owned.name} is yours.`)
      return true
    } catch (caught) {
      setShopError(
        friendlyError(
          caught,
          'That purchase could not be finished. Your seeds were not spent.',
        ),
      )
      return false
    } finally {
      setShopBusyItemId(null)
    }
  }

  const beginPlacement = (ownedIds: string | string[], moving = false) => {
    const queue = Array.isArray(ownedIds) ? ownedIds.filter(Boolean) : [ownedIds]
    if (queue.length === 0) return
    closeOverlays()
    setPlacement({ ownedIds: queue, moving })
    setSelectedSlotId(null)
    setPlacementError(null)
  }

  const confirmPlacement = async () => {
    if (!meadow || !placement || !selectedSlotId || placementBusy) return
    const ownedId = placement.ownedIds[0]
    if (!ownedId) return
    setPlacementBusy(true)
    setPlacementError(null)
    try {
      const result = await placeDecoration(ownedId, selectedSlotId)
      const nextPlaced = [
        ...meadow.placedDecorations.filter(
          (decoration) => decoration.id !== result.placed.id,
        ),
        result.placed,
      ]
      applyOwnedUpdate(result.owned, nextPlaced)
      setSettlingDecorationId(result.placed.id)
      window.setTimeout(() => {
        setSettlingDecorationId((current) =>
          current === result.placed.id ? null : current,
        )
      }, 500)
      const remaining = placement.ownedIds.slice(1)
      if (remaining.length > 0 && !placement.moving) {
        setPlacement({ ownedIds: remaining, moving: false })
        setSelectedSlotId(null)
        setPlacementError(null)
      } else {
        cancelPlacement()
      }
    } catch (caught) {
      setPlacementError(
        friendlyError(
          caught,
          'That decoration could not be placed. Please try another spot.',
        ),
      )
      try {
        const state = await getMeadowState()
        setMeadow(state)
      } catch {
        // Keep the current meadow if the recovery refresh fails.
      }
    } finally {
      setPlacementBusy(false)
    }
  }

  const putAway = async (ownedId: string) => {
    if (!meadow || placementBusy) return
    setPlacementBusy(true)
    setShopError(null)
    try {
      const result = await putAwayDecoration(ownedId)
      applyOwnedUpdate(
        result.owned,
        meadow.placedDecorations.filter((decoration) => decoration.id !== ownedId),
      )
      setSelectedDecorationId(null)
      setShopMessage(`${result.owned.name} is back in your items.`)
    } catch (caught) {
      const message = friendlyError(
        caught,
        'That decoration could not be put away. Please try again.',
      )
      setShopError(message)
      setPlacementError(message)
    } finally {
      setPlacementBusy(false)
    }
  }

  const deleteItems = async (ownedIds: string[]) => {
    if (!meadow || placementBusy || ownedIds.length === 0) return false
    setPlacementBusy(true)
    setShopError(null)
    try {
      const result = await deleteDecorations(ownedIds)
      const deleted = new Set(result.deletedIds)
      setMeadow((current) => {
        if (!current) return current
        return {
          ...current,
          seedBalance: result.seedBalance,
          inventory: current.inventory.filter((item) => !deleted.has(item.id)),
          placedDecorations: current.placedDecorations.filter(
            (decoration) => !deleted.has(decoration.id),
          ),
        }
      })
      setSelectedDecorationId((current) =>
        current && deleted.has(current) ? null : current,
      )
      setShopMessage(
        ownedIds.length > 1
          ? 'Those little treasures have gone.'
          : 'That little treasure has gone.',
      )
      return true
    } catch (caught) {
      const raw = caught instanceof Error ? caught.message : ''
      setShopError(
        raw.includes('delete_decorations')
          ? friendlyError(
              new Error('delete_unready'),
              'Those decorations could not be let go. Please try again.',
            )
          : friendlyError(
              caught,
              'Those decorations could not be let go. Please try again.',
            ),
      )
      return false
    } finally {
      setPlacementBusy(false)
    }
  }

  if (loadError) {
    return (
      <StatusPage
        title="The meadow is resting"
        body={loadError}
        actionLabel="Try again"
        onAction={() => void loadMeadow()}
      />
    )
  }

  if (!meadow || !session.profile) {
    return <StatusPage title="Opening the meadow" body="One small moment…" />
  }

  return (
    <main className="relative h-full w-full overflow-hidden">
      <MeadowScene
        friends={sceneFriends}
        scenery={MEADOW_SCENERY}
        decorations={meadow.placedDecorations}
        path={displayedPath}
        walk={view.walk}
        selectedFriendId={selectedFriendId}
        selectedDecorationId={selectedDecorationId}
        playerFacing={view.facing}
        playerBob={view.bob}
        playerWalkFrame={view.walkFrame}
        playerInteractive={!sequenceLocked && !placement}
        friendsInteractive={!sequenceLocked && !placement}
        decorationsInteractive={!sequenceLocked && !placement}
        playerId={playerId}
        placementSlots={placement ? placementSlots : []}
        selectedSlotId={selectedSlotId}
        placementPreview={
          placingItem && selectedSlot
            ? {
                assetKey: placingItem.assetKey,
                scale: placingItem.scale,
                x: selectedSlot.x,
                y: selectedSlot.y,
              }
            : null
        }
        settlingDecorationId={settlingDecorationId}
        hiddenDecorationId={
          placement?.moving ? (placement.ownedIds[0] ?? null) : null
        }
        ambientEnabled={!placement}
        onSelectFriend={(friendId) => {
          if (sequenceLocked || placement) return
          closeOverlays()
          setSelectedFriendId(friendId)
        }}
        onSelectDecoration={(decorationId) => {
          if (sequenceLocked || placement) return
          closeOverlays()
          setSelectedDecorationId(decorationId)
        }}
        onSelectScenery={(sceneryId) => {
          if (sequenceLocked || placement) return
          closeOverlays()
          setSelectedDecorationId(sceneryId)
        }}
        onSelectSlot={(slotId) => {
          if (!placement || placementBusy) return
          setSelectedSlotId(slotId)
          setPlacementError(null)
        }}
        onCameraChange={handleCameraChange}
      />

      <MeadowHeader
        worldName={meadow.worldName}
        seeds={displayedSeeds}
        seedPulse={view.phase === 'completing' || Boolean(view.feedback)}
        onShop={() => {
          if (sequenceLocked || placement) return
          closeOverlays()
          setShopMessage(null)
          setShopError(null)
          setShopOpen(true)
        }}
        onInvite={() => {
          if (sequenceLocked || placement) return
          closeOverlays()
          setInviteOpen(true)
        }}
        onHelp={() => {
          if (sequenceLocked || placement) return
          closeOverlays()
          setHelpOpen(true)
        }}
      />

      {meadow.members.length === 1 && !selectedFriendId && !placement ? (
        <p className="kl-chip pointer-events-none absolute top-[6.75rem] left-2 z-10 max-w-[18rem] px-1 py-0.5 text-xs font-bold text-ink-soft sm:top-[5.75rem] sm:left-5 sm:max-w-sm sm:text-sm">
          Just you for now. Invite a friend whenever you like.
        </p>
      ) : null}

      {!placement ? (
        <KindnessCta
          disabled={sequenceLocked}
          onClick={() => {
            if (sequenceLocked) return
            closeOverlays()
            setSaveError(null)
            setKindnessOpen(true)
          }}
        />
      ) : null}

      <KindnessFeedback
        message={view.feedback?.message ?? null}
        seeds={view.feedback?.seeds ?? null}
      />

      <KindnessModal
        open={kindnessOpen}
        busy={sequenceLocked}
        error={saveError}
        onClose={() => {
          if (sequenceLocked) return
          setKindnessOpen(false)
        }}
        onSubmit={(note) => {
          void submitKindness(note)
        }}
      />
      <FriendProfilePanel
        friend={selectedFriend}
        camera={camera}
        onClose={() => setSelectedFriendId(null)}
      />
      <DecorationPanel
        decoration={selectedDecoration}
        camera={camera}
        owned={selectedPlaced?.ownerId === playerId}
        busy={placementBusy}
        interactLabel={
          selectedInteraction ? interactionLabel(selectedInteraction) : null
        }
        onClose={() => setSelectedDecorationId(null)}
        onMove={() => {
          if (!selectedPlaced) return
          beginPlacement(selectedPlaced.id, true)
        }}
        onPutAway={() => {
          if (!selectedPlaced) return
          void putAway(selectedPlaced.id)
        }}
        onInteract={() => {
          if (!selectedDecoration || !playerId) return
          setSelectedDecorationId(null)
          life.startInteraction(playerId, selectedDecoration.id)
        }}
      />
      <InvitePanel open={inviteOpen} onClose={() => setInviteOpen(false)} />
      <HowToPlayPanel
        open={helpOpen}
        profile={session.profile}
        onClose={() => setHelpOpen(false)}
      />
      <InventoryPanel
        open={shopOpen}
        seeds={displayedSeeds}
        catalog={meadow.catalog}
        inventory={meadow.inventory}
        busyItemId={shopBusyItemId}
        busy={placementBusy}
        message={shopMessage}
        error={shopError}
        shopReady={shopReady}
        onClose={() => setShopOpen(false)}
        onBuy={buyItem}
        onPlace={(ownedIds) => beginPlacement(ownedIds)}
        onLocate={(ownedId) => {
          closeOverlays()
          setSelectedDecorationId(ownedId)
        }}
        onPutAway={(ownedId) => {
          void putAway(ownedId)
        }}
        onMove={(ownedId) => beginPlacement(ownedId, true)}
        onDelete={deleteItems}
      />
      {placement && placingItem ? (
        <PlacementBar
          itemName={placingItem.name}
          remainingCount={placement.ownedIds.length}
          slotSelected={Boolean(selectedSlot)}
          noSlots={placementSlots.length === 0}
          busy={placementBusy}
          error={placementError}
          onConfirm={() => {
            void confirmPlacement()
          }}
          onCancel={cancelPlacement}
        />
      ) : null}
      {pathPreviewEnabled && PathPreviewPanel ? (
        <Suspense fallback={null}>
          <PathPreviewPanel onChange={setPreviewPath} />
        </Suspense>
      ) : null}
    </main>
  )
}
