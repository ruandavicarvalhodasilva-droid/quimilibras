import type {
  ChemistryTopic,
  Difficulty,
  DifficultyFilter,
  LibrasMediaAsset,
} from '@/types/game'

export type PresentationDeckSource = 'chemistry' | 'libras' | 'mixed'

export type PresentationPhase = 'setup' | 'live' | 'ended'

export interface PresentationSlide {
  id: string
  kind: 'chemistry' | 'libras'
  topic: ChemistryTopic
  difficulty: Difficulty
  prompt: string
  curationPrompt?: string
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  explanation: string
  media?: LibrasMediaAsset
  concept?: string
}

export interface PresentationParticipant {
  id: string
  name: string
  /** Mapeia slideId -> índice da alternativa escolhida (0..3), evitando duplicação */
  answers: Record<string, number>
  /** Pontuação acumulada calculada deterministicamente */
  score: number
  /** Quantidade de acertos acumulada */
  correctCount: number
}

export interface RankedParticipant extends PresentationParticipant {
  position: number
}

export interface PresentationSessionState {
  phase: PresentationPhase
  deckSource: PresentationDeckSource
  difficulty: DifficultyFilter
  secondsPerQuestion: number
  currentIndex: number
  isAnswerRevealed: boolean
  isExplanationVisible: boolean
  projectorMode: boolean
  participants: PresentationParticipant[]
}
