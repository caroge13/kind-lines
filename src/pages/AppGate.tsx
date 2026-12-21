import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { readPendingInvite } from '../data/pendingInvite'
import { useSession } from '../session/SessionProvider'
import { CreateWorldPage } from './CreateWorldPage'
import { MeadowPage } from './MeadowPage'
import { OnboardingPage } from './OnboardingPage'
import { StatusPage } from './StatusPage'

export function AppGate() {
  const session = useSession()
  const navigate = useNavigate()
  const pendingInvite = readPendingInvite()

  useEffect(() => {
    if (!pendingInvite) return
    if (session.status === 'ready' && !session.worldId) {
      navigate(`/join/${pendingInvite}`, { replace: true })
    }
  }, [navigate, pendingInvite, session.status, session.worldId])

  if (session.status === 'unconfigured') {
    return (
      <StatusPage
        title="The meadow is not connected yet"
        body="Add the Supabase URL and public key, then refresh this page."
      />
    )
  }

  if (session.status === 'loading') {
    return <StatusPage title="Kind Lines" body="Opening the meadow…" />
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

  if (session.status === 'signed-out' || session.status === 'needs-profile') {
    return (
      <OnboardingPage
        onComplete={async (nickname, avatarKey) => {
          await session.completeOnboarding(nickname, avatarKey)
        }}
      />
    )
  }

  if (!session.worldId) {
    if (pendingInvite) {
      return <StatusPage title="Opening the invitation" body="One small moment…" />
    }

    return (
      <CreateWorldPage
        onCreated={async () => {
          await session.refresh()
        }}
      />
    )
  }

  return <MeadowPage />
}
