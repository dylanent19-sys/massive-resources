create table if not exists public.telegram_users (
  telegram_id bigint primary key,
  username text,
  first_name text not null,
  last_name text,
  photo_url text,
  language_code text,
  is_premium boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.telegram_users enable row level security;

revoke all on table public.telegram_users from anon, authenticated;
grant all on table public.telegram_users to service_role;
