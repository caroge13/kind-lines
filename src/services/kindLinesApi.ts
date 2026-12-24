import { requireSupabase } from '../lib/supabase'
import type {
  BootstrapState,
  InvitePreview,
  LogKindnessResult,
  DeleteDecorationsResult,
  MeadowState,
  OwnedDecoration,
  PlaceDecorationResult,
  Profile,
  PurchaseDecorationResult,
} from '../data/worldTypes'

type RpcError = {
  message?: string
}

export async function ensureAnonymousSession() {
  const client = requireSupabase()
  const { data: existing, error: sessionError } = await client.auth.getSession()
  if (sessionError) throw sessionError
  if (existing.session?.user) return existing.session

  const { data, error } = await client.auth.signInAnonymously()
  if (error) throw error
  if (!data.session) {
    throw new Error('not_authenticated')
  }
  return data.session
}

export async function getCurrentSession() {
  const client = requireSupabase()
  const { data, error } = await client.auth.getSession()
  if (error) throw error
  return data.session
}

export async function createProfile(nickname: string, avatarKey: string) {
  return rpc<Profile>('create_profile', {
    p_nickname: nickname,
    p_avatar_key: avatarKey,
  })
}

export async function getBootstrap() {
  return rpc<BootstrapState>('get_bootstrap')
}

export async function createWorld(name: string) {
  return rpc<{ worldId: string; worldName: string; inviteToken: string }>(
    'create_world',
    { p_name: name },
  )
}

export async function previewInvite(token: string) {
  return rpc<InvitePreview>('preview_invite', { p_token: token })
}

export async function acceptInvite(token: string) {
  return rpc<{ worldId: string; worldName: string; alreadyMember: boolean }>(
    'accept_invite',
    { p_token: token },
  )
}

export async function getWorldInvite() {
  return rpc<{ token: string }>('get_world_invite')
}

export async function rotateWorldInvite() {
  return rpc<{ token: string }>('rotate_world_invite')
}

export async function getMeadowState() {
  const state = await rpc<MeadowState>('get_meadow_state')
  return {
    ...state,
    catalog: state.catalog ?? [],
    slots: state.slots ?? [],
    placedDecorations: state.placedDecorations ?? [],
    inventory: state.inventory ?? [],
  }
}

export async function purchaseDecoration(
  itemId: string,
  clientRequestId: string,
) {
  return rpc<PurchaseDecorationResult>('purchase_decoration', {
    p_item_id: itemId,
    p_client_request_id: clientRequestId,
  })
}

export async function placeDecoration(ownedId: string, slotId: string) {
  return rpc<PlaceDecorationResult>('place_decoration', {
    p_owned_id: ownedId,
    p_slot_id: slotId,
  })
}

export async function putAwayDecoration(ownedId: string) {
  return rpc<{ owned: OwnedDecoration }>('put_away_decoration', {
    p_owned_id: ownedId,
  })
}

export async function deleteDecorations(ownedIds: string[]) {
  return rpc<DeleteDecorationsResult>('delete_decorations', {
    p_owned_ids: ownedIds,
  })
}

export async function logKindness(
  worldId: string,
  note: string | null,
  clientRequestId: string,
) {
  return rpc<LogKindnessResult>('log_kindness', {
    p_world_id: worldId,
    p_note: note,
    p_client_request_id: clientRequestId,
  })
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const client = requireSupabase()
  const { data, error } = await client.rpc(fn, args)
  if (error) throw normalizeRpcError(error)
  return data as T
}

function normalizeRpcError(error: RpcError) {
  const message = error.message ?? 'request_failed'
  return new Error(message)
}

export function createClientRequestId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `kind-${Date.now()}-${Math.random().toString(16).slice(2)}`
}
