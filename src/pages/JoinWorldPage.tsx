import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MeadowBackdropScreen } from '../components/chrome/MeadowBackdropScreen'
import { friendlyError } from '../data/errors'
import {
  clearPendingInvite,
  writePendingInvite,
} from '../data/pendingInvite'
import type { InvitePreview } from '../data/worldTypes'
import { OnboardingPage } from './OnboardingPage'
import { StatusPage } from './StatusPage'
import { useSession } from '../session/SessionProvider'
import {
  acceptInvite,
  ensureAnonymousSession,
  previewInvite,
} from '../services/kindLinesApi'

export function JoinWorldPage() {
  const { token = '' } = useParams()
  const navigate = useNavigate()
  const session = useSession()
  const [preview, setPreview] = useState<InvitePreview | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (token) writePendingInvite(token)
  }, [token])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await previewInvite(token)
        if (!cancelled) setPreview(result)
      } catch (caught) {
        if (!cancelled) {
          setError(
            friendlyError(
              caught,
              'That invitation could not be checked. Please try again.',
            ),
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (session.status === 'unconfigured') {
      setLoading(false)
      return
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [session.status, token])

  useEffect(() => {
    if (preview?.alreadyMember) {
      clearPendingInvite()
      navigate('/', { replace: true })
    }
  }, [navigate, preview?.alreadyMember])

  const join = async () => {
    setBusy(true)
    setError(null)
    try {
      await ensureAnonymousSession()
      await acceptInvite(token)
      clearPendingInvite()
      await session.refresh()
      navigate('/', { replace: true })
    } catch (caught) {
      setError(
        friendlyError(caught, 'You could not join that meadow. Please try again.'),
      )
    } finally {
      setBusy(false)
    }
  }

  if (session.status === 'unconfigured') {
    return (
      <StatusPage
        title="The meadow is not connected yet"
        body="Add the Supabase URL and public key, then refresh this page."
      />
    )
  }

  if (session.status === 'error') {
    return (
      <StatusPage
        title="The meadow could not open"
        body={session.error ?? 'Please try again in a moment.'}
        actionLabel="Try again"
        onAction={() => void session.refresh()}
      />
    )
  }

  if (session.status === 'loading' || loading) {
    return (
      <StatusPage title="Opening the invitation" body="One small moment…" />
    )
  }

  if (error && !preview) {
    return (
      <StatusPage
        title="Invitation unavailable"
        body={error}
        actionLabel="Go to Kind Lines"
        onAction={() => navigate('/')}
      />
    )
  }

  if (!preview?.valid) {
    return (
      <StatusPage
        title="Invitation unavailable"
        body={
          preview?.reason === 'revoked'
            ? 'That invitation link is no longer active.'
            : 'That invitation link is not valid.'
        }
        actionLabel="Go to Kind Lines"
        onAction={() => navigate('/')}
      />
    )
  }

  if (session.status === 'signed-out' || session.status === 'needs-profile') {
    return (
      <OnboardingPage
        title="Join this meadow"
        subtitle={`You're invited to ${preview.worldName}. Choose a nickname and avatar first.`}
        submitLabel="Continue"
        onComplete={async (nickname, avatarKey) => {
          await session.completeOnboarding(nickname, avatarKey)
        }}
      />
    )
  }

  if (preview.inAnotherWorld) {
    return (
      <StatusPage
        title="You already have a meadow"
        body="This browser is already part of another meadow, so this invitation cannot be used here."
        actionLabel="Return to your meadow"
        onAction={() => {
          clearPendingInvite()
          navigate('/')
        }}
      />
    )
  }

  return (
    <MeadowBackdropScreen>
      <h1 className="text-xl font-extrabold">Join {preview.worldName}?</h1>
      <p className="mt-2 text-sm font-semibold text-[#7a6b78]">
        Come grow a little kindness with them. You can start walking the path as
        soon as you enter.
      </p>
      {error ? (
        <p className="mt-4 text-sm font-semibold text-[#9a4d5c]">{error}</p>
      ) : null}
      <button
        type="button"
        disabled={busy}
        onClick={() => void join()}
        className="mt-5 w-full rounded-full bg-gradient-to-b from-[#9b82d4] to-[#7056ad] px-5 py-3 text-sm font-extrabold text-white shadow-[0_16px_30px_rgba(112,86,173,0.35)] disabled:opacity-70"
      >
        {busy ? 'Joining…' : 'Join this meadow'}
      </button>
    </MeadowBackdropScreen>
  )
}
