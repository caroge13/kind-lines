import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { friendlyError } from '../../data/errors'
import { getWorldInvite, rotateWorldInvite } from '../../services/kindLinesApi'
import { SoftPanel } from '../ui/SoftPanel'

type InvitePanelProps = {
  open: boolean
  onClose: () => void
}

export function InvitePanel({ open, onClose }: InvitePanelProps) {
  const [token, setToken] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setCopied(false)
    setError(null)
    setBusy(true)

    void getWorldInvite()
      .then((result) => {
        if (!cancelled) setToken(result.token)
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(
            friendlyError(
              caught,
              'The invitation could not be loaded. Please try again.',
            ),
          )
        }
      })
      .finally(() => {
        if (!cancelled) setBusy(false)
      })

    return () => {
      cancelled = true
    }
  }, [open])

  const inviteUrl = token ? `${window.location.origin}/join/${token}` : ''

  const copyLink = async () => {
    if (!inviteUrl) return
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
    } catch {
      setError('Copy is not available here. You can still select the link.')
    }
  }

  const makeNewLink = async () => {
    setBusy(true)
    setError(null)
    setCopied(false)
    try {
      const result = await rotateWorldInvite()
      setToken(result.token)
    } catch (caught) {
      setError(
        friendlyError(
          caught,
          'A new invitation could not be created. Please try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="absolute inset-0 z-30 flex items-start justify-end bg-[#4a3d55]/10 p-4 pt-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xs"
          >
            <SoftPanel className="p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-extrabold">Invite friends</h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close invite"
                  className="text-lg font-bold text-[#7a6b78]"
                >
                  ×
                </button>
              </div>
              <p className="mt-2 text-sm font-semibold text-[#7a6b78]">
                Come grow a little kindness with us 🌱
              </p>
              <label className="mt-3 block">
                <span className="sr-only">Invitation link</span>
                <input
                  readOnly
                  value={busy && !token ? 'Preparing your link…' : inviteUrl}
                  className="w-full rounded-2xl border border-[#eadfce] bg-white/80 px-3 py-2 text-xs font-semibold text-[#4a3d55] outline-none"
                />
              </label>
              <button
                type="button"
                disabled={!inviteUrl || busy}
                onClick={() => void copyLink()}
                className="mt-3 w-full rounded-full bg-[#efe8fb] px-4 py-2.5 text-sm font-extrabold text-[#7056ad] disabled:opacity-60"
              >
                {copied ? 'Link copied' : 'Copy Link'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void makeNewLink()}
                className="mt-2 w-full rounded-full bg-[#f3eee4] px-4 py-2.5 text-sm font-extrabold text-[#4a3d55] disabled:opacity-60"
              >
                Make a new link
              </button>
              {error ? (
                <p className="mt-2 text-xs font-semibold text-[#9a4d5c]">{error}</p>
              ) : null}
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
