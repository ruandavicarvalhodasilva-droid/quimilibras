-- ============================================================================
-- QUIMILIBRAS — Roteiro de Testes SQL no PostgreSQL Real (Pós-Migration 004)
-- ============================================================================
-- Execute este roteiro no SQL Editor do Supabase (ou psql) APÓS aplicar a
-- Migration 004. Todos os testes rodam dentro de `begin ... rollback` para
-- não deixar dados residuais no banco.

begin;

-- 1. Verificar privilégios EXECUTE efetivos para service_role e bloqueio para anon/authenticated
do $$
begin
  assert has_function_privilege('service_role', 'public.record_participant_answer(uuid, uuid, text, smallint, boolean, integer)', 'EXECUTE'),
    'service_role precisa de EXECUTE em record_participant_answer';
  assert not has_function_privilege('anon', 'public.record_participant_answer(uuid, uuid, text, smallint, boolean, integer)', 'EXECUTE'),
    'anon NÃO pode executar record_participant_answer';
  assert not has_function_privilege('authenticated', 'public.record_participant_answer(uuid, uuid, text, smallint, boolean, integer)', 'EXECUTE'),
    'authenticated NÃO pode executar record_participant_answer';

  assert has_function_privilege('service_role', 'public.cleanup_expired_rooms(integer)', 'EXECUTE'),
    'service_role precisa de EXECUTE em cleanup_expired_rooms';
  assert not has_function_privilege('anon', 'public.cleanup_expired_rooms(integer)', 'EXECUTE'),
    'anon NÃO pode executar cleanup_expired_rooms';

  assert has_function_privilege('service_role', 'public.join_room_atomic(character, text, text)', 'EXECUTE'),
    'service_role precisa de EXECUTE em join_room_atomic';
  assert not has_function_privilege('anon', 'public.join_room_atomic(character, text, text)', 'EXECUTE'),
    'anon NÃO pode executar join_room_atomic';
end $$;

-- 2. Testar join_room_atomic: entrada válida, apelido duplicado, sala cheia, sala expirada e pontuação
do $$
declare
  v_room_id uuid;
  v_res1 jsonb;
  v_res_dup jsonb;
  v_res2 jsonb;
  v_res_full jsonb;
  v_res_exp jsonb;
  v_ans_res jsonb;
  v_p1_id uuid;
begin
  -- Cria sala com max_participants = 2
  insert into public.rooms (pin, host_token_hash, status, max_participants)
  values ('999901', repeat('a', 64), 'lobby', 2)
  returning id into v_room_id;

  -- Vaga 1/2 -> sucesso
  v_res1 := public.join_room_atomic('999901', 'Ana', repeat('1', 64));
  assert (v_res1 ->> 'ok')::boolean = true, 'Entrada 1 deveria ter sucesso';
  v_p1_id := (v_res1 -> 'participant' ->> 'id')::uuid;

  -- Apelido duplicado (case-insensitive) -> NICKNAME_TAKEN
  v_res_dup := public.join_room_atomic('999901', 'ana', repeat('2', 64));
  assert (v_res_dup ->> 'ok')::boolean = false and (v_res_dup ->> 'code') = 'NICKNAME_TAKEN',
    'Apelido duplicado deveria retornar NICKNAME_TAKEN';

  -- Vaga 2/2 -> sucesso
  v_res2 := public.join_room_atomic('999901', 'Bruno', repeat('3', 64));
  assert (v_res2 ->> 'ok')::boolean = true, 'Entrada 2 deveria ter sucesso';

  -- Vaga 3/2 (sala cheia) -> ROOM_FULL
  v_res_full := public.join_room_atomic('999901', 'Carla', repeat('4', 64));
  assert (v_res_full ->> 'ok')::boolean = false and (v_res_full ->> 'code') = 'ROOM_FULL',
    'Sala cheia deveria retornar ROOM_FULL';

  -- Resposta e pontuação atômica após entrada
  v_ans_res := public.record_participant_answer(v_room_id, v_p1_id, 'chem-atom-1', 0::smallint, true, 125);
  assert (v_ans_res ->> 'score')::integer = 125 and (v_ans_res ->> 'correctAnswers')::integer = 1,
    'Pontuação atômica incorreta';

  -- Sala expirada -> ROOM_EXPIRED
  insert into public.rooms (pin, host_token_hash, status, max_participants, expires_at)
  values ('999902', repeat('b', 64), 'lobby', 10, now() - interval '5 minutes');

  v_res_exp := public.join_room_atomic('999902', 'Diego', repeat('5', 64));
  assert (v_res_exp ->> 'ok')::boolean = false and (v_res_exp ->> 'code') = 'ROOM_EXPIRED',
    'Sala expirada deveria retornar ROOM_EXPIRED';
end $$;

rollback;
