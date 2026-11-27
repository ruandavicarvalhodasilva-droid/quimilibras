import { handleCorsPreflight, jsonResponse } from '../_shared/cors.ts'
import { createSupabaseAdmin } from '../_shared/supabaseAdmin.ts'
import {
  generateSecureToken,
  sha256Hex,
  validateAndSanitizeNickname,
  validatePin,
} from '../_shared/security.ts'
import { emitRoomEvent } from '../_shared/realtimeBroadcast.ts'
import { checkRateLimit, getClientIp } from '../_shared/rateLimit.ts'

interface JoinRoomAtomicResult {
  ok: boolean
  code?: 'ROOM_NOT_FOUND' | 'ROOM_EXPIRED' | 'ROOM_FULL' | 'NICKNAME_TAKEN'
  error?: string
  room?: {
    id: string
    pin: string
    status: string
    game_mode: string
    difficulty: string
    timer_duration: number
    current_question_index: number
    is_answer_revealed: boolean
    is_explanation_visible: boolean
    question_started_at: string | null
    max_participants: number
    created_at: string
    expires_at: string
  }
  participant?: {
    id: string
    room_id: string
    nickname: string
    score: number
    correct_answers: number
    incorrect_answers: number
    joined_at: string
    last_seen_at: string
    connection_status: string
  }
}

Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido.' }, 405)

  const rate = checkRateLimit({
    key: `join-room:${getClientIp(req)}`,
    limit: 20,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return jsonResponse(
      { error: `Muitas tentativas de entrada. Aguarde ${rate.retryAfterSeconds}s.` },
      429,
    )
  }

  try {
    const body = await req.json().catch(() => ({}))
    const pin = validatePin(body.pin)
    if (!pin) {
      return jsonResponse({ error: 'Informe um PIN válido de 6 dígitos.' }, 400)
    }

    const { nickname, error: nickError } = validateAndSanitizeNickname(body.nickname)
    if (!nickname || nickError) {
      return jsonResponse({ error: nickError ?? 'Apelido inválido.' }, 400)
    }

    const supabase = createSupabaseAdmin()
    const participantToken = generateSecureToken(24)
    const participantTokenHash = await sha256Hex(participantToken)

    // Entrada transacional atômica com lock FOR UPDATE na sala (Migration 004)
    const { data, error: rpcError } = await supabase.rpc('join_room_atomic', {
      p_pin: pin,
      p_nickname: nickname,
      p_participant_token_hash: participantTokenHash,
    })

    if (rpcError) throw rpcError

    const result = data as JoinRoomAtomicResult | null
    if (!result) {
      return jsonResponse({ error: 'Resposta inválida ao entrar na sala.' }, 500)
    }

    if (!result.ok) {
      switch (result.code) {
        case 'ROOM_NOT_FOUND':
          return jsonResponse(
            { error: result.error ?? 'Sala não encontrada ou já encerrada.' },
            404,
          )
        case 'ROOM_EXPIRED':
          return jsonResponse({ error: result.error ?? 'Esta sala expirou.' }, 410)
        case 'ROOM_FULL':
          return jsonResponse(
            { error: result.error ?? 'A sala atingiu o limite máximo de participantes.' },
            409,
          )
        case 'NICKNAME_TAKEN':
          return jsonResponse(
            {
              error:
                result.error ??
                'Este apelido já está em uso nesta sala. Escolha outro.',
            },
            409,
          )
        default:
          return jsonResponse({ error: result.error ?? 'Não foi possível entrar na sala.' }, 400)
      }
    }

    if (!result.room || !result.participant) {
      return jsonResponse({ error: 'Dados incompletos retornados pela sala.' }, 500)
    }

    await emitRoomEvent(supabase, result.room.id, 'participant_joined', {
      participantId: result.participant.id,
      nickname: result.participant.nickname,
    })

    return jsonResponse(
      {
        room: result.room,
        participant: result.participant,
        participantToken,
      },
      201,
    )
  } catch (err) {
    console.error('join-room error:', err)
    return jsonResponse({ error: 'Erro interno ao entrar na sala.' }, 500)
  }
})
