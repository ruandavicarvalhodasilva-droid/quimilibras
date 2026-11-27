export type GameMode = 'libras' | 'chemistry' | 'inclusive'

export type Difficulty = 'facil' | 'medio' | 'dificil'

export type DifficultyFilter = 'todas' | Difficulty

export type ChemistryTopic =
  | 'Átomos'
  | 'Elementos químicos'
  | 'Moléculas'
  | 'Substâncias'
  | 'Ligações químicas'
  | 'Transformações químicas'
  | 'Tabela periódica'

export type LibrasMediaStatus = 'pending_validation' | 'verified'

export type LibrasMediaType = 'video' | 'image'

export type LibrasCurationStatus =
  | 'pending_research'
  | 'pending_permission'
  | 'pending_linguistic_validation'
  | 'approved'
  | 'rejected'

export type LibrasCurationMediaType =
  | 'sinal-termo'
  | 'explicacao-conceitual'
  | 'datilologia'
  | 'pendente'

export interface LibrasVideoMetadata {
  concept: string
  videoUrl: string | null
  sourceInstitution: string
  creator: string | null
  license: string | null
  licenseEvidence: string | null
  linguisticValidation: string
  validatedBy: string | null
  regionalVariation: string | null
  mediaType: LibrasCurationMediaType
  attribution: string
  status: LibrasCurationStatus
}

export type SignDocumentationStatus =
  | 'documented_in_glossary'
  | 'regional_or_contextual'
  | 'pending_research'

export interface LibrasMediaAsset {
  status: LibrasMediaStatus
  type: LibrasMediaType
  url: string | null
  caption: string
  sourceReference: string
  sourceUrl?: string
  licenseInfo?: string
  /** Uso interno de curadoria — nunca exibido na interface do participante */
  validationNote: string
  signDocumentationStatus?: SignDocumentationStatus
  regionalVariationNote?: string
  linguisticContext?: string
  /** Metadados estruturados de curadoria, direitos autorais e validação linguística */
  curation?: LibrasVideoMetadata
}

export function isLibrasMediaApproved(media: LibrasMediaAsset): boolean {
  if (media.curation) {
    return (
      media.curation.status === 'approved' &&
      Boolean(media.curation.videoUrl) &&
      Boolean(media.curation.licenseEvidence) &&
      Boolean(media.curation.validatedBy)
    )
  }
  return media.status === 'verified' && Boolean(media.url)
}

export function isLibrasMediaConsultableOnly(media: LibrasMediaAsset): boolean {
  if (!media.curation) return false
  return (
    media.curation.status === 'pending_linguistic_validation' &&
    Boolean(media.curation.videoUrl) &&
    Boolean(media.curation.licenseEvidence)
  )
}

export interface ChemistryQuestion {
  id: string
  topic: ChemistryTopic
  difficulty: Difficulty
  prompt: string
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  explanation: string
}

export interface LibrasQuestion {
  id: string
  concept: string
  topic: ChemistryTopic
  difficulty: Difficulty
  /** Enunciado usado exclusivamente quando há mídia validada disponível */
  prompt: string
  /** Enunciado contextual usado enquanto a demonstração em Libras está em curadoria */
  curationPrompt: string
  media: LibrasMediaAsset
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  explanation: string
}

export type MolecularVisualId =
  | 'atom'
  | 'water'
  | 'co2'
  | 'nacl'
  | 'o2'
  | 'methane'
  | 'periodic'
  | 'reaction'
  | 'acid-base'
  | 'metallic'
  | 'element-h'
  | 'substance'

export interface InclusivePair {
  id: string
  concept: string
  visualId: MolecularVisualId
  formulaOrTag: string
  matchLabel: string
  matchDetail: string
  librasMedia: LibrasMediaAsset
  explanation: string
}

export interface InclusiveRound {
  id: string
  title: string
  subtitle: string
  difficulty: Difficulty
  pairs: InclusivePair[]
}

export interface GameSettings {
  difficulty: DifficultyFilter
  secondsPerQuestion: number // 0 = sem cronômetro regressivo
  showCaptions: boolean
}

export interface AnswerReviewItem {
  id: string
  title: string
  correct: boolean
  userAnswer: string
  correctAnswer: string
  explanation: string
}

export interface SessionResult {
  id: string
  mode: GameMode
  modeLabel: string
  difficulty: DifficultyFilter
  score: number
  correctCount: number
  errorCount: number
  totalItems: number
  accuracyPercent: number
  elapsedSeconds: number
  completedAt: string
  review: AnswerReviewItem[]
}
