import { motion } from 'motion/react'
import {
  BookOpenCheck,
  CheckCircle2,
  Clock,
  MessageCircle,
  Trophy,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { LibrasMediaFrame } from '@/components/game/LibrasMediaFrame'
import type { PresentationSlide, RankedParticipant } from '@/types/presentation'
import { formatDuration, getDifficultyLabel } from '@/utils/scoring'
import { cn } from '@/utils/cn'

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const

interface ProjectorStageProps {
  slide: PresentationSlide
  currentIndex: number
  totalSlides: number
  isAnswerRevealed: boolean
  isExplanationVisible: boolean
  projectorMode: boolean
  limitSeconds: number
  remainingSeconds: number
  elapsedSeconds: number
  isLowTime: boolean
  voteCounts: [number, number, number, number]
  topRanked: RankedParticipant[]
}

export function ProjectorStage({
  slide,
  currentIndex,
  totalSlides,
  isAnswerRevealed,
  isExplanationVisible,
  projectorMode,
  limitSeconds,
  remainingSeconds,
  elapsedSeconds,
  isLowTime,
  voteCounts,
  topRanked,
}: ProjectorStageProps) {
  const totalVotes = voteCounts.reduce((acc, n) => acc + n, 0)
  const hasVerifiedLibrasMedia =
    slide.kind === 'libras' &&
    slide.media?.status === 'verified' &&
    Boolean(slide.media.url)
  const displayedPrompt =
    slide.kind === 'libras' && !hasVerifiedLibrasMedia && slide.curationPrompt
      ? slide.curationPrompt
      : slide.prompt

  return (
    <div className="space-y-4">
      {/* Cabeçalho de projeção: progresso + cronômetro + líder atual */}
      <div className="surface-card rounded-2xl p-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant={slide.kind === 'libras' ? 'libras' : 'chemistry'}>
              {slide.kind === 'libras' ? 'Reconhecendo Libras' : 'Desafio Químico'}
            </Badge>
            <Badge variant="default">{slide.topic}</Badge>
            <Badge variant="neutral">{getDifficultyLabel(slide.difficulty)}</Badge>
            <span className="font-[var(--font-mono)] text-sm font-semibold text-slate-200">
              Questão {currentIndex + 1} de {totalSlides}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {topRanked.length > 0 && (
              <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 text-xs sm:text-sm">
                <Trophy className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="shrink-0 text-slate-300">Líder:</span>
                <strong className="max-w-[140px] truncate text-slate-50 sm:max-w-[200px]">
                  {topRanked[0].name}
                </strong>
                <span className="shrink-0 font-[var(--font-mono)] font-bold text-cyan-200">
                  {topRanked[0].score} pts
                </span>
              </div>
            )}

            <div
              role="timer"
              aria-live={isLowTime ? 'polite' : 'off'}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 font-[var(--font-mono)] text-base font-bold',
                isLowTime
                  ? 'border-rose-400/60 bg-rose-500/18 text-rose-100'
                  : 'border-white/12 bg-[#071124]/85 text-slate-100',
              )}
            >
              <Clock
                className={cn('h-4 w-4', isLowTime ? 'text-rose-400' : 'text-cyan-300')}
                aria-hidden="true"
              />
              {limitSeconds > 0
                ? formatDuration(remainingSeconds)
                : formatDuration(elapsedSeconds)}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <Progress
            value={currentIndex + 1}
            max={Math.max(totalSlides, 1)}
            label={`Progresso da apresentação: questão ${currentIndex + 1} de ${totalSlides}`}
          />
        </div>
      </div>

      {/* Palco da Questão */}
      <motion.div
        key={slide.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <Card className={cn(projectorMode ? 'p-7 sm:p-10' : 'p-6 sm:p-8')}>
          {/* Mídia em Libras quando aplicável */}
          {slide.kind === 'libras' && slide.media && (
            <div className="mb-6">
              <LibrasMediaFrame
                media={slide.media}
                conceptHint={slide.topic}
                defaultShowCaptions
                compact={!projectorMode}
              />
            </div>
          )}

          {/* Enunciado amplo para leitura no Google Meet */}
          <div className="flex items-start justify-between gap-4">
            <h1
              className={cn(
                'font-bold leading-snug text-slate-50',
                projectorMode
                  ? 'text-2xl sm:text-3xl lg:text-4xl'
                  : 'text-xl sm:text-2xl lg:text-[1.75rem]',
              )}
            >
              {displayedPrompt}
            </h1>
          </div>

          {!isAnswerRevealed && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/8 px-3.5 py-1.5 text-xs font-medium text-cyan-200 sm:text-sm">
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Envie sua alternativa (A, B, C ou D) no chat do Google Meet!
              {totalVotes > 0 && (
                <span className="ml-1 font-[var(--font-mono)] text-cyan-100">
                  • {totalVotes} resposta{totalVotes === 1 ? '' : 's'} registrada
                  {totalVotes === 1 ? '' : 's'}
                </span>
              )}
            </p>
          )}

          {/* Alternativas A–D em grade legível */}
          <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
            {slide.options.map((option, idx) => {
              const isCorrect = idx === slide.correctIndex
              const votes = voteCounts[idx]

              return (
                <div
                  key={option}
                  className={cn(
                    'flex items-center gap-4 rounded-2xl border transition-all duration-200',
                    projectorMode ? 'px-6 py-5' : 'px-4 py-4 sm:px-5',
                    isAnswerRevealed && isCorrect &&
                      'border-emerald-400 bg-emerald-500/18 text-emerald-50 shadow-lg shadow-emerald-950/40',
                    isAnswerRevealed && !isCorrect &&
                      'border-white/8 bg-[#091327]/70 text-slate-400 opacity-60',
                    !isAnswerRevealed &&
                      'border-white/14 bg-[#0B1730]/95 text-slate-100',
                  )}
                >
                  <span
                    className={cn(
                      'flex shrink-0 items-center justify-center rounded-xl border font-[var(--font-mono)] font-bold',
                      projectorMode ? 'h-12 w-12 text-lg' : 'h-10 w-10 text-base',
                      isAnswerRevealed && isCorrect
                        ? 'border-emerald-300 bg-emerald-400/25 text-emerald-100'
                        : 'border-white/15 bg-white/6 text-cyan-200',
                    )}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>

                  <span
                    className={cn(
                      'flex-1 font-medium leading-snug',
                      projectorMode
                        ? 'text-lg sm:text-xl lg:text-2xl'
                        : 'text-base sm:text-lg',
                    )}
                  >
                    {option}
                  </span>

                  <div className="flex shrink-0 items-center gap-2">
                    {votes > 0 && (
                      <span
                        className="rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 font-[var(--font-mono)] text-xs font-semibold text-cyan-100"
                        title={`${votes} participante(s) escolheu(ram) ${OPTION_LETTERS[idx]}`}
                      >
                        {votes} {votes === 1 ? 'voto' : 'votos'}
                      </span>
                    )}
                    {isAnswerRevealed && isCorrect && (
                      <CheckCircle2
                        className="h-6 w-6 text-emerald-400"
                        aria-label="Alternativa correta"
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Explicação Científica */}
          {isExplanationVisible && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              role="region"
              aria-label="Explicação científica"
              className="mt-6 rounded-2xl border border-cyan-400/35 bg-cyan-500/10 p-5 sm:p-6"
            >
              <div className="flex items-center gap-2 text-cyan-200">
                <BookOpenCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-bold uppercase tracking-wider sm:text-base">
                  Explicação Científica
                </h2>
              </div>
              <p
                className={cn(
                  'mt-2.5 leading-relaxed text-slate-100',
                  projectorMode ? 'text-lg sm:text-xl' : 'text-sm sm:text-base',
                )}
              >
                {slide.explanation}
              </p>
            </motion.div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
