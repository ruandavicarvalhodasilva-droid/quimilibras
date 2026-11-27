/**
 * Gabarito oficial no servidor para validação segura de respostas e cálculo de
 * pontuação. O navegador nunca decide se uma resposta está correta nem calcula pontos.
 */

export type ServerDifficulty = 'facil' | 'medio' | 'dificil'
export type ServerGameMode = 'chemistry' | 'libras' | 'mixed'
export type ServerDifficultyFilter = 'todas' | ServerDifficulty

export interface ServerQuestionMeta {
  id: string
  kind: 'chemistry' | 'libras'
  difficulty: ServerDifficulty
  correctIndex: 0 | 1 | 2 | 3
}

const CHEMISTRY_META: ServerQuestionMeta[] = [
  { id: 'chem-atom-1', kind: 'chemistry', difficulty: 'facil', correctIndex: 0 },
  { id: 'chem-atom-2', kind: 'chemistry', difficulty: 'medio', correctIndex: 0 },
  { id: 'chem-atom-3', kind: 'chemistry', difficulty: 'dificil', correctIndex: 0 },
  { id: 'chem-elem-1', kind: 'chemistry', difficulty: 'facil', correctIndex: 0 },
  { id: 'chem-elem-2', kind: 'chemistry', difficulty: 'medio', correctIndex: 0 },
  { id: 'chem-mol-1', kind: 'chemistry', difficulty: 'facil', correctIndex: 0 },
  { id: 'chem-mol-2', kind: 'chemistry', difficulty: 'medio', correctIndex: 0 },
  { id: 'chem-sub-1', kind: 'chemistry', difficulty: 'facil', correctIndex: 0 },
  { id: 'chem-sub-2', kind: 'chemistry', difficulty: 'dificil', correctIndex: 0 },
  { id: 'chem-bond-1', kind: 'chemistry', difficulty: 'facil', correctIndex: 0 },
  { id: 'chem-bond-2', kind: 'chemistry', difficulty: 'medio', correctIndex: 0 },
  { id: 'chem-bond-3', kind: 'chemistry', difficulty: 'dificil', correctIndex: 0 },
  { id: 'chem-trans-1', kind: 'chemistry', difficulty: 'facil', correctIndex: 0 },
  { id: 'chem-trans-2', kind: 'chemistry', difficulty: 'medio', correctIndex: 0 },
  { id: 'chem-tab-1', kind: 'chemistry', difficulty: 'facil', correctIndex: 0 },
  { id: 'chem-tab-2', kind: 'chemistry', difficulty: 'dificil', correctIndex: 0 },
]

const LIBRAS_META: ServerQuestionMeta[] = [
  { id: 'libras-1', kind: 'libras', difficulty: 'facil', correctIndex: 0 },
  { id: 'libras-2', kind: 'libras', difficulty: 'facil', correctIndex: 1 },
  { id: 'libras-3', kind: 'libras', difficulty: 'facil', correctIndex: 2 },
  { id: 'libras-4', kind: 'libras', difficulty: 'medio', correctIndex: 0 },
  { id: 'libras-5', kind: 'libras', difficulty: 'medio', correctIndex: 1 },
  { id: 'libras-6', kind: 'libras', difficulty: 'medio', correctIndex: 1 },
  { id: 'libras-7', kind: 'libras', difficulty: 'dificil', correctIndex: 2 },
  { id: 'libras-8', kind: 'libras', difficulty: 'dificil', correctIndex: 1 },
]

export const BASE_POINTS_BY_DIFFICULTY: Record<ServerDifficulty, number> = {
  facil: 100,
  medio: 150,
  dificil: 200,
}

export function buildServerDeck(
  gameMode: ServerGameMode,
  difficulty: ServerDifficultyFilter,
): ServerQuestionMeta[] {
  let combined: ServerQuestionMeta[]
  if (gameMode === 'chemistry') {
    combined = CHEMISTRY_META
  } else if (gameMode === 'libras') {
    combined = LIBRAS_META
  } else {
    combined = []
    const maxLen = Math.max(CHEMISTRY_META.length, LIBRAS_META.length)
    for (let i = 0; i < maxLen; i += 1) {
      if (CHEMISTRY_META[i]) combined.push(CHEMISTRY_META[i])
      if (LIBRAS_META[i]) combined.push(LIBRAS_META[i])
    }
  }

  if (difficulty === 'todas') return combined
  const filtered = combined.filter((q) => q.difficulty === difficulty)
  return filtered.length > 0 ? filtered : combined
}

export function calculateServerPoints(params: {
  difficulty: ServerDifficulty
  isCorrect: boolean
  timerDurationSeconds: number
  questionStartedAt: string | null
  answeredAtMs: number
}): number {
  if (!params.isCorrect) return 0

  const base = BASE_POINTS_BY_DIFFICULTY[params.difficulty]
  if (params.timerDurationSeconds <= 0 || !params.questionStartedAt) {
    return base
  }

  const startedMs = Date.parse(params.questionStartedAt)
  if (Number.isNaN(startedMs)) return base

  const elapsedSeconds = Math.max(0, (params.answeredAtMs - startedMs) / 1000)
  const remainingRatio = Math.max(
    0,
    1 - elapsedSeconds / params.timerDurationSeconds,
  )
  const speedBonus = Math.round(remainingRatio * 50)

  return base + speedBonus
}
