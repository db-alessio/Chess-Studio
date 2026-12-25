begin;
create extension if not exists pgtap;

select plan(9);

insert into auth.users (id, email, encrypted_password)
values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com', ''),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com', '');

set local role authenticated;
set local "request.jwt.claim.sub" = '11111111-1111-1111-1111-111111111111';

insert into public.games (
  id, user_id, client_game_id, mode, pgn, result,
  white_name, black_name, move_count
) values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '11111111-1111-1111-1111-111111111111',
  'aaaaaaaa-0000-0000-0000-000000000001',
  'local', '1. e4 e5', '1-0', 'Bianco', 'Nero', 2
);

insert into public.game_analyses (game_id, user_id, version, depth, data)
values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '11111111-1111-1111-1111-111111111111',
  1, 12,
  '{}'::jsonb
);

select isnt_empty(
  'select * from public.game_analyses',
  'utente A legge le proprie analisi'
);

set local "request.jwt.claim.sub" = '22222222-2222-2222-2222-222222222222';

select is_empty(
  'select * from public.game_analyses',
  'utente B non legge analisi di A'
);

select throws_ok(
  $$insert into public.game_analyses (game_id, user_id, version, depth, data)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '22222222-2222-2222-2222-222222222222',
      1, 12, '{}'::jsonb
    )$$,
  null,
  'utente B non inserisce analisi per partita di A'
);

update public.game_analyses
set depth = 14
where game_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

delete from public.game_analyses
where game_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

set local "request.jwt.claim.sub" = '11111111-1111-1111-1111-111111111111';

select is(
  (select count(*) from public.game_analyses
   where game_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  1::bigint,
  'utente B non cancella analisi di A'
);

select is(
  (select depth from public.game_analyses
   where game_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  12,
  'utente B non modifica analisi di A'
);

select is(
  (select data from public.game_analyses
   where game_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  '{}'::jsonb,
  'analisi di A resta invariata dopo tentativi di B'
);

set local "request.jwt.claim.sub" = '11111111-1111-1111-1111-111111111111';

select throws_ok(
  $$insert into public.game_analyses (
    game_id, user_id, version, depth, data
  ) values (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '22222222-2222-2222-2222-222222222222',
    1, 12, '{}'::jsonb
  )$$,
  null,
  'insert con user_id altrui fallisce'
);

update public.game_analyses
set depth = 14
where game_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

select is(
  (select depth from public.game_analyses
   where game_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  14,
  'proprietario modifica la propria analisi'
);

set local role anon;
select is_empty(
  'select * from public.game_analyses',
  'anon non legge analisi'
);

select * from finish();
rollback;
