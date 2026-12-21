import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { friendlyError } from '../data/errors'
import type { BootstrapState, Profile } from '../data/worldTypes'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  createProfile,
  ensureAnonymousSession,
  getBootstrap,
  getCurrentSession,
} from '../services/kindLinesApi'

export type SessionStatus =
  | 'loading'
  | 'unconfigured'
  | 'signed-out'
  | 'needs-profile'
  | 'ready'
  | 'error'

type SessionContextValue = {
  status: SessionStatus
  profile: Profile | null
  worldId: string | null
  worldName: string | null
  error: string | null
  refresh: () => Promise<BootstrapState | null>
  completeOnboarding: (nickname: string, avatarKey: string) => Promise<void>
}

const SessionContext = createContext<SessionContextValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>(
    isSupabaseConfigured ? 'loading' : 'unconfigured',
  )
  const [profile, setProfile] = useState<Profile | null>(null)
  const [worldId, setWorldId] = useState<string | null>(null)
  const [worldName, setWorldName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const applyBootstrap = useCallback((bootstrap: BootstrapState) => {
    setProfile(bootstrap.profile)
    setWorldId(bootstrap.worldId)
    setWorldName(bootstrap.worldName)
    setError(null)
    setStatus(bootstrap.profile ? 'ready' : 'needs-profile')
  }, [])

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setStatus('unconfigured')
      return null
    }

    try {
      const session = await getCurrentSession()
      if (!session) {
        setProfile(null)
        setWorldId(null)
        setWorldName(null)
        setError(null)
        setStatus('signed-out')
        return null
      }

      const bootstrap = await getBootstrap()
      applyBootstrap(bootstrap)
      return bootstrap
    } catch (caught) {
      setError(
        friendlyError(
          caught,
          'The meadow could not be reached. Please try again in a moment.',
        ),
      )
      setStatus('error')
      return null
    }
  }, [applyBootstrap])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const completeOnboarding = useCallback(
    async (nickname: string, avatarKey: string) => {
      await ensureAnonymousSession()
      const created = await createProfile(nickname, avatarKey)
      const bootstrap = await getBootstrap()
      applyBootstrap({
        ...bootstrap,
        profile: bootstrap.profile ?? created,
      })
    },
    [applyBootstrap],
  )

  const value = useMemo(
    () => ({
      status,
      profile,
      worldId,
      worldName,
      error,
      refresh,
      completeOnboarding,
    }),
    [status, profile, worldId, worldName, error, refresh, completeOnboarding],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const value = useContext(SessionContext)
  if (!value) {
    throw new Error('useSession must be used within SessionProvider')
  }
  return value
}
