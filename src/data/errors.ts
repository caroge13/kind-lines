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
  insufficient_seeds: 'A few more seeds and this one\'s yours!',
  item_unavailable: 'That little treasure is not in the shop right now.',
  slot_occupied: 'That spot was just taken. Try another little corner.',
  invalid_slot: 'That spot will not work for this decoration.',
  not_owner: 'Only the friend who placed this can move it.',
  decoration_missing: 'That decoration is no longer in the meadow.',
  shop_unready: 'The garden shop is not ready yet. Please try again after setup.',
  delete_unready: 'Letting treasures go is not ready yet. Please try again after setup.',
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
