import { handleCorsPreflight, jsonResponse } from '../_shared/cors.ts'
import { createSupabaseAdmin } from '../_shared/supabaseAdmin.ts'
import { constantTimeEqual, sha256Hex } from '../_shared/security.ts'
import { buildServerDeck, calculateServerPoints } from '../_shared/questionBank.ts'
import type { ServerDifficultyFilter, ServerGameMode } from '../_shared/questionBank.ts'
import { emitRoomEvent } from '../_shared/realtimeBroadcast.ts'

Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido.' }, 405)

  try {
    const body = await req.json().catch(() => ({}))
    const roomId = typeof body.roomId === 'string' ? body.roomId : ''
    const participantToken =
      typeof body.participantToken === 'string' ? body.participantToken : ''
    const questionId = typeof body.questionId === 'string' ? body.questionId : ''
    const selectedAnswer = Number(body.selectedAnswer)

    if (
      !roomId ||
      !participantToken ||
      !questionId ||
      !Number.isInteger(selectedAnswer) ||
      selectedAnswer < 0 ||
      selectedAnswer > 3
    ) {
      return jsonResponse({ error: 'Dados da resposta inválidos.' }, 400)
    }

    const supabase = createSupabaseAdmin()

    // 1. Valida sala, expiração e estado ativo
    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .select(
        'id, status, game_mode, difficulty, timer_duration, current_question_index, is_answer_revealed, question_started_at, expires_at',
      )
      .eq('id', roomId)
      .maybeSingle()

    if (roomError) throw roomError
    if (!room) return jsonResponse({ error: 'Sala não encontrada.' }, 404)
    if (Date.parse(room.expires_at) <= Date.now()) {
      await supabase.from('rooms').update({ status: 'expired' }).eq('id', roomId)
      return jsonResponse({ error: 'Esta sala expirou.' }, 410)
    }
    if (room.status !== 'active') {
      return jsonResponse({ error: 'A partida não está ativa no momento.' }, 409)
    }
    if (room.is_answer_revealed) {
      return jsonResponse({ error: 'O prazo de resposta desta questão já foi encerrado.' }, 409)
    }

    // Valida prazo do cronômetro no servidor (com tolerância de 2s de latência de rede)
    const nowMs = Date.now()
    if (room.timer_duration > 0 && room.question_started_at) {
      const startedMs = Date.parse(room.question_started_at)
      if (!Number.isNaN(startedMs) && (nowMs - startedMs) / 1000 > room.timer_duration + 2) {
        return jsonResponse({ error: 'O tempo para responder esta questão expirou.' }, 409)
      }
    }

    // 2. Valida que questionId corresponde à questão atual no servidor
    const deck = buildServerDeck(
      room.game_mode as ServerGameMode,
      room.difficulty as ServerDifficultyFilter,
    )
    const currentQuestion = deck[room.current_question_index]
    if (!currentQuestion || currentQuestion.id !== questionId) {
      return jsonResponse({ error: 'A questão enviada não corresponde à questão atual.' }, 409)
    }

    // 3. Autentica participante pelo hash do token (impede falsificação)
    const tokenHash = await sha256Hex(participantToken)
    const { data: participant, error: pError } = await supabase
      .from('participants')
      .select('id, nickname, participant_token_hash, score, correct_answers, incorrect_answers')
      .eq('room_id', roomId)
      .eq('participant_token_hash', tokenHash)
      .maybeSingle()

    if (pError) throw pError
    if (!participant || !constantTimeEqual(tokenHash, participant.participant_token_hash)) {
      return jsonResponse({ error: 'Participante não autorizado nesta sala.' }, 403)
    }

    // 4. Valida gabarito e calcula pontuação EXCLUSIVAMENTE no servidor
    const isCorrect = selectedAnswer === currentQuestion.correctIndex
    const pointsAwarded = calculateServerPoints({
      difficulty: currentQuestion.difficulty,
      isCorrect,
      timerDurationSeconds: room.timer_duration,
      questionStartedAt: room.question_started_at,
      answeredAtMs: nowMs,
    })

    // 5. Escrita atômica via função SQL transacional (evita race condition e duplicação)
    const { data: atomicResult, error: rpcError } = await supabase.rpc(
      'record_participant_answer',
      {
        p_room_id: roomId,
        p_participant_id: participant.id,
        p_question_id: questionId,
        p_selected_answer: selectedAnswer,
        p_is_correct: isCorrect,
        p_points_awarded: pointsAwarded,
      },
    )

    if (rpcError) {
      if (rpcError.code === '23505') {
        return jsonResponse({ error: 'Você já respondeu esta questão.' }, 409)
      }
      throw rpcError
    }

    const nextScore = Number(atomicResult?.score ?? participant.score + pointsAwarded)
    const nextCorrect = Number(
      atomicResult?.correctAnswers ?? participant.correct_answers + (isCorrect ? 1 : 0),
    )
    const nextIncorrect = Number(
      atomicResult?.incorrectAnswers ??
        participant.incorrect_answers + (isCorrect ? 0 : 1),
    )

    await emitRoomEvent(supabase, roomId, 'answer_received', {
      questionId,
      participantId: participant.id,
    })

    await emitRoomEvent(supabase, roomId, 'leaderboard_updated', {
      participantId: participant.id,
      nickname: participant.nickname,
      score: nextScore,
      correctAnswers: nextCorrect,
    })

    return jsonResponse(
      {
        answer: atomicResult?.answer,
        score: nextScore,
        correctAnswers: nextCorrect,
        incorrectAnswers: nextIncorrect,
      },
      201,
    )
  } catch (err) {
    console.error('submit-answer error:', err)
    return jsonResponse({ error: 'Erro interno ao registrar resposta.' }, 500)
  }
})
