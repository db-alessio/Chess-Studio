begin;
create extension if not exists pgtap;

select plan(7);

set local role anon;
select is_empty(
  'select * from public.games',
  'anon cannot read games'
);
select throws_ok(
  $$insert into public.games (
    user_id, client_game_id, mode, pgn, result, white_name, black_name, move_count
  ) values (
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'local', '1. e4', '1-0', 'Bianco', 'Nero', 1
  )$$,
  null,
  'anon cannot insert games'
);
reset role;

insert into auth.users (id, email, encrypted_password)
values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com', ''),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com', '');

set local role authenticated;
set local "request.jwt.claim.sub" = '11111111-1111-1111-1111-111111111111';

insert into public.games (
  user_id, client_game_id, mode, pgn, result,
  white_name, black_name, move_count
) values (
  '11111111-1111-1111-1111-111111111111',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'local', '1. e4 e5', '1-0', 'Bianco', 'Nero', 2
);

select isnt_empty(
  'select * from public.games',
  'utente A legge le proprie partite'
);

set local "request.jwt.claim.sub" = '22222222-2222-2222-2222-222222222222';
select is_empty(
  'select * from public.games',
  'utente B non vede le partite di A'
);

delete from public.games where user_id = '11111111-1111-1111-1111-111111111111';
select is_empty(
  'select * from public.games',
  'utente B non cancella le partite di A'
);

select throws_ok(
  $$insert into public.games (
    user_id, client_game_id, mode, pgn, result, white_name, black_name, move_count
  ) values (
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'local', '1. e4', '1-0', 'Bianco', 'Nero', 1
  )$$,
  null,
  'insert con user_id altrui fallisce'
);

set local "request.jwt.claim.sub" = '11111111-1111-1111-1111-111111111111';
select throws_ok(
  $$insert into public.games (
    user_id, client_game_id, mode, pgn, result, white_name, black_name, move_count
  ) values (
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'local', '1. e4', '1-0', 'Bianco', 'Nero', 1
  )$$,
  '23505',
  'stesso client_game_id viola unicita'
);

select * from finish();
rollback;
