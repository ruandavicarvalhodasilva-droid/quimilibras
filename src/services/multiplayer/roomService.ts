import { getSupabaseClient } from '@/lib/supabase'
import type {
  CreateRoomInput,
  CreateRoomResponse,
  HostControlAction,
  HostControlResponse,
  JoinRoomInput,
  JoinRoomResponse,
  RoomStateQuery,
  RoomStateResponse,
  SubmitAnswerInput,
  SubmitAnswerResponse,
} from '@/types/multiplayer'
import {
  isValidAnswerIndex,
  isValidPin,
  normalizePin,
  validateNickname,
} from '@/utils/multiplayerValidation'

export class MultiplayerServiceError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'MultiplayerServiceError'
    this.status = status
  }
}

async function invokeEdgeFunction<TResponse>(
  functionName: string,
  body: Record<string, unknown>,
): Promise<TResponse> {
  const client = getSupabaseClient()
  if (!client) {
    throw new MultiplayerServiceError(
      'Modo online indisponível: configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.',
      503,
    )
  }

  const { data, error } = await client.functions.invoke<TResponse>(functionName, {
    body,
  })

  if (error) {
    throw new MultiplayerServiceError(
      error.message || 'Não foi possível comunicar com o servidor do QUIMILIBRAS.',
    )
  }

  if (!data) {
    throw new MultiplayerServiceError('Resposta vazia recebida do servidor.')
  }

  return data
}

export async function createRoom(input: CreateRoomInput): Promise<CreateRoomResponse> {
  const maxParticipants =
    input.maxParticipants !== undefined
      ? Math.min(200, Math.max(2, Math.trunc(input.maxParticipants)))
      : 100

  return invokeEdgeFunction<CreateRoomResponse>('create-room', {
    gameMode: input.gameMode,
    difficulty: input.difficulty,
    timerDuration: input.timerDuration,
    maxParticipants,
  })
}

export async function joinRoom(input: JoinRoomInput): Promise<JoinRoomResponse> {
  const pin = normalizePin(input.pin)
  if (!isValidPin(pin)) {
    throw new MultiplayerServiceError('Informe um código PIN válido de 6 dígitos.', 400)
  }

  const nickCheck = validateNickname(input.nickname)
  if (!nickCheck.valid) {
    throw new MultiplayerServiceError(nickCheck.error ?? 'Apelido inválido.', 400)
  }

  return invokeEdgeFunction<JoinRoomResponse>('join-room', {
    pin,
    nickname: nickCheck.normalized,
  })
}

export async function getRoomState(query: RoomStateQuery): Promise<RoomStateResponse> {
  if (!query.roomId && !query.pin) {
    throw new MultiplayerServiceError('Informe roomId ou PIN para consultar a sala.', 400)
  }

  return invokeEdgeFunction<RoomStateResponse>('room-state', {
    roomId: query.roomId,
    pin: query.pin ? normalizePin(query.pin) : undefined,
    hostToken: query.hostToken,
    participantToken: query.participantToken,
  })
}

export async function validateParticipant(
  roomId: string,
  participantToken: string,
): Promise<{ valid: boolean; participantId: string | null; state: RoomStateResponse | null }> {
  if (!roomId || !participantToken) {
    return { valid: false, participantId: null, state: null }
  }

  const state = await getRoomState({ roomId, participantToken })
  return {
    valid: state.role === 'participant' && Boolean(state.currentParticipantId),
    participantId: state.currentParticipantId,
    state,
  }
}

export async function sendHostControl(
  roomId: string,
  hostToken: string,
  action: HostControlAction,
  expectedQuestionIndex?: number,
): Promise<HostControlResponse> {
  if (!roomId || !hostToken) {
    throw new MultiplayerServiceError('Credenciais do apresentador ausentes.', 400)
  }

  return invokeEdgeFunction<HostControlResponse>('host-control', {
    roomId,
    hostToken,
    action,
    expectedQuestionIndex,
  })
}

export async function startRoom(roomId: string, hostToken: string) {
  return sendHostControl(roomId, hostToken, 'start_match')
}

export async function nextQuestion(
  roomId: string,
  hostToken: string,
  expectedQuestionIndex?: number,
) {
  return sendHostControl(roomId, hostToken, 'next_question', expectedQuestionIndex)
}

export async function prevQuestion(
  roomId: string,
  hostToken: string,
  expectedQuestionIndex?: number,
) {
  return sendHostControl(roomId, hostToken, 'prev_question', expectedQuestionIndex)
}

export async function revealAnswer(roomId: string, hostToken: string) {
  return sendHostControl(roomId, hostToken, 'reveal_answer')
}

export async function toggleExplanation(roomId: string, hostToken: string) {
  return sendHostControl(roomId, hostToken, 'toggle_explanation')
}

export async function endRoom(roomId: string, hostToken: string) {
  return sendHostControl(roomId, hostToken, 'end_room')
}

export async function submitAnswer(
  input: SubmitAnswerInput,
): Promise<SubmitAnswerResponse> {
  if (!isValidAnswerIndex(input.selectedAnswer)) {
    throw new MultiplayerServiceError('Alternativa selecionada inválida.', 400)
  }

  return invokeEdgeFunction<SubmitAnswerResponse>('submit-answer', {
    roomId: input.roomId,
    participantToken: input.participantToken,
    questionId: input.questionId,
    selectedAnswer: input.selectedAnswer,
  })
}
