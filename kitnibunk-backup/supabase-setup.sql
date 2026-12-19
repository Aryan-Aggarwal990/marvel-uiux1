-- Run once in the Supabase SQL editor. One row per user holds their calculator data.
create table if not exists public.bunk_data (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null check (octet_length(data::text) < 100000),
  updated_at timestamptz not null default now()
);

alter table public.bunk_data enable row level security;
grant select, insert, update on public.bunk_data to authenticated;

create policy "Users read their own data" on public.bunk_data
  for select to authenticated using (auth.uid() = user_id);
create policy "Users add their own data" on public.bunk_data
  for insert to authenticated with check (auth.uid() = user_id);
create policy "Users update their own data" on public.bunk_data
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
