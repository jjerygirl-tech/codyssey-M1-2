-- Boardlog tables and public assignment policies.
-- Run in the Supabase SQL Editor. Existing `games` data is left untouched.

create table if not exists public.boardlog_members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  created_at timestamptz not null default now()
);

create table if not exists public.boardlog_sessions (
  id uuid primary key default gen_random_uuid(),
  played_on date not null,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  mechanisms text[] not null check (cardinality(mechanisms) > 0),
  duration_minutes smallint not null check (duration_minutes between 1 and 999),
  participants jsonb not null default '[]'::jsonb check (jsonb_typeof(participants) = 'array' and jsonb_array_length(participants) > 0),
  rounds jsonb not null default '[]'::jsonb check (jsonb_typeof(rounds) = 'array' and jsonb_array_length(rounds) > 0),
  memo text not null default '' check (char_length(memo) <= 1000),
  play_photo_paths text[] not null default '{}',
  rulebook_paths text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.boardlog_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists boardlog_sessions_touch_updated_at on public.boardlog_sessions;
create trigger boardlog_sessions_touch_updated_at before update on public.boardlog_sessions
for each row execute function public.boardlog_touch_updated_at();

insert into public.boardlog_members (id, name) values
  ('00000000-0000-4000-8000-000000000001', '주연'),
  ('00000000-0000-4000-8000-000000000002', '선미'),
  ('00000000-0000-4000-8000-000000000003', '지영'),
  ('00000000-0000-4000-8000-000000000004', '지혜')
on conflict (id) do nothing;

alter table public.boardlog_members enable row level security;
alter table public.boardlog_sessions enable row level security;
drop policy if exists boardlog_members_public_read on public.boardlog_members;
drop policy if exists boardlog_members_public_insert on public.boardlog_members;
drop policy if exists boardlog_sessions_public_read on public.boardlog_sessions;
drop policy if exists boardlog_sessions_public_insert on public.boardlog_sessions;
drop policy if exists boardlog_sessions_public_update on public.boardlog_sessions;
drop policy if exists boardlog_sessions_public_delete on public.boardlog_sessions;
create policy boardlog_members_public_read on public.boardlog_members for select to anon, authenticated using (true);
create policy boardlog_members_public_insert on public.boardlog_members for insert to anon, authenticated with check (true);
create policy boardlog_sessions_public_read on public.boardlog_sessions for select to anon, authenticated using (true);
create policy boardlog_sessions_public_insert on public.boardlog_sessions for insert to anon, authenticated with check (true);
create policy boardlog_sessions_public_update on public.boardlog_sessions for update to anon, authenticated using (true) with check (true);
create policy boardlog_sessions_public_delete on public.boardlog_sessions for delete to anon, authenticated using (true);
grant select, insert on public.boardlog_members to anon, authenticated;
grant select, insert, update, delete on public.boardlog_sessions to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('boardlog-images', 'boardlog-images', true, 12582912, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists boardlog_images_public_read on storage.objects;
drop policy if exists boardlog_images_public_upload on storage.objects;
drop policy if exists boardlog_images_public_update on storage.objects;
drop policy if exists boardlog_images_public_delete on storage.objects;
create policy boardlog_images_public_read on storage.objects for select to anon, authenticated using (bucket_id = 'boardlog-images');
create policy boardlog_images_public_upload on storage.objects for insert to anon, authenticated with check (bucket_id = 'boardlog-images');
create policy boardlog_images_public_update on storage.objects for update to anon, authenticated using (bucket_id = 'boardlog-images') with check (bucket_id = 'boardlog-images');
create policy boardlog_images_public_delete on storage.objects for delete to anon, authenticated using (bucket_id = 'boardlog-images');
