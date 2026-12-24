-- Kind Lines Milestone 6: seed shop, owned decorations, and meadow placement.
-- Run this after the Milestone 3 migration.
-- Safe to re-run after a failed first attempt.

-- ---------------------------------------------------------------------------
-- Catalogue, slots, and owned instances
-- ---------------------------------------------------------------------------

create table if not exists public.decoration_catalog (
  id text primary key,
  name text not null,
  price integer not null,
  asset_key text not null,
  scale numeric not null,
  size_class text not null,
  available boolean not null default true,
  constraint decoration_catalog_price_positive check (price > 0),
  constraint decoration_catalog_scale_positive check (scale > 0),
  constraint decoration_catalog_size_class check (size_class in ('small', 'medium', 'large'))
);

create table if not exists public.decoration_slots (
  id text primary key,
  x numeric not null,
  y numeric not null,
  size_class text not null,
  constraint decoration_slots_size_class check (size_class in ('small', 'medium', 'large'))
);

create table if not exists public.owned_decorations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  world_id uuid not null references public.worlds (id) on delete cascade,
  item_id text not null references public.decoration_catalog (id),
  purchased_at timestamptz not null default now(),
  client_request_id uuid not null,
  slot_id text references public.decoration_slots (id),
  x numeric,
  y numeric,
  unique (owner_id, client_request_id),
  constraint owned_decorations_placement_complete check (
    (slot_id is null and x is null and y is null)
    or (slot_id is not null and x is not null and y is not null)
  )
);

create index if not exists owned_decorations_world_id_idx
  on public.owned_decorations (world_id);

create index if not exists owned_decorations_owner_id_idx
  on public.owned_decorations (owner_id);

create unique index if not exists owned_decorations_world_slot_uidx
  on public.owned_decorations (world_id, slot_id)
  where slot_id is not null;

insert into public.decoration_catalog (id, name, price, asset_key, scale, size_class, available)
values
  ('mushroom', 'Mushroom', 12, 'decorations/mushroom', 0.28, 'small', true),
  ('watering-can', 'Watering can', 18, 'decorations/watering-can', 0.20, 'small', true),
  ('potted-plant', 'Potted plant', 24, 'decorations/potted-plant', 0.20, 'medium', true),
  ('lantern', 'Garden lantern', 36, 'decorations/lantern', 0.22, 'medium', true),
  ('fence', 'Fence', 48, 'decorations/fence', 0.22, 'large', true),
  ('bench', 'Wooden bench', 60, 'decorations/bench', 0.28, 'large', true)
on conflict (id) do update
set
  name = excluded.name,
  price = excluded.price,
  asset_key = excluded.asset_key,
  scale = excluded.scale,
  size_class = excluded.size_class,
  available = excluded.available;

insert into public.decoration_slots (id, x, y, size_class)
values
  ('slot-01', 438, 742, 'small'),
  ('slot-02', 548, 900, 'small'),
  ('slot-03', 636, 848, 'small'),
  ('slot-04', 700, 592, 'small'),
  ('slot-05', 1048, 548, 'small'),
  ('slot-06', 968, 748, 'small'),
  ('slot-07', 1232, 828, 'small'),
  ('slot-08', 936, 902, 'small'),
  ('slot-09', 508, 628, 'medium'),
  ('slot-10', 596, 572, 'medium'),
  ('slot-11', 728, 918, 'medium'),
  ('slot-12', 968, 408, 'medium'),
  ('slot-13', 1076, 424, 'medium'),
  ('slot-14', 1204, 592, 'medium'),
  ('slot-15', 1124, 748, 'medium'),
  ('slot-16', 1352, 556, 'medium'),
  ('slot-17', 524, 792, 'large'),
  ('slot-18', 676, 768, 'large'),
  ('slot-19', 1196, 508, 'large'),
  ('slot-20', 1268, 648, 'large'),
  ('slot-21', 1072, 848, 'large'),
  ('slot-22', 1404, 668, 'large')
on conflict (id) do update
set
  x = excluded.x,
  y = excluded.y,
  size_class = excluded.size_class;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.decoration_size_rank(p_size text)
returns integer
language sql
immutable
as $$
  select case p_size
    when 'small' then 1
    when 'medium' then 2
    when 'large' then 3
    else 0
  end;
$$;

create or replace function public.owned_decoration_json(p_owned public.owned_decorations)
returns jsonb
language sql
stable
as $$
  select jsonb_build_object(
    'id', p_owned.id,
    'itemId', c.id,
    'name', c.name,
    'assetKey', c.asset_key,
    'scale', c.scale::float8,
    'sizeClass', c.size_class,
    'slotId', p_owned.slot_id,
    'x', p_owned.x::float8,
    'y', p_owned.y::float8,
    'purchasedAt', p_owned.purchased_at
  )
  from public.decoration_catalog c
  where c.id = p_owned.item_id;
$$;

