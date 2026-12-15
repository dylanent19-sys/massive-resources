create table if not exists public.telegram_favourites (
  telegram_id bigint not null references public.telegram_users(telegram_id) on delete cascade,
  resource_id text not null,
  created_at timestamptz not null default now(),
  primary key (telegram_id, resource_id)
);

create index if not exists telegram_favourites_resource_id_idx
  on public.telegram_favourites(resource_id);

alter table public.telegram_favourites enable row level security;

revoke all on table public.telegram_favourites from anon, authenticated;
grant all on table public.telegram_favourites to service_role;
