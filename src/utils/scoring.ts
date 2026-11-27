import type { Difficulty, DifficultyFilter, GameMode } from '@/types/game'

export const BASE_POINTS_BY_DIFFICULTY: Record<Difficulty, number> = {
  facil: 100,
  medio: 150,
  dificil: 200,
}

export function calculateQuestionPoints(params: {
  difficulty: Difficulty
  isCorrect: boolean
  streakAfterAnswer: number
  remainingSeconds: number
  totalSecondsPerQuestion: number
}): {
  basePoints: number
  timeBonus: number
  streakBonus: number
  total: number
} {
  if (!params.isCorrect) {
    return { basePoints: 0, timeBonus: 0, streakBonus: 0, total: 0 }
  }

  const basePoints = BASE_POINTS_BY_DIFFICULTY[params.difficulty]

  const timeBonus =
    params.totalSecondsPerQuestion > 0 && params.remainingSeconds > 0
      ? Math.round((params.remainingSeconds / params.totalSecondsPerQuestion) * 50)
      : 0

  const streakBonus =
    params.streakAfterAnswer >= 2
      ? Math.min((params.streakAfterAnswer - 1) * 25, 100)
      : 0

  return {
    basePoints,
    timeBonus,
    streakBonus,
    total: basePoints + timeBonus + streakBonus,
  }
}

export function calculateAccuracy(correctCount: number, totalItems: number): number {
  if (totalItems <= 0) return 0
  return Math.round((correctCount / totalItems) * 100)
}

export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function getDifficultyLabel(difficulty: DifficultyFilter): string {
  switch (difficulty) {
    case 'facil':
      return 'Iniciante'
    case 'medio':
      return 'Intermediário'
    case 'dificil':
      return 'Avançado'
    default:
      return 'Todos os níveis'
  }
}

export function getModeLabel(mode: GameMode): string {
  switch (mode) {
    case 'libras':
      return 'Reconhecendo Libras'
    case 'chemistry':
      return 'Desafio Químico'
    case 'inclusive':
      return 'Conexão Inclusiva'
  }
}

export function getModeRoute(mode: GameMode): string {
  switch (mode) {
    case 'libras':
      return '/jogar/libras'
    case 'chemistry':
      return '/jogar/quimica'
    case 'inclusive':
      return '/jogar/inclusiva'
  }
}