create or replace function public.placed_decoration_json(p_owned public.owned_decorations)
returns jsonb
language sql
stable
as $$
  select jsonb_build_object(
    'id', p_owned.id,
    'itemId', c.id,
    'name', c.name,
    'assetKey', c.asset_key,
    'scale', c.scale::float8,
    'sizeClass', c.size_class,
    'ownerId', p_owned.owner_id,
    'ownerNickname', p.nickname,
    'slotId', p_owned.slot_id,
    'x', p_owned.x::float8,
    'y', p_owned.y::float8
  )
  from public.decoration_catalog c
  join public.profiles p on p.id = p_owned.owner_id
  where c.id = p_owned.item_id;
$$;

-- ---------------------------------------------------------------------------
-- Meadow state now includes shop and decoration data
-- ---------------------------------------------------------------------------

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
  v_catalog jsonb;
  v_slots jsonb;
  v_placed jsonb;
  v_inventory jsonb;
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

  select coalesce(jsonb_agg(catalog_row order by price, name), '[]'::jsonb)
  into v_catalog
  from (
    select
      c.price,
      c.name,
      jsonb_build_object(
        'id', c.id,
        'name', c.name,
        'price', c.price,
        'assetKey', c.asset_key,
        'scale', c.scale::float8,
        'sizeClass', c.size_class
      ) as catalog_row
    from public.decoration_catalog c
    where c.available
  ) catalog;

  select coalesce(jsonb_agg(slot_row order by slot_row ->> 'id'), '[]'::jsonb)
  into v_slots
  from (
    select jsonb_build_object(
      'id', s.id,
      'x', s.x::float8,
      'y', s.y::float8,
      'sizeClass', s.size_class
    ) as slot_row
    from public.decoration_slots s
  ) slots;

  select coalesce(jsonb_agg(placed_row order by placed_row ->> 'y'), '[]'::jsonb)
  into v_placed
  from (
    select public.placed_decoration_json(d) as placed_row
    from public.owned_decorations d
    where d.world_id = v_world_id
      and d.slot_id is not null
  ) placed;

  select coalesce(jsonb_agg(owned_row order by owned_row ->> 'purchasedAt' desc), '[]'::jsonb)
  into v_inventory
  from (
    select public.owned_decoration_json(d) as owned_row
    from public.owned_decorations d
    where d.world_id = v_world_id
      and d.owner_id = v_uid
  ) inventory;

  return jsonb_build_object(
    'worldId', v_world.id,
    'worldName', v_world.name,
    'seedBalance', coalesce(v_balance, 0),
    'members', v_members,
    'logs', v_logs,
    'catalog', v_catalog,
    'slots', v_slots,
    'placedDecorations', v_placed,
    'inventory', v_inventory
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Purchases and placement
-- ---------------------------------------------------------------------------

create or replace function public.purchase_decoration(
  p_item_id text,
  p_client_request_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_world_id uuid;
  v_item public.decoration_catalog%rowtype;
  v_existing public.owned_decorations%rowtype;
  v_owned public.owned_decorations%rowtype;
  v_balance integer;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if p_item_id is null or p_client_request_id is null then
    raise exception 'invalid_request';
  end if;

  v_world_id := public.current_world_id();
  if v_world_id is null then
    raise exception 'no_world';
  end if;

  if not public.is_world_member(v_world_id) then
    raise exception 'not_a_member';
  end if;

  insert into public.user_wallets (user_id, balance)
  values (v_uid, 0)
  on conflict (user_id) do nothing;

  perform 1 from public.user_wallets where user_id = v_uid for update;

  select * into v_existing
  from public.owned_decorations
  where owner_id = v_uid
    and client_request_id = p_client_request_id;

  if found then
    if v_existing.world_id <> v_world_id or v_existing.item_id <> p_item_id then
      raise exception 'invalid_request';
    end if;

    select balance into v_balance
    from public.user_wallets
    where user_id = v_uid;

    return jsonb_build_object(
      'owned', public.owned_decoration_json(v_existing),
      'seedBalance', coalesce(v_balance, 0),
      'duplicate', true
    );
  end if;

  select * into v_item
  from public.decoration_catalog
  where id = p_item_id
    and available;

  if not found then
    raise exception 'item_unavailable';
  end if;

  select balance into v_balance
  from public.user_wallets
  where user_id = v_uid;

  if coalesce(v_balance, 0) < v_item.price then
    raise exception 'insufficient_seeds';
  end if;

  update public.user_wallets
  set balance = balance - v_item.price,
      updated_at = now()
  where user_id = v_uid
  returning balance into v_balance;

  insert into public.owned_decorations (
    owner_id,
    world_id,
    item_id,
    client_request_id
  )
  values (
    v_uid,
    v_world_id,
    v_item.id,
    p_client_request_id
  )
  returning * into v_owned;

  return jsonb_build_object(
    'owned', public.owned_decoration_json(v_owned),
    'seedBalance', v_balance,
    'duplicate', false
  );
exception
  when unique_violation then
    select * into v_existing
    from public.owned_decorations
    where owner_id = v_uid
      and client_request_id = p_client_request_id;

    if not found or v_existing.world_id <> v_world_id or v_existing.item_id <> p_item_id then
      raise exception 'invalid_request';
    end if;

    select balance into v_balance
    from public.user_wallets
    where user_id = v_uid;

    return jsonb_build_object(
      'owned', public.owned_decoration_json(v_existing),
      'seedBalance', coalesce(v_balance, 0),
      'duplicate', true
    );
end;
$$;

create or replace function public.place_decoration(
  p_owned_id uuid,
  p_slot_id text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_world_id uuid;
  v_owned public.owned_decorations%rowtype;
  v_item public.decoration_catalog%rowtype;
  v_slot public.decoration_slots%rowtype;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if p_owned_id is null or p_slot_id is null then
    raise exception 'invalid_request';
  end if;

  v_world_id := public.current_world_id();
  if v_world_id is null then
    raise exception 'no_world';
  end if;

  select * into v_owned
  from public.owned_decorations
  where id = p_owned_id
  for update;

  if not found then
    raise exception 'decoration_missing';
  end if;

  if v_owned.owner_id <> v_uid then
    raise exception 'not_owner';
  end if;

  if v_owned.world_id <> v_world_id then
    raise exception 'not_a_member';
  end if;

  select * into v_item
  from public.decoration_catalog
  where id = v_owned.item_id;

  select * into v_slot
  from public.decoration_slots
  where id = p_slot_id;

  if not found then
    raise exception 'invalid_slot';
  end if;

  if public.decoration_size_rank(v_slot.size_class) < public.decoration_size_rank(v_item.size_class) then
    raise exception 'invalid_slot';
  end if;

  if exists (
    select 1
    from public.owned_decorations d
    where d.world_id = v_world_id
      and d.slot_id = p_slot_id
      and d.id <> v_owned.id
  ) then
    raise exception 'slot_occupied';
  end if;

  update public.owned_decorations
  set slot_id = v_slot.id,
      x = v_slot.x,
      y = v_slot.y
  where id = v_owned.id
  returning * into v_owned;

  return jsonb_build_object(
    'owned', public.owned_decoration_json(v_owned),
    'placed', public.placed_decoration_json(v_owned)
  );
exception
  when unique_violation then
    raise exception 'slot_occupied';
end;
$$;

create or replace function public.put_away_decoration(p_owned_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_world_id uuid;
  v_owned public.owned_decorations%rowtype;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if p_owned_id is null then
    raise exception 'invalid_request';
  end if;

  v_world_id := public.current_world_id();
  if v_world_id is null then
    raise exception 'no_world';
  end if;

  select * into v_owned
  from public.owned_decorations
  where id = p_owned_id
  for update;

  if not found then
    raise exception 'decoration_missing';
  end if;

  if v_owned.owner_id <> v_uid then
    raise exception 'not_owner';
  end if;

  if v_owned.world_id <> v_world_id then
    raise exception 'not_a_member';
  end if;

  update public.owned_decorations
  set slot_id = null,
      x = null,
      y = null
  where id = v_owned.id
  returning * into v_owned;

  return jsonb_build_object(
    'owned', public.owned_decoration_json(v_owned)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Row-Level Security
-- ---------------------------------------------------------------------------

alter table public.decoration_catalog enable row level security;
alter table public.decoration_slots enable row level security;
alter table public.owned_decorations enable row level security;

drop policy if exists decoration_catalog_select_authenticated on public.decoration_catalog;
create policy decoration_catalog_select_authenticated
  on public.decoration_catalog
  for select
  to authenticated
  using (available);

drop policy if exists decoration_slots_select_authenticated on public.decoration_slots;
create policy decoration_slots_select_authenticated
  on public.decoration_slots
  for select
  to authenticated
  using (true);

drop policy if exists owned_decorations_select_own_or_placed on public.owned_decorations;
create policy owned_decorations_select_own_or_placed
  on public.owned_decorations
  for select
  to authenticated
  using (
    owner_id = auth.uid()
    or (
      slot_id is not null
      and public.is_world_member(world_id)
    )
  );

revoke all on table public.decoration_catalog from public, anon, authenticated;
revoke all on table public.decoration_slots from public, anon, authenticated;
revoke all on table public.owned_decorations from public, anon, authenticated;

grant select on table public.decoration_catalog to authenticated;
grant select on table public.decoration_slots to authenticated;
grant select on table public.owned_decorations to authenticated;

revoke all on function public.decoration_size_rank(text) from public, anon, authenticated;
revoke all on function public.owned_decoration_json(public.owned_decorations) from public, anon, authenticated;
revoke all on function public.placed_decoration_json(public.owned_decorations) from public, anon, authenticated;
revoke all on function public.purchase_decoration(text, uuid) from public, anon, authenticated;
revoke all on function public.place_decoration(uuid, text) from public, anon, authenticated;
revoke all on function public.put_away_decoration(uuid) from public, anon, authenticated;
revoke all on function public.get_meadow_state() from public, anon, authenticated;

grant execute on function public.get_meadow_state() to authenticated;
grant execute on function public.purchase_decoration(text, uuid) to authenticated;
grant execute on function public.place_decoration(uuid, text) to authenticated;
grant execute on function public.put_away_decoration(uuid) to authenticated;
