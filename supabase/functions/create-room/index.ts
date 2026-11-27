import { handleCorsPreflight, jsonResponse } from '../_shared/cors.ts'
import { createSupabaseAdmin } from '../_shared/supabaseAdmin.ts'
import { generateRoomPin, generateSecureToken, sha256Hex } from '../_shared/security.ts'
import { buildServerDeck } from '../_shared/questionBank.ts'
import type { ServerDifficultyFilter, ServerGameMode } from '../_shared/questionBank.ts'
import { checkRateLimit, getClientIp } from '../_shared/rateLimit.ts'

const ALLOWED_MODES: ServerGameMode[] = ['chemistry', 'libras', 'mixed']
const ALLOWED_DIFFICULTIES: ServerDifficultyFilter[] = ['todas', 'facil', 'medio', 'dificil']
const ALLOWED_TIMERS = [0, 30, 60, 90]

Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido.' }, 405)

  const rate = checkRateLimit({
    key: `create-room:${getClientIp(req)}`,
    limit: 10,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return jsonResponse(
      { error: `Muitas tentativas. Aguarde ${rate.retryAfterSeconds}s para criar outra sala.` },
      429,
    )
  }

  try {
    const body = await req.json().catch(() => ({}))
    const gameMode: ServerGameMode = ALLOWED_MODES.includes(body.gameMode)
      ? body.gameMode
      : 'mixed'
    const difficulty: ServerDifficultyFilter = ALLOWED_DIFFICULTIES.includes(body.difficulty)
      ? body.difficulty
      : 'todas'
    const timerDuration = ALLOWED_TIMERS.includes(Number(body.timerDuration))
      ? Number(body.timerDuration)
      : 60
    const rawMaxParticipants = Number(body.maxParticipants)
    const maxParticipants =
      Number.isInteger(rawMaxParticipants) &&
      rawMaxParticipants >= 2 &&
      rawMaxParticipants <= 200
        ? rawMaxParticipants
        : 100

    const supabase = createSupabaseAdmin()

    // Gera token seguro do apresentador e armazena apenas o hash SHA-256
    const hostToken = generateSecureToken(32)
    const hostTokenHash = await sha256Hex(hostToken)

    // Tenta gerar PIN exclusivo (até 10 tentativas em caso de colisão rara)
    let createdRoom = null
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const pin = generateRoomPin()
      const { data, error } = await supabase
        .from('rooms')
        .insert({
          pin,
          host_token_hash: hostTokenHash,
          status: 'lobby',
          game_mode: gameMode,
          difficulty,
          timer_duration: timerDuration,
          max_participants: maxParticipants,
          current_question_index: 0,
        })
        .select(
          'id, pin, status, game_mode, difficulty, timer_duration, current_question_index, is_answer_revealed, is_explanation_visible, max_participants, created_at, expires_at',
        )
        .single()

      if (!error && data) {
        createdRoom = data
        break
      }

      // 23505 = colisão de PIN ativo; tenta novo PIN
      if (error && error.code !== '23505') {
        throw error
      }
    }

    if (!createdRoom) {
      return jsonResponse({ error: 'Não foi possível gerar um PIN exclusivo. Tente novamente.' }, 503)
    }

    const totalQuestions = buildServerDeck(gameMode, difficulty).length

    await supabase.from('room_events').insert({
      room_id: createdRoom.id,
      event_type: 'room_created',
      payload: { gameMode, difficulty, timerDuration, totalQuestions },
    })

    return jsonResponse(
      {
        room: createdRoom,
        hostToken,
        totalQuestions,
      },
      201,
    )
  } catch (err) {
    console.error('create-room error:', err)
    return jsonResponse({ error: 'Erro interno ao criar sala.' }, 500)
  }
})
