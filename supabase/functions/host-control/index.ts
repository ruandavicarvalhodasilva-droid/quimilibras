import { handleCorsPreflight, jsonResponse } from '../_shared/cors.ts'
import { createSupabaseAdmin } from '../_shared/supabaseAdmin.ts'
import { constantTimeEqual, sha256Hex } from '../_shared/security.ts'
import { buildServerDeck } from '../_shared/questionBank.ts'
import type { ServerDifficultyFilter, ServerGameMode } from '../_shared/questionBank.ts'
import { emitRoomEvent } from '../_shared/realtimeBroadcast.ts'

type HostAction =
  | 'start_match'
  | 'next_question'
  | 'prev_question'
  | 'reveal_answer'
  | 'toggle_explanation'
  | 'end_room'

Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido.' }, 405)

  try {
    const body = await req.json().catch(() => ({}))
    const roomId = typeof body.roomId === 'string' ? body.roomId : ''
    const hostToken = typeof body.hostToken === 'string' ? body.hostToken : ''
    const action = body.action as HostAction
    const expectedQuestionIndex =
      typeof body.expectedQuestionIndex === 'number' &&
      Number.isInteger(body.expectedQuestionIndex)
        ? body.expectedQuestionIndex
        : null

    if (!roomId || !hostToken || !action) {
      return jsonResponse({ error: 'Parâmetros obrigatórios ausentes.' }, 400)
    }

    const supabase = createSupabaseAdmin()

    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .select(
        'id, host_token_hash, status, game_mode, difficulty, timer_duration, current_question_index, is_answer_revealed, is_explanation_visible, expires_at',
      )
      .eq('id', roomId)
      .maybeSingle()

    if (roomError) throw roomError
    if (!room) return jsonResponse({ error: 'Sala não encontrada.' }, 404)

    // Valida autenticidade do apresentador em tempo constante
    const providedHash = await sha256Hex(hostToken)
    if (!constantTimeEqual(providedHash, room.host_token_hash)) {
      return jsonResponse({ error: 'Token de apresentador inválido.' }, 403)
    }

    // Bloqueia comandos em salas encerradas ou expiradas
    if (room.status === 'ended' || room.status === 'expired') {
      return jsonResponse({ error: 'Esta sala já foi encerrada ou expirou.' }, 409)
    }
    if (Date.parse(room.expires_at) <= Date.now()) {
      await supabase.from('rooms').update({ status: 'expired' }).eq('id', roomId)
      return jsonResponse({ error: 'Esta sala expirou.' }, 410)
    }

    // Controle otimista de concorrência contra cliques/comandos simultâneos de avanço
    if (
      expectedQuestionIndex !== null &&
      expectedQuestionIndex !== room.current_question_index
    ) {
      return jsonResponse(
        { error: 'O estado da questão já foi atualizado por outro comando.' },
        409,
      )
    }

    const deck = buildServerDeck(
      room.game_mode as ServerGameMode,
      room.difficulty as ServerDifficultyFilter,
    )

    let updates: Record<string, unknown> = {}
    let eventType:
      | 'match_started'
      | 'question_changed'
      | 'answer_revealed'
      | 'match_ended' = 'question_changed'
    let eventPayload: Record<string, unknown> = {}

    switch (action) {
      case 'start_match': {
        updates = {
          status: 'active',
          current_question_index: 0,
          is_answer_revealed: false,
          is_explanation_visible: false,
          question_started_at: new Date().toISOString(),
        }
        eventType = 'match_started'
        eventPayload = {
          currentQuestionIndex: 0,
          questionId: deck[0]?.id ?? null,
          totalQuestions: deck.length,
        }
        break
      }
      case 'next_question': {
        const nextIndex = Math.min(room.current_question_index + 1, deck.length - 1)
        updates = {
          current_question_index: nextIndex,
          is_answer_revealed: false,
          is_explanation_visible: false,
          question_started_at: new Date().toISOString(),
        }
        eventType = 'question_changed'
        eventPayload = {
          currentQuestionIndex: nextIndex,
          questionId: deck[nextIndex]?.id ?? null,
        }
        break
      }
      case 'prev_question': {
        const prevIndex = Math.max(room.current_question_index - 1, 0)
        updates = {
          current_question_index: prevIndex,
          is_answer_revealed: false,
          is_explanation_visible: false,
          question_started_at: new Date().toISOString(),
        }
        eventType = 'question_changed'
        eventPayload = {
          currentQuestionIndex: prevIndex,
          questionId: deck[prevIndex]?.id ?? null,
        }
        break
      }
      case 'reveal_answer': {
        const current = deck[room.current_question_index]
        updates = { is_answer_revealed: true }
        eventType = 'answer_revealed'
        eventPayload = {
          currentQuestionIndex: room.current_question_index,
          questionId: current?.id ?? null,
          correctIndex: current?.correctIndex ?? null,
        }
        break
      }
      case 'toggle_explanation': {
        updates = { is_explanation_visible: !room.is_explanation_visible }
        eventType = 'question_changed'
        eventPayload = {
          currentQuestionIndex: room.current_question_index,
          isExplanationVisible: !room.is_explanation_visible,
        }
        break
      }
      case 'end_room': {
        updates = { status: 'ended' }
        eventType = 'match_ended'
        eventPayload = { endedAt: new Date().toISOString() }
        break
      }
      default:
        return jsonResponse({ error: 'Ação de controle não suportada.' }, 400)
    }

    const { data: updatedRoom, error: updateError } = await supabase
      .from('rooms')
      .update(updates)
      .eq('id', roomId)
      .select(
        'id, pin, status, game_mode, difficulty, timer_duration, current_question_index, is_answer_revealed, is_explanation_visible, question_started_at, expires_at',
      )
      .single()

    if (updateError) throw updateError

    await emitRoomEvent(supabase, roomId, eventType, eventPayload)

    return jsonResponse({
      room: updatedRoom,
      eventType,
      eventPayload,
    })
  } catch (err) {
    console.error('host-control error:', err)
    return jsonResponse({ error: 'Erro interno ao controlar a sala.' }, 500)
  }
})
