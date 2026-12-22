import { useCallback, useEffect, useMemo, useState } from 'react'
import { FriendProfilePanel } from '../components/chrome/FriendProfilePanel'
import { InvitePanel } from '../components/chrome/InvitePanel'
import { KindnessCta } from '../components/chrome/KindnessCta'
import { KindnessFeedback } from '../components/chrome/KindnessFeedback'
import { KindnessModal } from '../components/chrome/KindnessModal'
import { MeadowHeader } from '../components/chrome/MeadowHeader'
import { PathPreviewPanel } from '../components/chrome/PathPreviewPanel'
import { SettingsPanel } from '../components/chrome/SettingsPanel'
import { friendlyError } from '../data/errors'
import { membersToFriends } from '../data/memberPlacement'
import { mockWorld } from '../data/mockWorld'
import { derivePathProgress, mockContributions } from '../data/pathProgress'
import { isPathPreviewEnabled } from '../data/pathPreview'
import { PLAYER_REST } from '../data/player'
import type { KindnessContribution, PathProgress } from '../data/types'
import type { MeadowState } from '../data/worldTypes'
import { MeadowScene } from '../scene/MeadowScene'
import { useKindnessSequence } from '../scene/useKindnessSequence'
import { useSession } from '../session/SessionProvider'
import {
  createClientRequestId,
  getMeadowState,
  logKindness,
} from '../services/kindLinesApi'
import { StatusPage } from './StatusPage'

export function MeadowPage() {
  const session = useSession()
  const [meadow, setMeadow] = useState<MeadowState | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null)
  const [kindnessOpen, setKindnessOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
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
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refreshClock()
    }
    window.addEventListener('focus', refreshClock)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('focus', refreshClock)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const sceneFriends = friends.map((friend) =>
    friend.id === playerId ? { ...friend, ...view.player } : friend,
  )

  const selectedFriend =
    sceneFriends.find((friend) => friend.id === selectedFriendId) ?? null

  const displayedSeeds = view.holdSeedBalance ?? meadow?.seedBalance ?? 0
  const displayedPath = view.path ?? previewPath ?? derivedPath
  const sequenceLocked = view.locked || saving

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (sequenceLocked) return
      setSelectedFriendId(null)
      setKindnessOpen(false)
      setInviteOpen(false)
      setSettingsOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [sequenceLocked])

  const closeOverlays = () => {
    setSelectedFriendId(null)
    setKindnessOpen(false)
    setInviteOpen(false)
    setSettingsOpen(false)
  }

  const submitKindness = async (note: string | null) => {
    if (sequenceLocked || !meadow) return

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
        decorations={mockWorld.decorations}
        path={displayedPath}
        walk={view.walk}
        selectedFriendId={selectedFriendId}
        playerFacing={view.facing}
        playerBob={view.bob}
        playerInteractive={!sequenceLocked}
        playerId={playerId}
        onSelectFriend={(friendId) => {
          if (sequenceLocked) return
          closeOverlays()
          setSelectedFriendId(friendId)
        }}
      />

      <MeadowHeader
        worldName={meadow.worldName}
        seeds={displayedSeeds}
        seedPulse={view.phase === 'completing' || Boolean(view.feedback)}
        onInvite={() => {
          closeOverlays()
          setInviteOpen(true)
        }}
        onSettings={() => {
          closeOverlays()
          setSettingsOpen(true)
        }}
      />

      {meadow.members.length === 1 && !selectedFriendId ? (
        <p className="pointer-events-none absolute top-[6.75rem] left-2 z-10 max-w-[18rem] rounded-2xl bg-[#fffaf3]/88 px-3 py-2 text-xs font-bold text-[#7a6b78] shadow-sm sm:top-[5.75rem] sm:left-5 sm:max-w-sm sm:text-sm">
          Just you for now. Invite a friend whenever you like.
        </p>
      ) : null}

      <KindnessCta
        disabled={sequenceLocked}
        onClick={() => {
          if (sequenceLocked) return
          closeOverlays()
          setSaveError(null)
          setKindnessOpen(true)
        }}
      />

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
      <InvitePanel open={inviteOpen} onClose={() => setInviteOpen(false)} />
      <SettingsPanel
        open={settingsOpen}
        profile={session.profile}
        onClose={() => setSettingsOpen(false)}
      />
      {pathPreviewEnabled ? (
        <PathPreviewPanel onChange={setPreviewPath} />
      ) : null}
    </main>
  )
}
