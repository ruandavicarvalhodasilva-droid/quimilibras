import { CHEMISTRY_QUESTIONS } from '@/data/questions'
import { LIBRAS_QUESTIONS } from '@/data/libras'
import type { DifficultyFilter } from '@/types/game'
import type {
  PresentationDeckSource,
  PresentationParticipant,
  PresentationSlide,
  RankedParticipant,
} from '@/types/presentation'
import { BASE_POINTS_BY_DIFFICULTY } from '@/utils/scoring'

export const PRESENTATION_STORAGE_KEY = 'quimilibras:presentation:v1'

export function buildPresentationDeck(
  source: PresentationDeckSource,
  difficulty: DifficultyFilter,
): PresentationSlide[] {
  const chemistrySlides: PresentationSlide[] = CHEMISTRY_QUESTIONS.map((q) => ({
    id: q.id,
    kind: 'chemistry',
    topic: q.topic,
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }))

  const librasSlides: PresentationSlide[] = LIBRAS_QUESTIONS.map((q) => ({
    id: q.id,
    kind: 'libras',
    topic: q.topic,
    difficulty: q.difficulty,
    prompt: q.prompt,
    curationPrompt: q.curationPrompt,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    media: q.media,
    concept: q.concept,
  }))

  let combined: PresentationSlide[]
  if (source === 'chemistry') {
    combined = chemistrySlides
  } else if (source === 'libras') {
    combined = librasSlides
  } else {
    // Intercala questões químicas e desafios de Libras para apresentações dinâmicas
    combined = []
    const maxLen = Math.max(chemistrySlides.length, librasSlides.length)
    for (let i = 0; i < maxLen; i += 1) {
      if (chemistrySlides[i]) combined.push(chemistrySlides[i])
      if (librasSlides[i]) combined.push(librasSlides[i])
    }
  }

  if (difficulty === 'todas') return combined
  const filtered = combined.filter((slide) => slide.difficulty === difficulty)
  return filtered.length > 0 ? filtered : combined
}

export function recalculateParticipantStats(
  participant: PresentationParticipant,
  allSlidesMap: Map<string, PresentationSlide>,
): PresentationParticipant {
  let score = 0
  let correctCount = 0

  for (const [slideId, chosenIndex] of Object.entries(participant.answers)) {
    const slide = allSlidesMap.get(slideId)
    if (!slide) continue
    if (chosenIndex === slide.correctIndex) {
      correctCount += 1
      score += BASE_POINTS_BY_DIFFICULTY[slide.difficulty]
    }
  }

  return {
    ...participant,
    score,
    correctCount,
  }
}

export function buildAllSlidesMap(): Map<string, PresentationSlide> {
  const map = new Map<string, PresentationSlide>()
  for (const slide of buildPresentationDeck('mixed', 'todas')) {
    map.set(slide.id, slide)
  }
  return map
}

export function addParticipant(
  participants: PresentationParticipant[],
  rawName: string,
): { participants: PresentationParticipant[]; error: string | null } {
  const name = rawName.trim().replace(/\s+/g, ' ')
  if (!name) {
    return { participants, error: 'Informe um nome válido para o participante.' }
  }
  if (name.length > 40) {
    return { participants, error: 'O nome deve ter no máximo 40 caracteres.' }
  }
  const exists = participants.some(
    (p) => p.name.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR'),
  )
  if (exists) {
    return { participants, error: 'Já existe um participante cadastrado com esse nome.' }
  }

  const next: PresentationParticipant = {
    id: `part-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    answers: {},
    score: 0,
    correctCount: 0,
  }

  return { participants: [...participants, next], error: null }
}

export function removeParticipant(
  participants: PresentationParticipant[],
  participantId: string,
): PresentationParticipant[] {
  return participants.filter((p) => p.id !== participantId)
}

/**
 * Registra a alternativa escolhida por um participante em uma questão específica.
 * Idempotente por slideId: evita duplicação de respostas e preserva a pontuação
 * ao avançar ou retroceder questões.
 */
export function recordParticipantAnswer(
  participants: PresentationParticipant[],
  participantId: string,
  slide: PresentationSlide,
  optionIndex: 0 | 1 | 2 | 3,
  allSlidesMap: Map<string, PresentationSlide>,
): PresentationParticipant[] {
  return participants.map((participant) => {
    if (participant.id !== participantId) return participant
    const updatedAnswers = {
      ...participant.answers,
      [slide.id]: optionIndex,
    }
    return recalculateParticipantStats(
      { ...participant, answers: updatedAnswers },
      allSlidesMap,
    )
  })
}

export function clearParticipantAnswerForSlide(
  participants: PresentationParticipant[],
  participantId: string,
  slideId: string,
  allSlidesMap: Map<string, PresentationSlide>,
): PresentationParticipant[] {
  return participants.map((participant) => {
    if (participant.id !== participantId) return participant
    if (!(slideId in participant.answers)) return participant
    const rest = { ...participant.answers }
    delete rest[slideId]
    return recalculateParticipantStats(
      { ...participant, answers: rest },
      allSlidesMap,
    )
  })
}

export function resetParticipantsScores(
  participants: PresentationParticipant[],
): PresentationParticipant[] {
  return participants.map((p) => ({
    ...p,
    answers: {},
    score: 0,
    correctCount: 0,
  }))
}

export function getRankedParticipants(
  participants: PresentationParticipant[],
): RankedParticipant[] {
  const sorted = [...participants].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount
    return a.name.localeCompare(b.name, 'pt-BR')
  })

  return sorted.map((p, index) => ({
    ...p,
    position: index + 1,
  }))
}

export function getOptionVoteCounts(
  participants: PresentationParticipant[],
  slideId: string,
): [number, number, number, number] {
  const counts: [number, number, number, number] = [0, 0, 0, 0]
  for (const participant of participants) {
    const chosen = participant.answers[slideId]
    if (chosen !== undefined && chosen >= 0 && chosen <= 3) {
      counts[chosen] += 1
    }
  }
  return counts
}
