create table public.activity_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);

alter table public.activity_days enable row level security;

create policy "activity_days_select_own"
on public.activity_days
for select
to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.record_activity_day()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.mode in ('bot', 'instructor', 'online')
    and new.move_count >= 4
    and coalesce(lower(new.termination), '') not in (
      'abandoned',
      'abandon',
      'abandonment',
      'left'
    )
  then
    insert into public.activity_days (user_id, day)
    values (new.user_id, (new.played_at at time zone 'Europe/Rome')::date)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger games_record_activity_day
after insert on public.games
for each row
execute function public.record_activity_day();

insert into public.activity_days (user_id, day)
select
  user_id,
  (played_at at time zone 'Europe/Rome')::date
from public.games
where mode in ('bot', 'instructor', 'online')
  and move_count >= 4
  and coalesce(lower(termination), '') not in (
    'abandoned',
    'abandon',
    'abandonment',
    'left'
  )
on conflict do nothing;
