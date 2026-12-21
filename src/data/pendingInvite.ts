const PENDING_INVITE_KEY = 'kind-lines.pending-invite.v1'

export function readPendingInvite() {
  if (typeof sessionStorage === 'undefined') return null
  return sessionStorage.getItem(PENDING_INVITE_KEY)
}

export function writePendingInvite(token: string) {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(PENDING_INVITE_KEY, token)
}

export function clearPendingInvite() {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.removeItem(PENDING_INVITE_KEY)
}
