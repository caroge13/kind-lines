-- Kind Lines Milestone 3: guest identity, shared worlds, invites, logs, wallets.
-- Paste this entire file into the Supabase SQL editor and run it.
-- Safe to re-run after a failed first attempt.

-- Supabase installs pgcrypto in the extensions schema, not public.
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null,
  avatar_key text not null,
  created_at timestamptz not null default now(),
  constraint profiles_nickname_len check (char_length(btrim(nickname)) between 1 and 24),
  constraint profiles_avatar_key_format check (avatar_key ~ '^[a-z0-9_-]{1,32}$')
);

create table if not exists public.worlds (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  constraint worlds_name_len check (char_length(btrim(name)) between 1 and 40)
);

create table if not exists public.world_members (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.worlds (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (world_id, user_id),
  unique (user_id)
);

create table if not exists public.world_invites (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.worlds (id) on delete cascade,
  token text not null unique,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  constraint world_invites_token_len check (char_length(token) >= 32)
);

create unique index if not exists world_invites_one_active_per_world
  on public.world_invites (world_id)
  where revoked_at is null;

create table if not exists public.kindness_logs (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.worlds (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  client_request_id uuid not null,
  unique (user_id, client_request_id),
  constraint kindness_logs_note_len check (note is null or char_length(note) between 1 and 200)
);

create table if not exists public.user_wallets (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  balance integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint user_wallets_balance_nonnegative check (balance >= 0)
);

create table if not exists public.seed_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  world_id uuid not null references public.worlds (id) on delete cascade,
  log_id uuid not null unique references public.kindness_logs (id) on delete cascade,
  seeds integer not null,
  created_at timestamptz not null default now(),
  constraint seed_ledger_seeds_positive check (seeds > 0)
);

create index if not exists world_members_world_id_idx
  on public.world_members (world_id);

create index if not exists kindness_logs_world_created_idx
  on public.kindness_logs (world_id, created_at);

create index if not exists kindness_logs_world_user_created_idx
  on public.kindness_logs (world_id, user_id, created_at desc);

create index if not exists kindness_logs_user_created_idx
  on public.kindness_logs (user_id, created_at);

create index if not exists seed_ledger_user_id_idx
  on public.seed_ledger (user_id);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_world_member(p_world_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.world_members
      where world_id = p_world_id
        and user_id = auth.uid()
    );
$$;

create or replace function public.shares_world_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.world_members as me
      join public.world_members as them
        on them.world_id = me.world_id
      where me.user_id = auth.uid()
        and them.user_id = p_user_id
    );
$$;

create or replace function public.current_world_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select world_id
  from public.world_members
  where user_id = auth.uid()
  limit 1;
$$;

create or replace function public.new_invite_token()
returns text
language sql
volatile
security definer
set search_path = public
as $$
  select encode(extensions.gen_random_bytes(32), 'hex');
$$;

create or replace function public.seeds_for_logs_today(p_logs_already_today integer)
returns integer
language sql
immutable
as $$
  select case
    when p_logs_already_today < 3 then 12
    when p_logs_already_today = 3 then 8
    when p_logs_already_today = 4 then 5
    else 3
  end;
$$;

create or replace function public.utc_day_start(p_now timestamptz default now())
returns timestamptz
language sql
stable
as $$
  select ((p_now at time zone 'utc')::date::timestamp at time zone 'utc');
$$;

-- ---------------------------------------------------------------------------
-- Privileged operations
-- ---------------------------------------------------------------------------

