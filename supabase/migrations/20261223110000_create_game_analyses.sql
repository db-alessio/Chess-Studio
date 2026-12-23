create table public.game_analyses (
  game_id uuid primary key references public.games (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  version integer not null check (version > 0),
  depth integer not null check (depth > 0),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint game_analyses_data_size check (octet_length(data::text) <= 1048576)
);

create index game_analyses_user_id_idx
  on public.game_analyses (user_id);

alter table public.game_analyses enable row level security;

create policy "game_analyses_select_own"
on public.game_analyses
for select
to authenticated
using (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.games
    where games.id = game_analyses.game_id
      and games.user_id = (select auth.uid())
  )
);

create policy "game_analyses_insert_own"
on public.game_analyses
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.games
    where games.id = game_analyses.game_id
      and games.user_id = (select auth.uid())
  )
);

create policy "game_analyses_update_own"
on public.game_analyses
for update
to authenticated
using (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.games
    where games.id = game_analyses.game_id
      and games.user_id = (select auth.uid())
  )
)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.games
    where games.id = game_analyses.game_id
      and games.user_id = (select auth.uid())
  )
);

create policy "game_analyses_delete_own"
on public.game_analyses
for delete
to authenticated
using (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.games
    where games.id = game_analyses.game_id
      and games.user_id = (select auth.uid())
  )
);

