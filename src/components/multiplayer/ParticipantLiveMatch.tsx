import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  Send,
  Trophy,
  Wifi,
  WifiOff,
  XCircle,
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
import type { RoomStateResponse } from '@/types/multiplayer'
import { cn } from '@/utils/cn'

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const

interface ParticipantLiveMatchProps {
  nickname: string
  participantId: string
  roomState: RoomStateResponse
  connectionStatus: 'connecting' | 'connected' | 'reconnecting' | 'error'
  submittingAnswer: boolean
  errorMsg: string | null
  onSubmitAnswer: (questionId: string, selectedAnswer: 0 | 1 | 2 | 3) => Promise<void>
  onSync: () => void
}

export function ParticipantLiveMatch({
  nickname,
  participantId,
  roomState,
  connectionStatus,
  submittingAnswer,
  errorMsg,
  onSubmitAnswer,
  onSync,
}: ParticipantLiveMatchProps) {
  const { room, participants, totalQuestions, participantAnswer } = roomState
  const [pendingOption, setPendingOption] = useState<number | null>(null)
  const [hintVisible, setHintVisible] = useState(false)

  const deck = useMemo(
    () => buildPresentationDeck(room.game_mode, room.difficulty),
    [room.game_mode, room.difficulty],
  )
  const slide = deck[room.current_question_index] ?? deck[0]

  useEffect(() => {
    setHintVisible(false)
  }, [slide?.id])

  const myRankIndex = participants.findIndex((p) => p.id === participantId)
  const myPosition = myRankIndex >= 0 ? myRankIndex + 1 : null
  const myRow = myRankIndex >= 0 ? participants[myRankIndex] : null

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

  const alreadyAnswered = participantAnswer !== null && participantAnswer !== undefined
  const selectedAnswer = participantAnswer?.selected_answer ?? null
  const locked = alreadyAnswered || submittingAnswer || room.is_answer_revealed

  const handleChoose = async (idx: 0 | 1 | 2 | 3) => {
    if (locked) return
    setPendingOption(idx)
    try {
      await onSubmitAnswer(slide.id, idx)
    } finally {
      setPendingOption(null)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-5 sm:px-6 sm:py-8">
      {/* Cabeçalho compacto otimizado para celular */}
      <div className="surface-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-50">{nickname}</p>
            <p className="font-[var(--font-mono)] text-xs text-slate-400">
              PIN {formatPinDisplay(room.pin)} • Questão {room.current_question_index + 1}/
              {totalQuestions}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {myPosition !== null && myRow && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 font-[var(--font-mono)] text-xs font-bold text-cyan-100">
                <Trophy className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                {myPosition}º • {myRow.score} pts
              </div>
            )}

            <LiveCountdown
              timerDuration={room.timer_duration}
              questionStartedAt={room.question_started_at}
              paused={room.is_answer_revealed}
            />

            <Button
              variant="ghost"
              size="icon"
              onClick={onSync}
              aria-label="Sincronizar questão"
              className="h-10 w-10 shrink-0"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1">
            <Progress
              value={room.current_question_index + 1}
              max={Math.max(totalQuestions, 1)}
              label={`Questão ${room.current_question_index + 1} de ${totalQuestions}`}
            />
          </div>
          {connectionStatus === 'connected' ? (
            <Wifi className="h-4 w-4 shrink-0 text-emerald-400" aria-label="Conectado" />
          ) : (
            <WifiOff className="h-4 w-4 shrink-0 text-amber-300" aria-label="Reconectando" />
          )}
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

      {/* Cartão da Questão */}
      <Card className="mt-4 p-5 sm:p-6">
        {slide.kind === 'libras' && slide.media && (
          <div className="mb-4">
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
          <Badge variant={slide.kind === 'libras' ? 'libras' : 'chemistry'}>
            {slide.topic}
          </Badge>
        )}

        <h1 className="mt-3 text-lg font-bold leading-snug text-slate-50 sm:text-xl">
          {displayedPrompt}
        </h1>

        {matchedSignId && !room.is_answer_revealed && (
          <div className="mt-3">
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
                className="flex items-start gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-100 sm:text-sm"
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

        {/* Botões grandes e táteis para celular */}
        <div className="mt-5 grid gap-3">
          {slide.options.map((option, idx) => {
            const optionIdx = idx as 0 | 1 | 2 | 3
            const isSelected = selectedAnswer === optionIdx
            const isPending = pendingOption === optionIdx && submittingAnswer
            const isRevealedCorrect =
              room.is_answer_revealed && roomState.revealedCorrectIndex === optionIdx
            const isRevealedWrong =
              room.is_answer_revealed && isSelected && !isRevealedCorrect

            return (
              <button
                key={option}
                type="button"
                disabled={locked}
                aria-label={`Alternativa ${OPTION_LETTERS[idx]}: ${option}`}
                aria-pressed={isSelected}
                onClick={() => void handleChoose(optionIdx)}
                className={cn(
                  'flex min-h-[64px] w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer disabled:cursor-default active:scale-[0.99]',
                  isRevealedCorrect &&
                    'border-emerald-400 bg-emerald-500/18 text-emerald-50',
                  isRevealedWrong && 'border-rose-400 bg-rose-500/18 text-rose-50',
                  !room.is_answer_revealed &&
                    isSelected &&
                    'border-cyan-400 bg-cyan-500/18 text-white shadow-md shadow-cyan-950/40',
                  !room.is_answer_revealed &&
                    !isSelected &&
                    !locked &&
                    'border-white/14 bg-[#0B1730]/95 text-slate-100 hover:border-cyan-400/50 hover:bg-[#112244]',
                  !isSelected &&
                    !isRevealedCorrect &&
                    locked &&
                    'border-white/8 bg-[#091327]/75 text-slate-400 opacity-65',
                )}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-[var(--font-mono)] text-base font-bold',
                    isRevealedCorrect
                      ? 'border-emerald-300 bg-emerald-400/25 text-emerald-100'
                      : isRevealedWrong
                        ? 'border-rose-300 bg-rose-400/25 text-rose-100'
                        : isSelected
                          ? 'border-cyan-300 bg-cyan-400/25 text-cyan-100'
                          : 'border-white/15 bg-white/6 text-cyan-200',
                  )}
                >
                  {isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  ) : (
                    OPTION_LETTERS[idx]
                  )}
                </span>

                <span className="flex-1 text-base font-medium leading-snug">{option}</span>

                {isRevealedCorrect && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                )}
                {isRevealedWrong && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
                )}
              </button>
            )
          })}
        </div>

        {/* Status de resposta enviada (antes da revelação) */}
        {alreadyAnswered && !room.is_answer_revealed && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 flex items-center gap-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/10 p-4 text-sm text-cyan-100"
          >
            <Send className="h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
            <div>
              <p className="font-semibold">Resposta enviada com sucesso!</p>
              <p className="text-xs text-slate-300">
                Aguarde o apresentador revelar a resposta correta.
              </p>
            </div>
          </div>
        )}

        {/* Feedback após revelação */}
        {room.is_answer_revealed && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              'mt-5 rounded-2xl border p-4',
              participantAnswer?.is_correct
                ? 'border-emerald-400/40 bg-emerald-500/12'
                : 'border-rose-400/35 bg-rose-500/10',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className={cn(
                  'text-sm font-bold sm:text-base',
                  participantAnswer?.is_correct ? 'text-emerald-200' : 'text-rose-200',
                )}
              >
                {participantAnswer?.is_correct
                  ? 'Você acertou!'
                  : alreadyAnswered
                    ? 'Resposta incorreta nesta questão.'
                    : 'Você não respondeu a tempo.'}
              </p>

              {participantAnswer?.is_correct &&
                typeof participantAnswer.points_awarded === 'number' && (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/20 px-3 py-0.5 font-[var(--font-mono)] text-xs font-bold text-emerald-100">
                    +{participantAnswer.points_awarded} pts
                  </span>
                )}
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
              {slide.explanation}
            </p>

            {myPosition !== null && myRow && (
              <p className="mt-2.5 font-[var(--font-mono)] text-xs text-cyan-200">
                Sua posição atual: {myPosition}º lugar ({myRow.score} pts)
              </p>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