create or replace function public.create_profile(
  p_nickname text,
  p_avatar_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_nickname text := btrim(coalesce(p_nickname, ''));
  v_avatar text := lower(btrim(coalesce(p_avatar_key, '')));
  v_profile public.profiles%rowtype;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_profile from public.profiles where id = v_uid;
  if found then
    insert into public.user_wallets (user_id, balance)
    values (v_uid, 0)
    on conflict (user_id) do nothing;

    return jsonb_build_object(
      'id', v_profile.id,
      'nickname', v_profile.nickname,
      'avatarKey', v_profile.avatar_key,
      'createdAt', v_profile.created_at
    );
  end if;

  if char_length(v_nickname) < 1 or char_length(v_nickname) > 24 then
    raise exception 'invalid_nickname';
  end if;

  if v_avatar !~ '^[a-z0-9_-]{1,32}$' then
    raise exception 'invalid_avatar';
  end if;

  insert into public.profiles (id, nickname, avatar_key)
  values (v_uid, v_nickname, v_avatar)
  returning * into v_profile;

  insert into public.user_wallets (user_id, balance)
  values (v_uid, 0)
  on conflict (user_id) do nothing;

  return jsonb_build_object(
    'id', v_profile.id,
    'nickname', v_profile.nickname,
    'avatarKey', v_profile.avatar_key,
    'createdAt', v_profile.created_at
  );
end;
$$;

create or replace function public.create_world(p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(coalesce(p_name, ''));
  v_world public.worlds%rowtype;
  v_token text;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if not exists (select 1 from public.profiles where id = v_uid) then
    raise exception 'profile_required';
  end if;

  if exists (select 1 from public.world_members where user_id = v_uid) then
    raise exception 'already_in_world';
  end if;

  if v_name = '' then
    v_name := 'Our Kindness Meadow';
  end if;

  if char_length(v_name) > 40 then
    raise exception 'invalid_world_name';
  end if;

  insert into public.worlds (name, owner_id)
  values (v_name, v_uid)
  returning * into v_world;

  begin
    insert into public.world_members (world_id, user_id)
    values (v_world.id, v_uid);
  exception
    when unique_violation then
      delete from public.worlds where id = v_world.id;
      raise exception 'already_in_world';
  end;

  v_token := public.new_invite_token();
  insert into public.world_invites (world_id, token)
  values (v_world.id, v_token);

  insert into public.user_wallets (user_id, balance)
  values (v_uid, 0)
  on conflict (user_id) do nothing;

  return jsonb_build_object(
    'worldId', v_world.id,
    'worldName', v_world.name,
    'inviteToken', v_token
  );
end;
$$;

create or replace function public.preview_invite(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_token text := btrim(coalesce(p_token, ''));
  v_invite public.world_invites%rowtype;
  v_world public.worlds%rowtype;
  v_uid uuid := auth.uid();
  v_member_world uuid;
begin
  if char_length(v_token) < 32 then
    return jsonb_build_object('valid', false, 'reason', 'invalid');
  end if;

  select * into v_invite
  from public.world_invites
  where token = v_token;

  if not found then
    return jsonb_build_object('valid', false, 'reason', 'invalid');
  end if;

  if v_invite.revoked_at is not null then
    return jsonb_build_object('valid', false, 'reason', 'revoked');
  end if;

  select * into v_world from public.worlds where id = v_invite.world_id;
  if not found then
    return jsonb_build_object('valid', false, 'reason', 'invalid');
  end if;

  if v_uid is not null then
    select world_id into v_member_world
    from public.world_members
    where user_id = v_uid;
  end if;

  return jsonb_build_object(
    'valid', true,
    'worldName', v_world.name,
    'alreadyMember', v_member_world is not null and v_member_world = v_world.id,
    'inAnotherWorld', v_member_world is not null and v_member_world <> v_world.id
  );
end;
$$;

create or replace function public.accept_invite(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_token text := btrim(coalesce(p_token, ''));
  v_invite public.world_invites%rowtype;
  v_world public.worlds%rowtype;
  v_member_world uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if not exists (select 1 from public.profiles where id = v_uid) then
    raise exception 'profile_required';
  end if;

  select * into v_invite
  from public.world_invites
  where token = v_token
  for update;

  if not found then
    raise exception 'invite_invalid';
  end if;

  if v_invite.revoked_at is not null then
    raise exception 'invite_revoked';
  end if;

  select * into v_world from public.worlds where id = v_invite.world_id;
  if not found then
    raise exception 'invite_invalid';
  end if;

  select world_id into v_member_world
  from public.world_members
  where user_id = v_uid;

  if v_member_world is not null then
    if v_member_world = v_world.id then
      return jsonb_build_object(
        'worldId', v_world.id,
        'worldName', v_world.name,
        'alreadyMember', true
      );
    end if;
    raise exception 'already_in_world';
  end if;

  begin
    insert into public.world_members (world_id, user_id)
    values (v_world.id, v_uid);
  exception
    when unique_violation then
      select world_id into v_member_world
      from public.world_members
      where user_id = v_uid;

      if v_member_world = v_world.id then
        return jsonb_build_object(
          'worldId', v_world.id,
          'worldName', v_world.name,
          'alreadyMember', true
        );
      end if;

      raise exception 'already_in_world';
  end;

  insert into public.user_wallets (user_id, balance)
  values (v_uid, 0)
  on conflict (user_id) do nothing;

  return jsonb_build_object(
    'worldId', v_world.id,
    'worldName', v_world.name,
    'alreadyMember', false
  );
end;
$$;

create or replace function public.get_world_invite()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_world_id uuid;
  v_token text;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  v_world_id := public.current_world_id();
  if v_world_id is null then
    raise exception 'no_world';
  end if;

  select token into v_token
  from public.world_invites
  where world_id = v_world_id
    and revoked_at is null;

  if v_token is null then
    v_token := public.new_invite_token();
    insert into public.world_invites (world_id, token)
    values (v_world_id, v_token);
  end if;

  return jsonb_build_object('token', v_token);
end;
$$;

create or replace function public.rotate_world_invite()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_world_id uuid;
  v_token text;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  v_world_id := public.current_world_id();
  if v_world_id is null then
    raise exception 'no_world';
  end if;

  update public.world_invites
  set revoked_at = now()
  where world_id = v_world_id
    and revoked_at is null;

  v_token := public.new_invite_token();
  insert into public.world_invites (world_id, token)
  values (v_world_id, v_token);

  return jsonb_build_object('token', v_token);
end;
$$;

create or replace function public.get_bootstrap()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_world_id uuid;
  v_world_name text;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_profile from public.profiles where id = v_uid;
  v_world_id := public.current_world_id();

  if v_world_id is not null then
    select name into v_world_name from public.worlds where id = v_world_id;
  end if;

  return jsonb_build_object(
    'profile', case
      when v_profile.id is null then null
      else jsonb_build_object(
        'id', v_profile.id,
        'nickname', v_profile.nickname,
        'avatarKey', v_profile.avatar_key,
        'createdAt', v_profile.created_at
      )
    end,
    'worldId', v_world_id,
    'worldName', v_world_name
  );
end;
$$;

create or replace function public.get_meadow_state()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_world_id uuid;
  v_world public.worlds%rowtype;
  v_balance integer := 0;
  v_members jsonb;
  v_logs jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  v_world_id := public.current_world_id();
  if v_world_id is null then
    raise exception 'no_world';
  end if;

  update public.world_members
  set last_seen_at = now()
  where world_id = v_world_id
    and user_id = v_uid;

  select * into v_world from public.worlds where id = v_world_id;
  select coalesce(balance, 0) into v_balance
  from public.user_wallets
  where user_id = v_uid;

  select coalesce(jsonb_agg(member_row order by member_row ->> 'joinedAt'), '[]'::jsonb)
  into v_members
  from (
    select jsonb_build_object(
      'userId', m.user_id,
      'nickname', p.nickname,
      'avatarKey', p.avatar_key,
      'joinedAt', m.joined_at,
      'lastSeenAt', m.last_seen_at,
      'latestLogAt', (
        select max(l.created_at)
        from public.kindness_logs l
        where l.world_id = m.world_id
          and l.user_id = m.user_id
      )
    ) as member_row
    from public.world_members m
    join public.profiles p on p.id = m.user_id
    where m.world_id = v_world_id
  ) members;

  select coalesce(jsonb_agg(log_row order by log_row ->> 'createdAt'), '[]'::jsonb)
  into v_logs
  from (
    select jsonb_build_object(
      'id', l.id,
      'userId', l.user_id,
      'note', l.note,
      'createdAt', l.created_at
    ) as log_row
    from public.kindness_logs l
    where l.world_id = v_world_id
  ) logs;

  return jsonb_build_object(
    'worldId', v_world.id,
    'worldName', v_world.name,
    'seedBalance', coalesce(v_balance, 0),
    'members', v_members,
    'logs', v_logs
  );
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

  v_reward := public.seeds_for_logs_today(v_logs_today);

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

-- ---------------------------------------------------------------------------
-- Row-Level Security
-- Direct table writes stay closed. Reads are limited to the current user
-- or fellow members of the same private world.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.worlds enable row level security;
alter table public.world_members enable row level security;
alter table public.world_invites enable row level security;
alter table public.kindness_logs enable row level security;
alter table public.user_wallets enable row level security;
alter table public.seed_ledger enable row level security;

drop policy if exists profiles_select_own_or_fellow on public.profiles;
create policy profiles_select_own_or_fellow
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.shares_world_with(id));

drop policy if exists worlds_select_members on public.worlds;
create policy worlds_select_members
  on public.worlds
  for select
  to authenticated
  using (public.is_world_member(id));

drop policy if exists world_members_select_fellows on public.world_members;
create policy world_members_select_fellows
  on public.world_members
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_world_member(world_id));

drop policy if exists world_invites_select_members on public.world_invites;
create policy world_invites_select_members
  on public.world_invites
  for select
  to authenticated
  using (public.is_world_member(world_id));

drop policy if exists kindness_logs_select_members on public.kindness_logs;
create policy kindness_logs_select_members
  on public.kindness_logs
  for select
  to authenticated
  using (public.is_world_member(world_id));

drop policy if exists user_wallets_select_own on public.user_wallets;
create policy user_wallets_select_own
  on public.user_wallets
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists seed_ledger_select_own on public.seed_ledger;
create policy seed_ledger_select_own
  on public.seed_ledger
  for select
  to authenticated
  using (user_id = auth.uid());

revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.worlds from public, anon, authenticated;
revoke all on table public.world_members from public, anon, authenticated;
revoke all on table public.world_invites from public, anon, authenticated;
revoke all on table public.kindness_logs from public, anon, authenticated;
revoke all on table public.user_wallets from public, anon, authenticated;
revoke all on table public.seed_ledger from public, anon, authenticated;

grant select on table public.profiles to authenticated;
grant select on table public.worlds to authenticated;
grant select on table public.world_members to authenticated;
grant select on table public.world_invites to authenticated;
grant select on table public.kindness_logs to authenticated;
grant select on table public.user_wallets to authenticated;
grant select on table public.seed_ledger to authenticated;

revoke all on function public.is_world_member(uuid) from public, anon, authenticated;
revoke all on function public.shares_world_with(uuid) from public, anon, authenticated;
revoke all on function public.current_world_id() from public, anon, authenticated;
revoke all on function public.new_invite_token() from public, anon, authenticated;
revoke all on function public.seeds_for_logs_today(integer) from public, anon, authenticated;
revoke all on function public.utc_day_start(timestamptz) from public, anon, authenticated;
revoke all on function public.create_profile(text, text) from public, anon, authenticated;
revoke all on function public.create_world(text) from public, anon, authenticated;
revoke all on function public.preview_invite(text) from public, anon, authenticated;
revoke all on function public.accept_invite(text) from public, anon, authenticated;
revoke all on function public.get_world_invite() from public, anon, authenticated;
revoke all on function public.rotate_world_invite() from public, anon, authenticated;
revoke all on function public.get_bootstrap() from public, anon, authenticated;
revoke all on function public.get_meadow_state() from public, anon, authenticated;
revoke all on function public.log_kindness(uuid, text, uuid) from public, anon, authenticated;

grant execute on function public.is_world_member(uuid) to authenticated;
grant execute on function public.shares_world_with(uuid) to authenticated;
grant execute on function public.create_profile(text, text) to authenticated;
grant execute on function public.create_world(text) to authenticated;
grant execute on function public.preview_invite(text) to anon, authenticated;
grant execute on function public.accept_invite(text) to authenticated;
grant execute on function public.get_world_invite() to authenticated;
grant execute on function public.rotate_world_invite() to authenticated;
grant execute on function public.get_bootstrap() to authenticated;
grant execute on function public.get_meadow_state() to authenticated;
grant execute on function public.log_kindness(uuid, text, uuid) to authenticated;
