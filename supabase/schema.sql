create table if not exists public.gourdearena_state (
  key text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.gourdearena_state enable row level security;

drop policy if exists "gourdearena_state_access" on public.gourdearena_state;
create policy "gourdearena_state_access"
  on public.gourdearena_state
  for all
  to anon, authenticated
  using (true)
  with check (true);

create extension if not exists pgcrypto;

create table if not exists public.recharges (
  id uuid primary key default gen_random_uuid(),
  user_id text,
  user_name text not null,
  phone_number text not null default '',
  amount numeric(12,2) not null check (amount > 0),
  payment_method text not null,
  transaction_id text not null,
  proof_name text,
  proof_data_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  entry_fee numeric(12,2) not null check (entry_fee >= 0),
  prize numeric(12,2) not null default 0,
  game_type text not null default 'eFootball Mobile',
  room_code text not null,
  creator_id text,
  creator_username text not null,
  opponent_id text,
  opponent_username text,
  status text not null default 'open' check (status in ('open','locked','result_pending','completed')),
  winner_id text,
  messages jsonb not null default '[]'::jsonb,
  proofs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.recharges enable row level security;
alter table public.matches enable row level security;
drop policy if exists "recharges_public_access" on public.recharges;
create policy "recharges_public_access" on public.recharges for all to anon, authenticated using (true) with check (true);
drop policy if exists "matches_public_access" on public.matches;
create policy "matches_public_access" on public.matches for all to anon, authenticated using (true) with check (true);

alter table public.recharges replica identity full;
alter table public.matches replica identity full;