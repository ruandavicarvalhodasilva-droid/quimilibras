import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Eye,
  Flag,
  Lightbulb,
  Loader2,
  RefreshCw,
  Trophy,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { LibrasMediaFrame } from '@/components/game/LibrasMediaFrame'
import { LiveCountdown } from '@/components/multiplayer/LiveCountdown'
import { resolveExperimentalSignIdFromTexts, SIGN_HINTS } from '@/avatar/library/signHints'
import { buildPresentationDeck } from '@/utils/presentation'
import { formatPinDisplay } from '@/utils/multiplayerValidation'
import { getDifficultyLabel } from '@/utils/scoring'
import type { RoomStateResponse } from '@/types/multiplayer'
import { cn } from '@/utils/cn'

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const

interface HostLiveMatchProps {
  roomState: RoomStateResponse
  connectionStatus: 'connecting' | 'connected' | 'reconnecting' | 'error'
  actionLoading: string | null
  errorMsg: string | null
  onRevealAnswer: () => void
  onToggleExplanation: () => void
  onNextQuestion: () => void
  onEndRoom: () => void
  onSync: () => void
}

export function HostLiveMatch({
  roomState,
  connectionStatus,
  actionLoading,
  errorMsg,
  onRevealAnswer,
  onToggleExplanation,
  onNextQuestion,
  onEndRoom,
  onSync,
}: HostLiveMatchProps) {
  const { room, participants, totalQuestions } = roomState

  const deck = useMemo(
    () => buildPresentationDeck(room.game_mode, room.difficulty),
    [room.game_mode, room.difficulty],
  )
  const slide = deck[room.current_question_index] ?? deck[0]
  const isLastQuestion = room.current_question_index >= totalQuestions - 1
  const totalAnswers = roomState.totalAnswersForQuestion ?? 0
  const distribution = roomState.answerDistribution ?? [0, 0, 0, 0]
  const [hintVisible, setHintVisible] = useState(false)

  useEffect(() => {
    setHintVisible(false)
  }, [slide?.id])

  if (!slide) return null

  const conceptCandidates = [
    slide.concept,
    slide.media?.curation?.concept,
    slide.topic,
    slide.options[slide.correctIndex],
  ]
  const matchedSignId =
    slide.kind === 'libras' ? resolveExperimentalSignIdFromTexts(...conceptCandidates) : null
  const isMediaRevealed = room.is_answer_revealed || room.is_explanation_visible

  const hasVerifiedLibrasMedia =
    slide.kind === 'libras' &&
    slide.media?.status === 'verified' &&
    Boolean(slide.media.url)
  const displayedPrompt =
    slide.kind === 'libras' && matchedSignId
      ? 'Observe o sinal em Libras executado pelo avatar 3D. Qual conceito químico está sendo representado?'
      : slide.kind === 'libras' && !hasVerifiedLibrasMedia && slide.curationPrompt
        ? slide.curationPrompt
        : slide.prompt

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Barra superior do Anfitrião */}
      <div className="surface-card rounded-2xl p-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="inclusive">PIN {formatPinDisplay(room.pin)}</Badge>
            <Badge variant={slide.kind === 'libras' ? 'libras' : 'chemistry'}>
              {slide.kind === 'libras' ? 'Reconhecendo Libras' : 'Desafio Químico'}
            </Badge>
            <Badge variant="neutral">{getDifficultyLabel(slide.difficulty)}</Badge>
            <span className="font-[var(--font-mono)] text-sm font-semibold text-slate-200">
              Questão {room.current_question_index + 1} / {totalQuestions}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 font-[var(--font-mono)] text-xs font-semibold text-cyan-100 sm:text-sm">
              <Users className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              Respostas: {totalAnswers} / {participants.length}
            </div>

            <LiveCountdown
              timerDuration={room.timer_duration}
              questionStartedAt={room.question_started_at}
              paused={room.is_answer_revealed}
            />

            {connectionStatus === 'connected' ? (
              <Badge variant="success">
                <Wifi className="h-3 w-3" aria-hidden="true" />
                Ao vivo
              </Badge>
            ) : (
              <Badge variant="warning">
                <WifiOff className="h-3 w-3" aria-hidden="true" />
                Reconectando
              </Badge>
            )}

            <Button variant="ghost" size="icon" onClick={onSync} aria-label="Sincronizar estado">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="mt-3">
          <Progress
            value={room.current_question_index + 1}
            max={Math.max(totalQuestions, 1)}
            label={`Progresso: questão ${room.current_question_index + 1} de ${totalQuestions}`}
          />
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {/* Controles do Anfitrião */}
      <div className="surface-card mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl p-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={room.is_answer_revealed ? 'secondary' : 'violet'}
            size="md"
            disabled={room.is_answer_revealed || actionLoading !== null}
            onClick={onRevealAnswer}
          >
            {actionLoading === 'reveal' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
            {room.is_answer_revealed ? 'Resposta Revelada' : 'Revelar Resposta'}
          </Button>

          <Button
            variant={room.is_explanation_visible ? 'presentation' : 'outline'}
            size="md"
            disabled={actionLoading !== null}
            onClick={onToggleExplanation}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {room.is_explanation_visible ? 'Ocultar Explicação' : 'Mostrar Explicação'}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isLastQuestion ? (
            <Button
              variant="primary"
              size="md"
              disabled={actionLoading !== null}
              onClick={onNextQuestion}
            >
              {actionLoading === 'next' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <>
                  Próxima Questão
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              disabled={actionLoading !== null}
              onClick={onEndRoom}
            >
              <Trophy className="h-4 w-4" aria-hidden="true" />
              Finalizar e Ver Pódio
            </Button>
          )}

          <Button
            variant="secondary"
            size="md"
            disabled={actionLoading !== null}
            onClick={onEndRoom}
            className="border-rose-400/35 text-rose-200 hover:bg-rose-500/15"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            Encerrar
          </Button>
        </div>
      </div>

      {/* Palco + Placar em Tempo Real */}
      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <Card className="p-6 sm:p-8">
            {slide.kind === 'libras' && slide.media && (
              <div className="mb-5">
                <LibrasMediaFrame
                  media={slide.media}
                  conceptHint={slide.concept ?? slide.topic}
                  conceptCandidates={conceptCandidates}
                  revealed={isMediaRevealed}
                  defaultShowCaptions
                  compact
                />
              </div>
            )}

            {(slide.kind !== 'libras' || room.is_answer_revealed) && (
              <Badge variant="default">{slide.topic}</Badge>
            )}
            <h1 className="mt-3 text-xl font-bold leading-snug text-slate-50 sm:text-2xl lg:text-3xl">
              {displayedPrompt}
            </h1>

            {matchedSignId && !room.is_answer_revealed && (
              <div className="mt-3.5">
                {!hintVisible ? (
                  <button
                    type="button"
                    onClick={() => setHintVisible(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
                  >
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    Ver dica
                  </button>
                ) : (
                  <div
                    role="note"
                    className="flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100 sm:text-sm"
                  >
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <div>
                      <span className="font-bold text-amber-200">Dica acessível: </span>
                      {SIGN_HINTS[matchedSignId]}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Alternativas com distribuição em tempo real */}
            <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
              {slide.options.map((option, idx) => {
                const count = distribution[idx] ?? 0
                const pct =
                  totalAnswers > 0 ? Math.round((count / totalAnswers) * 100) : 0
                const isCorrect =
                  room.is_answer_revealed && roomState.revealedCorrectIndex === idx

                return (
                  <div
                    key={option}
                    className={cn(
                      'relative overflow-hidden rounded-2xl border p-4 transition-all',
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-50'
                        : room.is_answer_revealed
                          ? 'border-white/8 bg-[#091327]/75 text-slate-400 opacity-75'
                          : 'border-white/14 bg-[#0B1730]/95 text-slate-100',
                    )}
                  >
                    {/* Barra visual discreta de distribuição de votos */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        'pointer-events-none absolute inset-y-0 left-0 transition-all duration-300',
                        isCorrect ? 'bg-emerald-400/18' : 'bg-cyan-400/10',
                      )}
                      style={{ width: `${pct}%` }}
                    />

                    <div className="relative flex items-center gap-3.5">
                      <span
                        className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-[var(--font-mono)] text-base font-bold',
                          isCorrect
                            ? 'border-emerald-300 bg-emerald-400/25 text-emerald-100'
                            : 'border-white/15 bg-white/6 text-cyan-200',
                        )}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>

                      <span className="min-w-0 flex-1 break-words text-base font-medium leading-snug">
                        {option}
                      </span>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-lg border border-white/12 bg-[#071124]/80 px-2.5 py-1 font-[var(--font-mono)] text-xs font-semibold text-cyan-200">
                          {count} ({pct}%)
                        </span>
                        {isCorrect && (
                          <CheckCircle2
                            className="h-5 w-5 text-emerald-400"
                            aria-label="Alternativa correta"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {room.is_explanation_visible && (
              <div
                role="region"
                aria-label="Explicação científica"
                className="mt-6 rounded-2xl border border-cyan-400/35 bg-cyan-500/10 p-5"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                  Explicação Científica
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-100 sm:text-base">
                  {slide.explanation}
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Placar em Tempo Real */}
        <aside className="xl:col-span-4">
          <Card className="p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-50">
                <Trophy className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                Placar ao Vivo
              </h2>
              <span className="font-[var(--font-mono)] text-xs text-slate-400">
                {participants.length} jogador{participants.length === 1 ? '' : 'es'}
              </span>
            </div>

            {participants.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">Nenhum participante na sala.</p>
            ) : (
              <ol className="mt-3 max-h-[480px] space-y-2 overflow-y-auto pr-1">
                {participants.map((p, index) => (
                  <li
                    key={p.id}
                    className={cn(
                      'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5',
                      index === 0 && p.score > 0
                        ? 'border-cyan-400/40 bg-cyan-500/12'
                        : 'border-white/10 bg-[#071124]/75',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/8 font-[var(--font-mono)] text-xs font-bold text-cyan-200">
                        {index + 1}º
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-100">
                          {p.nickname}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {p.correct_answers} {p.correct_answers === 1 ? 'acerto' : 'acertos'}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-[var(--font-mono)] text-sm font-bold text-cyan-200">
                      {p.score} pts
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </aside>
      </div>
    </div>
  )
}
