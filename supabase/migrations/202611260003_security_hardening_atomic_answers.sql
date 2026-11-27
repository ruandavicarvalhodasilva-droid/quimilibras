-- ============================================================================
-- QUIMILIBRAS — Migration 003: Hardening de Segurança e Escrita Atômica
-- ============================================================================
-- Correções identificadas na auditoria de segurança da Etapa 9:
-- 1. Fixar `search_path = public` em `set_rooms_updated_at()` (recomendação
--    do Supabase Database Linter).
-- 2. Criar função transacional `record_participant_answer(...)` para inserir a
--    resposta em `answers` e incrementar `participants.score` atomicamente na
--    mesma transação PostgreSQL, eliminando race conditions e inconsistências.

create or replace function public.set_rooms_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.record_participant_answer(
  p_room_id uuid,
  p_participant_id uuid,
  p_question_id text,
  p_selected_answer smallint,
  p_is_correct boolean,
  p_points_awarded integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_answer public.answers%rowtype;
  v_participant public.participants%rowtype;
begin
  insert into public.answers (
    room_id,
    participant_id,
    question_id,
    selected_answer,
    is_correct,
    points_awarded
  )
  values (
    p_room_id,
    p_participant_id,
    p_question_id,
    p_selected_answer,
    p_is_correct,
    greatest(p_points_awarded, 0)
  )
  returning * into v_answer;

  update public.participants
     set score = score + greatest(p_points_awarded, 0),
         correct_answers = correct_answers + case when p_is_correct then 1 else 0 end,
         incorrect_answers = incorrect_answers + case when p_is_correct then 0 else 1 end,
         last_seen_at = now(),
         connection_status = 'online'
   where id = p_participant_id
     and room_id = p_room_id
  returning * into v_participant;

  if not found then
    raise exception 'PARTICIPANT_NOT_FOUND';
  end if;

  return jsonb_build_object(
    'answer', jsonb_build_object(
      'id', v_answer.id,
      'question_id', v_answer.question_id,
      'selected_answer', v_answer.selected_answer,
      'is_correct', v_answer.is_correct,
      'points_awarded', v_answer.points_awarded,
      'answered_at', v_answer.answered_at
    ),
    'score', v_participant.score,
    'correctAnswers', v_participant.correct_answers,
    'incorrectAnswers', v_participant.incorrect_answers
  );
end;
$$;

-- Apenas o servidor (service_role) pode invocar esta função transacional
revoke execute on function public.record_participant_answer(uuid, uuid, text, smallint, boolean, integer)
  from public, anon, authenticated;
