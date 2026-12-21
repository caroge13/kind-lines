const FRIENDLY_ERRORS: Record<string, string> = {
  missing_config: 'The meadow is not connected yet.',
  not_authenticated: 'Please start again so we can remember you in this browser.',
  invalid_nickname: 'Please choose a nickname between 1 and 24 characters.',
  invalid_avatar: 'Please choose one of the meadow friends.',
  invalid_world_name: 'Please use a shorter meadow name.',
  profile_required: 'Please choose a nickname and avatar first.',
  already_in_world: 'You already belong to a meadow in this browser.',
  invite_invalid: 'That invitation link is not valid.',
  invite_revoked: 'That invitation link is no longer active.',
  no_world: 'This meadow could not be found.',
  not_a_member: 'You need an invitation to enter this meadow.',
  invalid_request: 'That step could not be saved. Please try again.',
}

export function friendlyError(error: unknown, fallback: string) {
  const raw = extractErrorCode(error)
  if (raw && FRIENDLY_ERRORS[raw]) return FRIENDLY_ERRORS[raw]

  const message = error instanceof Error ? error.message : ''
  for (const [code, friendly] of Object.entries(FRIENDLY_ERRORS)) {
    if (message.includes(code)) return friendly
  }

  return fallback
}

function extractErrorCode(error: unknown) {
  if (!error || typeof error !== 'object') return null
  const candidate = error as { message?: string; code?: string }
  return candidate.message ?? candidate.code ?? null
}
