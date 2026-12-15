-- MASSIVE RESOURCES: premium resource flag and points-based unlocks
-- Run after telegram_rewards.sql in the Supabase SQL Editor.

alter table public.resources
  add column if not exists requires_unlock boolean not null default false;

create or replace function public.unlock_resource_with_points(
  p_telegram_id bigint,
  p_resource_id text,
  p_cost integer default 50
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_points bigint;
  resource_exists boolean;
begin
  if p_telegram_id is null or p_resource_id is null or p_cost < 1 then
    return false;
  end if;

  select exists(
    select 1 from public.resources
    where id::text = p_resource_id
      and status = 'published'
      and requires_unlock = true
  ) into resource_exists;

  if not resource_exists then
    return false;
  end if;

  select points into current_points
  from public.telegram_reward_accounts
  where telegram_id = p_telegram_id
  for update;

  if not found or current_points < p_cost then
    return false;
  end if;

  insert into public.telegram_resource_unlocks(telegram_id,resource_id,source)
  values(p_telegram_id,p_resource_id,'points')
  on conflict(telegram_id,resource_id) do nothing;

  if not found then
    return false;
  end if;

  update public.telegram_reward_accounts
  set points = points - p_cost, updated_at = now()
  where telegram_id = p_telegram_id;

  return true;
end;
$$;

revoke all on function public.unlock_resource_with_points(bigint,text,integer)
  from public, anon, authenticated;
grant execute on function public.unlock_resource_with_points(bigint,text,integer)
  to service_role;
