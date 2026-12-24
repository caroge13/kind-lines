-- Kind Lines Milestone 7: 50% reflection bonus for kindness notes.
-- Run this after the Milestone 3 schema.
-- Safe to re-run after a failed first attempt.
-- Does not change rewards already written to seed_ledger.

create or replace function public.seeds_with_reflection(p_base integer, p_note text)
returns integer
language sql
immutable
as $$
  select case
    when nullif(btrim(coalesce(p_note, '')), '') is null then p_base
    else (p_base + round(p_base * 0.5))::integer
  end;
$$;

create or replace function public.log_kindness(
  p_world_id uuid,
  p_note text,
  p_client_request_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_note text;
  v_existing public.kindness_logs%rowtype;
  v_existing_seeds integer;
  v_logs_today integer;
  v_reward integer;
  v_log public.kindness_logs%rowtype;
  v_balance integer;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if p_world_id is null or p_client_request_id is null then
    raise exception 'invalid_request';
  end if;

  if not public.is_world_member(p_world_id) then
    raise exception 'not_a_member';
  end if;

  insert into public.user_wallets (user_id, balance)
  values (v_uid, 0)
  on conflict (user_id) do nothing;

  perform 1 from public.user_wallets where user_id = v_uid for update;

  select * into v_existing
  from public.kindness_logs
  where user_id = v_uid
    and client_request_id = p_client_request_id;

  if found then
    if v_existing.world_id <> p_world_id then
      raise exception 'invalid_request';
    end if;

    select seeds into v_existing_seeds
    from public.seed_ledger
    where log_id = v_existing.id;

    select balance into v_balance
    from public.user_wallets
    where user_id = v_uid;

    return jsonb_build_object(
      'logId', v_existing.id,
      'userId', v_existing.user_id,
      'note', v_existing.note,
      'createdAt', v_existing.created_at,
      'seedsAwarded', coalesce(v_existing_seeds, 0),
      'seedBalance', coalesce(v_balance, 0),
      'duplicate', true
    );
  end if;

  v_note := nullif(btrim(coalesce(p_note, '')), '');
  if v_note is not null then
    v_note := left(v_note, 200);
  end if;

  select count(*) into v_logs_today
  from public.kindness_logs
  where user_id = v_uid
    and created_at >= public.utc_day_start();

  v_reward := public.seeds_with_reflection(
    public.seeds_for_logs_today(v_logs_today),
    v_note
  );

  insert into public.kindness_logs (world_id, user_id, note, client_request_id)
  values (p_world_id, v_uid, v_note, p_client_request_id)
  returning * into v_log;

  insert into public.seed_ledger (user_id, world_id, log_id, seeds)
  values (v_uid, p_world_id, v_log.id, v_reward);

  update public.user_wallets
  set balance = balance + v_reward,
      updated_at = now()
  where user_id = v_uid
  returning balance into v_balance;

  update public.world_members
  set last_seen_at = now()
  where world_id = p_world_id
    and user_id = v_uid;

  return jsonb_build_object(
    'logId', v_log.id,
    'userId', v_log.user_id,
    'note', v_log.note,
    'createdAt', v_log.created_at,
    'seedsAwarded', v_reward,
    'seedBalance', v_balance,
    'duplicate', false
  );
exception
  when unique_violation then
    select * into v_existing
    from public.kindness_logs
    where user_id = v_uid
      and client_request_id = p_client_request_id;

    if not found or v_existing.world_id <> p_world_id then
      raise exception 'invalid_request';
    end if;

    select seeds into v_existing_seeds
    from public.seed_ledger
    where log_id = v_existing.id;

    select balance into v_balance
    from public.user_wallets
    where user_id = v_uid;

    return jsonb_build_object(
      'logId', v_existing.id,
      'userId', v_existing.user_id,
      'note', v_existing.note,
      'createdAt', v_existing.created_at,
      'seedsAwarded', coalesce(v_existing_seeds, 0),
      'seedBalance', coalesce(v_balance, 0),
      'duplicate', true
    );
end;
$$;

revoke all on function public.seeds_with_reflection(integer, text) from public, anon, authenticated;
revoke all on function public.log_kindness(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.log_kindness(uuid, text, uuid) to authenticated;
