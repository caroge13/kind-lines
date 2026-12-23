import { useCallback, useEffect, useMemo, useState } from 'react'
import { DecorationPanel } from '../components/chrome/DecorationPanel'
import { FriendProfilePanel } from '../components/chrome/FriendProfilePanel'
import { InvitePanel } from '../components/chrome/InvitePanel'
import { KindnessCta } from '../components/chrome/KindnessCta'
import { KindnessFeedback } from '../components/chrome/KindnessFeedback'
import { KindnessModal } from '../components/chrome/KindnessModal'
import { MeadowHeader } from '../components/chrome/MeadowHeader'
import { PathPreviewPanel } from '../components/chrome/PathPreviewPanel'
import { PlacementBar } from '../components/chrome/PlacementBar'
import { SettingsPanel } from '../components/chrome/SettingsPanel'
import { ShopPanel } from '../components/chrome/ShopPanel'
import { availableSlotsForItem } from '../data/decorations'
import { friendlyError } from '../data/errors'
import { MEADOW_SCENERY } from '../data/meadowScenery'
import { membersToFriends } from '../data/memberPlacement'
import { derivePathProgress, mockContributions } from '../data/pathProgress'
import { isPathPreviewEnabled } from '../data/pathPreview'
import { PLAYER_REST } from '../data/player'
import type { KindnessContribution, PathProgress } from '../data/types'
import type { MeadowState, OwnedDecoration } from '../data/worldTypes'
import { MeadowScene } from '../scene/MeadowScene'
import { useKindnessSequence } from '../scene/useKindnessSequence'
import { useSession } from '../session/SessionProvider'
import {
  createClientRequestId,
  getMeadowState,
  logKindness,
  placeDecoration,
  purchaseDecoration,
  putAwayDecoration,
} from '../services/kindLinesApi'
import { StatusPage } from './StatusPage'

type PlacementMode = {
  ownedId: string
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
  const [settingsOpen, setSettingsOpen] = useState(false)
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

  const playerId = session.profile?.id ?? ''
  const friends = useMemo(
    () =>
      meadow && playerId
        ? membersToFriends(meadow.members, meadow.logs, playerId)
        : [],
    [meadow, playerId],
  )
  const playerRest = friends.find((friend) => friend.id === playerId) ?? PLAYER_REST
  const { view, play } = useKindnessSequence({
    x: playerRest.x,
    y: playerRest.y,
  })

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

  const sceneFriends = friends.map((friend) =>
    friend.id === playerId ? { ...friend, ...view.player } : friend,
  )

  const selectedFriend =
    sceneFriends.find((friend) => friend.id === selectedFriendId) ?? null
  const selectedDecoration =
    meadow?.placedDecorations.find(
      (decoration) => decoration.id === selectedDecorationId,
    ) ?? null
  const placingItem =
    meadow?.inventory.find((item) => item.id === placement?.ownedId) ?? null

  const displayedSeeds = view.holdSeedBalance ?? meadow?.seedBalance ?? 0
  const displayedPath = view.path ?? previewPath ?? derivedPath
  const sequenceLocked = view.locked || saving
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
    setSettingsOpen(false)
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
      })
      setKindnessOpen(false)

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

  const beginPlacement = (ownedId: string, moving = false) => {
    closeOverlays()
    setPlacement({ ownedId, moving })
    setSelectedSlotId(null)
    setPlacementError(null)
  }

  const confirmPlacement = async () => {
    if (!meadow || !placement || !selectedSlotId || placementBusy) return
    setPlacementBusy(true)
    setPlacementError(null)
    try {
      const result = await placeDecoration(placement.ownedId, selectedSlotId)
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
      cancelPlacement()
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
        hiddenDecorationId={placement?.moving ? placement.ownedId : null}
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
        onSelectSlot={(slotId) => {
          if (!placement || placementBusy) return
          setSelectedSlotId(slotId)
          setPlacementError(null)
        }}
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
        onSettings={() => {
          if (sequenceLocked || placement) return
          closeOverlays()
          setSettingsOpen(true)
        }}
      />

      {meadow.members.length === 1 && !selectedFriendId && !placement ? (
        <p className="pointer-events-none absolute top-[6.75rem] left-2 z-10 max-w-[18rem] rounded-2xl bg-[#fffaf3]/88 px-3 py-2 text-xs font-bold text-[#7a6b78] shadow-sm sm:top-[5.75rem] sm:left-5 sm:max-w-sm sm:text-sm">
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
        onClose={() => setSelectedFriendId(null)}
      />
      <DecorationPanel
        decoration={selectedDecoration}
        owned={selectedDecoration?.ownerId === playerId}
        busy={placementBusy}
        onClose={() => setSelectedDecorationId(null)}
        onMove={() => {
          if (!selectedDecoration) return
          beginPlacement(selectedDecoration.id, true)
        }}
        onPutAway={() => {
          if (!selectedDecoration) return
          void putAway(selectedDecoration.id)
        }}
      />
      <InvitePanel open={inviteOpen} onClose={() => setInviteOpen(false)} />
      <SettingsPanel
        open={settingsOpen}
        profile={session.profile}
        onClose={() => setSettingsOpen(false)}
      />
      <ShopPanel
        open={shopOpen}
        seeds={displayedSeeds}
        catalog={meadow.catalog}
        inventory={meadow.inventory}
        busyItemId={shopBusyItemId}
        message={shopMessage}
        error={shopError}
        shopReady={shopReady}
        onClose={() => setShopOpen(false)}
        onBuy={buyItem}
        onPlace={(ownedId) => beginPlacement(ownedId)}
        onLocate={(ownedId) => {
          closeOverlays()
          setSelectedDecorationId(ownedId)
        }}
        onPutAway={(ownedId) => {
          void putAway(ownedId)
        }}
      />
      {placement && placingItem ? (
        <PlacementBar
          itemName={placingItem.name}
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
      {pathPreviewEnabled ? (
        <PathPreviewPanel onChange={setPreviewPath} />
      ) : null}
    </main>
  )
}
