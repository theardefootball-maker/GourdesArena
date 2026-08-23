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