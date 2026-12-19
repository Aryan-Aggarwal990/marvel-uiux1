-- Run once in the Supabase SQL editor.

create table if not exists public.luckychatora_photos (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  path text not null,
  caption text not null default '' check (char_length(caption) <= 200),
  created_at timestamptz not null default now()
);

alter table public.luckychatora_photos enable row level security;

-- Newer projects don't expose new tables to the site automatically.
grant select on public.luckychatora_photos to anon, authenticated;
grant insert, delete on public.luckychatora_photos to authenticated;

create policy "Anyone can view photos" on public.luckychatora_photos
  for select using (true);
create policy "Users add their own photos" on public.luckychatora_photos
  for insert to authenticated
  with check (auth.uid() = user_id and path like auth.uid()::text || '/%');
create policy "Users delete their own photos" on public.luckychatora_photos
  for delete to authenticated using (auth.uid() = user_id);

-- Public bucket: anyone can view images; 5 MB limit, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('luckychatora-photos', 'luckychatora-photos', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

create policy "Users upload to their own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'luckychatora-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users delete their own files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'luckychatora-photos' and (storage.foldername(name))[1] = auth.uid()::text);
