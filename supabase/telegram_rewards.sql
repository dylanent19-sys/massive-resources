-- MASSIVE RESOURCES: secure rewarded-ad system
-- This is the initial schema already applied in Supabase.

create table if not exists public.telegram_reward_accounts (
  telegram_id bigint primary key references public.telegram_users(telegram_id) on delete cascade,
  points bigint not null default 0 check (points >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.telegram_ad_rewards (
  ymid text primary key,
  telegram_id bigint not null references public.telegram_users(telegram_id) on delete cascade,
  reward_type text not null check (reward_type in ('points', 'unlock')),
  points_award integer not null default 0 check (points_award >= 0),
  resource_id text,
  status text not null default 'pending' check (status in ('pending', 'credited', 'ignored')),
  event_type text,
  reward_event_type text,
  estimated_price numeric(12,7),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  rewarded_at timestamptz,
  check (
    (reward_type = 'points' and points_award > 0 and resource_id is null)
    or
    (reward_type = 'unlock' and points_award = 0 and resource_id is not null)
  )
);

create table if not exists public.telegram_resource_unlocks (
  telegram_id bigint not null references public.telegram_users(telegram_id) on delete cascade,
  resource_id text not null,
  source text not null check (source in ('ad', 'points')),
  ymid text unique,
  created_at timestamptz not null default now(),
  primary key (telegram_id, resource_id)
);

create index if not exists telegram_ad_rewards_user_idx
  on public.telegram_ad_rewards(telegram_id, created_at desc);

alter table public.telegram_reward_accounts enable row level security;
alter table public.telegram_ad_rewards enable row level security;
alter table public.telegram_resource_unlocks enable row level security;

revoke all on public.telegram_reward_accounts from anon, authenticated;
revoke all on public.telegram_ad_rewards from anon, authenticated;
revoke all on public.telegram_resource_unlocks from anon, authenticated;

grant all on public.telegram_reward_accounts to service_role;
grant all on public.telegram_ad_rewards to service_role;
grant all on public.telegram_resource_unlocks to service_role;

create or replace function public.process_monetag_reward(
  p_ymid text,
  p_event_type text,
  p_reward_event_type text,
  p_telegram_id bigint,
  p_estimated_price numeric
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  ad_record public.telegram_ad_rewards%rowtype;
begin
  if p_event_type is distinct from 'impression'
     or p_reward_event_type is distinct from 'valued'
     or p_ymid is null
     or length(p_ymid) > 200
     or p_telegram_id is null then
    return false;
  end if;

  select * into ad_record
  from public.telegram_ad_rewards
  where ymid = p_ymid
  for update;

  if not found
     or ad_record.status <> 'pending'
     or ad_record.telegram_id <> p_telegram_id
     or ad_record.expires_at < now() then
    return false;
  end if;

  update public.telegram_ad_rewards
  set status = 'credited',
      event_type = p_event_type,
      reward_event_type = p_reward_event_type,
      estimated_price = greatest(coalesce(p_estimated_price, 0), 0),
      rewarded_at = now()
  where ymid = p_ymid;

  if ad_record.reward_type = 'points' then
    insert into public.telegram_reward_accounts(telegram_id, points)
    values(ad_record.telegram_id, ad_record.points_award)
    on conflict(telegram_id) do update
    set points = public.telegram_reward_accounts.points + excluded.points,
        updated_at = now();
  else
    insert into public.telegram_resource_unlocks(telegram_id, resource_id, source, ymid)
    values(ad_record.telegram_id, ad_record.resource_id, 'ad', p_ymid)
    on conflict do nothing;
  end if;

  return true;
end;
$$;

revoke all on function public.process_monetag_reward(text,text,text,bigint,numeric)
  from public, anon, authenticated;
grant execute on function public.process_monetag_reward(text,text,text,bigint,numeric)
  to service_role;
