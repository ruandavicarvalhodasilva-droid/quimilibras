-- ============================================================================
-- QUIMILIBRAS — Migration 004: Permissões Explícitas de RPC e Entrada Atômica
-- ============================================================================
-- Correções da auditoria complementar pré-deploy:
-- 1. Conceder explicitamente EXECUTE para `service_role` nas RPCs existentes,
--    usando as assinaturas REAIS das Migrations 002 e 003:
--    - public.record_participant_answer(uuid, uuid, text, smallint, boolean, integer)
--    - public.cleanup_expired_rooms(integer)
-- 2. Substituir a checagem não-atômica (SELECT count + INSERT) em `join-room`
--    pela função transacional `public.join_room_atomic(...)` com lock de linha
--    `SELECT ... FOR UPDATE` em `public.rooms`, eliminando race conditions no
--    limite `max_participants`.

-- ----------------------------------------------------------------------------
-- 1. GRANT EXECUTE explícito para service_role nas RPCs existentes
-- ----------------------------------------------------------------------------
grant execute on function public.record_participant_answer(
  uuid,
  uuid,
  text,
  smallint,
  boolean,
  integer
) to service_role;

grant execute on function public.cleanup_expired_rooms(integer)
  to service_role;

-- ----------------------------------------------------------------------------
-- 2. Função transacional atômica para entrada de participantes na sala
-- ----------------------------------------------------------------------------
create or replace function public.join_room_atomic(
  p_pin char(6),
  p_nickname text,
  p_participant_token_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_participant public.participants%rowtype;
  v_current_count integer := 0;
begin
  -- Bloqueia a linha da sala ativa para serializar entradas concorrentes nesta sala
  select *
    into v_room
    from public.rooms
   where pin = p_pin
     and status in ('lobby', 'active')
   for update;

  if not found then
    return jsonb_build_object(
      'ok', false,
      'code', 'ROOM_NOT_FOUND',
      'error', 'Sala não encontrada ou já encerrada.'
    );
  end if;

  -- Verifica expiração dentro da transação (e persiste o status 'expired')
  if v_room.expires_at <= now() then
    update public.rooms
       set status = 'expired'
     where id = v_room.id;

    return jsonb_build_object(
      'ok', false,
      'code', 'ROOM_EXPIRED',
      'error', 'Esta sala expirou.'
    );
  end if;

  -- Contagem protegida pelo row lock FOR UPDATE da sala
  select count(*)
    into v_current_count
    from public.participants
   where room_id = v_room.id;

  if v_current_count >= v_room.max_participants then
    return jsonb_build_object(
      'ok', false,
      'code', 'ROOM_FULL',
      'error', 'A sala atingiu o limite máximo de participantes.'
    );
  end if;

  -- Insere o participante na mesma transação, preservando unicidade de apelido
  begin
    insert into public.participants (
      room_id,
      nickname,
      participant_token_hash,
      connection_status
    )
    values (
      v_room.id,
      p_nickname,
      p_participant_token_hash,
      'online'
    )
    returning * into v_participant;
  exception
    when unique_violation then
      return jsonb_build_object(
        'ok', false,
        'code', 'NICKNAME_TAKEN',
        'error', 'Este apelido já está em uso nesta sala. Escolha outro.'
      );
  end;

  return jsonb_build_object(
    'ok', true,
    'room', jsonb_build_object(
      'id', v_room.id,
      'pin', v_room.pin,
      'status', v_room.status,
      'game_mode', v_room.game_mode,
      'difficulty', v_room.difficulty,
      'timer_duration', v_room.timer_duration,
      'current_question_index', v_room.current_question_index,
      'is_answer_revealed', v_room.is_answer_revealed,
      'is_explanation_visible', v_room.is_explanation_visible,
      'question_started_at', v_room.question_started_at,
      'max_participants', v_room.max_participants,
      'created_at', v_room.created_at,
      'expires_at', v_room.expires_at
    ),
    'participant', jsonb_build_object(
      'id', v_participant.id,
      'room_id', v_participant.room_id,
      'nickname', v_participant.nickname,
      'score', v_participant.score,
      'correct_answers', v_participant.correct_answers,
      'incorrect_answers', v_participant.incorrect_answers,
      'joined_at', v_participant.joined_at,
      'last_seen_at', v_participant.last_seen_at,
      'connection_status', v_participant.connection_status
    )
  );
end;
$$;

revoke execute on function public.join_room_atomic(char(6), text, text)
  from public, anon, authenticated;

grant execute on function public.join_room_atomic(char(6), text, text)
  to service_role;
