import { handleCorsPreflight, jsonResponse } from '../_shared/cors.ts'
import { createSupabaseAdmin } from '../_shared/supabaseAdmin.ts'
import { constantTimeEqual, sha256Hex, validatePin } from '../_shared/security.ts'
import { buildServerDeck } from '../_shared/questionBank.ts'
import type { ServerDifficultyFilter, ServerGameMode } from '../_shared/questionBank.ts'

/**
 * Retorna o estado seguro de uma sala específica (sem nunca expor hashes de token
 * nem o gabarito antes de o apresentador revelar a resposta).
 */
Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido.' }, 405)

  try {
    const body = await req.json().catch(() => ({}))
    const roomId = typeof body.roomId === 'string' ? body.roomId : null
    const pin = validatePin(body.pin)
    const hostToken = typeof body.hostToken === 'string' ? body.hostToken : null
    const participantToken =
      typeof body.participantToken === 'string' ? body.participantToken : null

    if (!roomId && !pin) {
      return jsonResponse({ error: 'Informe roomId ou PIN da sala.' }, 400)
    }

    const supabase = createSupabaseAdmin()

    let query = supabase
      .from('rooms')
      .select(
        'id, pin, host_token_hash, status, game_mode, difficulty, timer_duration, current_question_index, is_answer_revealed, is_explanation_visible, question_started_at, max_participants, created_at, expires_at',
      )

    if (roomId) {
      query = query.eq('id', roomId)
    } else if (pin) {
      query = query.eq('pin', pin).in('status', ['lobby', 'active'])
    }

    const { data: room, error: roomError } = await query.maybeSingle()
    if (roomError) throw roomError
    if (!room) {
      return jsonResponse({ error: 'Sala não encontrada.' }, 404)
    }

    // Verifica se o chamador é o apresentador ou um participante válido desta sala
    let role: 'host' | 'participant' | 'guest' = 'guest'
    let currentParticipantId: string | null = null

    if (hostToken) {
      const hash = await sha256Hex(hostToken)
      if (constantTimeEqual(hash, room.host_token_hash)) {
        role = 'host'
      }
    }

    if (role === 'guest' && participantToken) {
      const pHash = await sha256Hex(participantToken)
      const { data: pRow } = await supabase
        .from('participants')
        .select('id, participant_token_hash')
        .eq('room_id', room.id)
        .eq('participant_token_hash', pHash)
        .maybeSingle()

      if (pRow && constantTimeEqual(pHash, pRow.participant_token_hash)) {
        role = 'participant'
        currentParticipantId = pRow.id
        await supabase
          .from('participants')
          .update({ last_seen_at: new Date().toISOString(), connection_status: 'online' })
          .eq('id', pRow.id)
      }
    }

    if (role === 'guest') {
      return jsonResponse(
        { error: 'Autenticação de apresentador ou participante necessária para consultar a sala.' },
        401,
      )
    }

    // Consulta placar seguro (sem hashes)
    const { data: participants, error: pError } = await supabase
      .from('participants')
      .select(
        'id, room_id, nickname, score, correct_answers, incorrect_answers, joined_at, last_seen_at, connection_status',
      )
      .eq('room_id', room.id)
      .order('score', { ascending: false })
      .order('correct_answers', { ascending: false })
      .order('joined_at', { ascending: true })

    if (pError) throw pError

    const deck = buildServerDeck(
      room.game_mode as ServerGameMode,
      room.difficulty as ServerDifficultyFilter,
    )
    const currentQuestion = deck[room.current_question_index] ?? null

    // Só expõe a resposta correta quando o apresentador revelou a questão
    const revealedCorrectIndex =
      room.is_answer_revealed && currentQuestion ? currentQuestion.correctIndex : null

    // Resumo seguro de respostas da questão atual (via RPC SECURITY DEFINER)
    let totalAnswersForQuestion = 0
    let answerDistribution: [number, number, number, number] | null = null
    let participantAnswer: {
      selected_answer: 0 | 1 | 2 | 3
      is_correct: boolean | null
      points_awarded: number | null
    } | null = null

    if (currentQuestion) {
      const { data: summaryData } = await supabase.rpc('get_question_answer_summary', {
        p_room_id: room.id,
        p_question_id: currentQuestion.id,
        p_participant_id: role === 'participant' ? currentParticipantId : null,
      })

      if (summaryData) {
        totalAnswersForQuestion = Number(summaryData.totalAnswers ?? 0)
        if (role === 'host' || room.is_answer_revealed) {
          const dist = Array.isArray(summaryData.distribution)
            ? summaryData.distribution
            : [0, 0, 0, 0]
          answerDistribution = [
            Number(dist[0] ?? 0),
            Number(dist[1] ?? 0),
            Number(dist[2] ?? 0),
            Number(dist[3] ?? 0),
          ]
        }
        if (role === 'participant' && summaryData.myAnswer) {
          participantAnswer = {
            selected_answer: summaryData.myAnswer.selected_answer,
            is_correct: room.is_answer_revealed
              ? Boolean(summaryData.myAnswer.is_correct)
              : null,
            points_awarded: room.is_answer_revealed
              ? Number(summaryData.myAnswer.points_awarded ?? 0)
              : null,
          }
        }
      }
    }

    const { host_token_hash: _hidden, ...publicRoom } = room

    return jsonResponse({
      role,
      currentParticipantId,
      room: publicRoom,
      totalQuestions: deck.length,
      currentQuestionId: currentQuestion?.id ?? null,
      revealedCorrectIndex,
      totalAnswersForQuestion,
      answerDistribution,
      participantAnswer,
      participants: participants ?? [],
    })
  } catch (err) {
    console.error('room-state error:', err)
    return jsonResponse({ error: 'Erro interno ao consultar sala.' }, 500)
  }
})
