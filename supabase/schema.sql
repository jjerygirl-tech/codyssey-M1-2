-- PLAYLOG 보드게임 기록장: Supabase 테이블과 과제용 공개 정책
-- Supabase SQL Editor에서 실행하세요.
create table if not exists public.games (
  id bigint generated always as identity primary key,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  category text not null check (category in ('strategy','party','cooperative','deduction','abstract','card','other')),
  player_count text not null check (char_length(btrim(player_count)) between 1 and 30),
  play_minutes integer not null check (play_minutes between 1 and 999),
  status text not null default 'owned' check (status in ('owned','wishlist','played')),
  rating smallint not null default 0 check (rating between 0 and 5),
  memo text not null default '' check (char_length(memo) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.games_touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end;
$$;
drop trigger if exists games_touch_updated_at on public.games;
create trigger games_touch_updated_at before update on public.games
for each row execute function public.games_touch_updated_at();

alter table public.games enable row level security;
drop policy if exists "games anon select" on public.games;
drop policy if exists "games anon insert" on public.games;
drop policy if exists "games anon update" on public.games;
drop policy if exists "games anon delete" on public.games;
create policy "games anon select" on public.games for select to anon, authenticated using (true);
create policy "games anon insert" on public.games for insert to anon, authenticated with check (true);
create policy "games anon update" on public.games for update to anon, authenticated using (true) with check (true);
create policy "games anon delete" on public.games for delete to anon, authenticated using (true);
grant select, insert, update, delete on public.games to anon, authenticated;

insert into public.games (title, category, player_count, play_minutes, status, rating, memo)
select seed.title, seed.category, seed.player_count, seed.play_minutes, seed.status, seed.rating, seed.memo
from (values
  ('스플렌더','strategy','2–4명',30,'owned',5,'보석 토큰을 모아 개발 카드를 사는 전략 게임.'),
  ('아줄','abstract','2–4명',45,'played',4,'타일을 고르고 패턴을 완성하는 재미가 좋아요.'),
  ('더 크루','cooperative','2–5명',20,'wishlist',0,'친구들과 협력해 미션을 해결하고 싶어요.'),
  ('코드네임','party','4명 이상',15,'owned',4,'모임에서 가볍게 즐기기 좋은 추리 게임.')
) as seed(title, category, player_count, play_minutes, status, rating, memo)
where not exists (select 1 from public.games);
