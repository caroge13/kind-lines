-- Kind Lines Milestone 7: expanded shop catalogue and owner-only decoration deletion.
-- Run this after the Milestone 6 shop migration.
-- Safe to re-run after a failed first attempt.

insert into public.decoration_catalog (id, name, price, asset_key, scale, size_class, available)
values
  ('lavender', 'Lavender', 14, 'decorations/lavender', 0.52, 'small', true),
  ('flowers-pink', 'Pink flowers', 14, 'vegetation/flowers-pink', 0.21, 'small', true),
  ('flowers-white', 'White flowers', 14, 'vegetation/flowers-white', 0.22, 'small', true),
  ('sunflower', 'Sunflower', 16, 'decorations/sunflower', 0.50, 'small', true),
  ('mossy-rock', 'Mossy rock', 16, 'decorations/mossy-rock', 0.50, 'small', true),
  ('hydrangea', 'Hydrangea', 18, 'decorations/hydrangea', 0.58, 'medium', true),
  ('garden-signpost', 'Garden signpost', 22, 'decorations/garden-signpost', 0.66, 'medium', true),
  ('flowering-shrub', 'Flowering shrub', 26, 'decorations/flowering-shrub', 0.58, 'medium', true),
  ('garden-shrub', 'Garden shrub', 28, 'vegetation/shrub', 0.25, 'large', true),
  ('birdbath', 'Birdbath', 34, 'decorations/birdbath', 0.58, 'medium', true)
on conflict (id) do update
set
  name = excluded.name,
  price = excluded.price,
  asset_key = excluded.asset_key,
  scale = excluded.scale,
  size_class = excluded.size_class,
  available = excluded.available;

create or replace function public.delete_decorations(p_owned_ids uuid[])
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_world_id uuid;
  v_ids uuid[];
  v_id uuid;
  v_owned public.owned_decorations%rowtype;
  v_found integer := 0;
  v_balance integer;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if p_owned_ids is null or coalesce(array_length(p_owned_ids, 1), 0) = 0 then
    raise exception 'invalid_request';
  end if;

  select array_agg(distinct owned_id)
  into v_ids
  from unnest(p_owned_ids) as owned_id
  where owned_id is not null;

  if v_ids is null or coalesce(array_length(v_ids, 1), 0) = 0 then
    raise exception 'invalid_request';
  end if;

  v_world_id := public.current_world_id();
  if v_world_id is null then
    raise exception 'no_world';
  end if;

  if not public.is_world_member(v_world_id) then
    raise exception 'not_a_member';
  end if;

  foreach v_id in array v_ids
  loop
    select * into v_owned
    from public.owned_decorations
    where id = v_id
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

    v_found := v_found + 1;
  end loop;

  if v_found <> array_length(v_ids, 1) then
    raise exception 'invalid_request';
  end if;

  delete from public.owned_decorations
  where id = any (v_ids)
    and owner_id = v_uid
    and world_id = v_world_id;

  select balance into v_balance
  from public.user_wallets
  where user_id = v_uid;

  return jsonb_build_object(
    'deletedIds', to_jsonb(v_ids),
    'seedBalance', coalesce(v_balance, 0)
  );
end;
$$;

revoke all on function public.delete_decorations(uuid[]) from public, anon, authenticated;
grant execute on function public.delete_decorations(uuid[]) to authenticated;
