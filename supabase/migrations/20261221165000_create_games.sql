create table public.games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_game_id uuid not null,
  mode text not null check (mode in ('bot', 'instructor', 'local', 'import')),
  pgn text not null check (char_length(pgn) between 1 and 100000),
  result text not null check (result in ('1-0', '0-1', '1/2-1/2')),
  termination text,
  white_name text not null check (char_length(white_name) between 1 and 60),
  black_name text not null check (char_length(black_name) between 1 and 60),
  user_color text check (user_color in ('w', 'b')),
  opponent_elo integer check (opponent_elo between 0 and 4000),
  bot_level integer check (bot_level between 1 and 20),
  move_count integer not null check (move_count > 0),
  played_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, client_game_id)
);

create index games_user_played_at_idx on public.games (user_id, played_at desc);

alter table public.games enable row level security;

create policy "games_select_own"
on public.games
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "games_insert_own"
on public.games
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "games_delete_own"
on public.games
for delete
to authenticated
using ((select auth.uid()) = user_id);
