begin;
create extension if not exists pgtap;

select plan(7);

set local role anon;
select is_empty(
  'select * from public.activity_days',
  'anon cannot read activity days'
);
reset role;

insert into auth.users (id, email, encrypted_password)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'streak-a@example.com', ''),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'streak-b@example.com', '');

set local role authenticated;
set local "request.jwt.claim.sub" = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

insert into public.games (
  user_id, client_game_id, mode, pgn, result,
  white_name, black_name, move_count, played_at
) values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'bot', '1. e4 e5 2. Nf3 Nc6', '1-0', 'Utente', 'Bot', 4,
  '2026-06-10 21:30:00+00'
);

select isnt_empty(
  'select * from public.activity_days',
  'valid bot game records activity'
);

select results_eq(
  'select day::text from public.activity_days where user_id = auth.uid()',
  array['2026-06-10'],
  'activity day uses the Europe/Rome date'
);

select throws_ok(
  $$insert into public.activity_days (user_id, day)
    values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-06-11')$$,
  null,
  'client cannot insert activity days'
);

set local "request.jwt.claim.sub" = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
select is_empty(
  'select * from public.activity_days',
  'utente B non vede i giorni di A'
);

select throws_ok(
  $$delete from public.activity_days
    where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'$$,
  null,
  'client cannot delete activity days'
);

insert into public.games (
  user_id, client_game_id, mode, pgn, result,
  white_name, black_name, move_count
) values (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'local', '1. e4 e5', '1-0', 'Uno', 'Due', 2
);

select is_empty(
  'select * from public.activity_days',
  'local or short games do not record activity'
);

select * from finish();
rollback;
