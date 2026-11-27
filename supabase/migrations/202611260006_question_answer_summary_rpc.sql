-- ============================================================================
-- QUIMILIBRAS — Migration 006: Resumo Seguro de Respostas por Questão
-- ============================================================================
-- Fornece ao endpoint `room-state` a contagem total de respostas, a distribuição
-- por alternativa (A..D) e a resposta do próprio participante (para reconexão
-- após F5), sem conceder SELECT direto em `public.answers` para `service_role`,
-- `anon` ou `authenticated`.

create or replace function public.get_question_answer_summary(
  p_room_id uuid,
  p_question_id text,
  p_participant_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total integer := 0;
  v_c0 integer := 0;
  v_c1 integer := 0;
  v_c2 integer := 0;
  v_c3 integer := 0;
  v_my_answer jsonb := null;
begin
  select
    count(*)::integer,
    count(*) filter (where selected_answer = 0)::integer,
    count(*) filter (where selected_answer = 1)::integer,
    count(*) filter (where selected_answer = 2)::integer,
    count(*) filter (where selected_answer = 3)::integer
    into v_total, v_c0, v_c1, v_c2, v_c3
    from public.answers
   where room_id = p_room_id
     and question_id = p_question_id;

  if p_participant_id is not null then
    select jsonb_build_object(
      'selected_answer', a.selected_answer,
      'is_correct', a.is_correct,
      'points_awarded', a.points_awarded
    )
      into v_my_answer
      from public.answers a
     where a.room_id = p_room_id
       and a.question_id = p_question_id
       and a.participant_id = p_participant_id
     limit 1;
  end if;

  return jsonb_build_object(
    'totalAnswers', v_total,
    'distribution', jsonb_build_array(v_c0, v_c1, v_c2, v_c3),
    'myAnswer', v_my_answer
  );
end;
$$;

revoke execute on function public.get_question_answer_summary(uuid, text, uuid)
  from public, anon, authenticated;

grant execute on function public.get_question_answer_summary(uuid, text, uuid)
  to service_role;
