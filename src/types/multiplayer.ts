import type { DifficultyFilter } from '@/types/game'

export type MultiplayerGameMode = 'chemistry' | 'libras' | 'mixed'

export type RoomStatus = 'lobby' | 'active' | 'ended' | 'expired'

export type ParticipantConnectionStatus = 'online' | 'reconnecting' | 'offline'

export interface MultiplayerRoom {
  id: string
  pin: string
  status: RoomStatus
  game_mode: MultiplayerGameMode
  difficulty: DifficultyFilter
  timer_duration: number
  current_question_index: number
  is_answer_revealed: boolean
  is_explanation_visible: boolean
  question_started_at: string | null
  max_participants: number
  created_at: string
  expires_at: string
}

export interface MultiplayerParticipant {
  id: string
  room_id: string
  nickname: string
  score: number
  correct_answers: number
  incorrect_answers: number
  joined_at: string
  last_seen_at: string
  connection_status: ParticipantConnectionStatus
}

export interface MultiplayerAnswer {
  id: string
  question_id: string
  selected_answer: 0 | 1 | 2 | 3
  is_correct: boolean
  points_awarded: number
  answered_at: string
}

export type MultiplayerRealtimeEventType =
  | 'participant_joined'
  | 'participant_left'
  | 'match_started'
  | 'question_changed'
  | 'answer_received'
  | 'answer_revealed'
  | 'leaderboard_updated'
  | 'match_ended'

export interface RoomEventEnvelope<T = Record<string, unknown>> {
  roomId: string
  eventType: MultiplayerRealtimeEventType
  payload: T
  timestamp: string
}

export interface CreateRoomInput {
  gameMode: MultiplayerGameMode
  difficulty: DifficultyFilter
  timerDuration: 0 | 30 | 60 | 90
  maxParticipants?: number
}

export interface CreateRoomResponse {
  room: MultiplayerRoom
  hostToken: string
  totalQuestions: number
}

export interface JoinRoomInput {
  pin: string
  nickname: string
}

export interface JoinRoomResponse {
  room: MultiplayerRoom
  participant: MultiplayerParticipant
  participantToken: string
}

export interface RoomStateQuery {
  roomId?: string
  pin?: string
  hostToken?: string
  participantToken?: string
}

export interface ParticipantQuestionAnswerState {
  selected_answer: 0 | 1 | 2 | 3
  is_correct: boolean | null
  points_awarded: number | null
}

export interface RoomStateResponse {
  role: 'host' | 'participant' | 'guest'
  currentParticipantId: string | null
  room: MultiplayerRoom
  totalQuestions: number
  currentQuestionId: string | null
  revealedCorrectIndex: 0 | 1 | 2 | 3 | null
  totalAnswersForQuestion?: number
  answerDistribution?: [number, number, number, number] | null
  participantAnswer?: ParticipantQuestionAnswerState | null
  participants: MultiplayerParticipant[]
}

export interface SubmitAnswerInput {
  roomId: string
  participantToken: string
  questionId: string
  selectedAnswer: 0 | 1 | 2 | 3
}

export interface SubmitAnswerResponse {
  answer: MultiplayerAnswer
  score: number
  correctAnswers: number
  incorrectAnswers: number
}

export type HostControlAction =
  | 'start_match'
  | 'next_question'
  | 'prev_question'
  | 'reveal_answer'
  | 'toggle_explanation'
  | 'end_room'

export interface HostControlResponse {
  room: MultiplayerRoom
  eventType: MultiplayerRealtimeEventType
  eventPayload: Record<string, unknown>
}
