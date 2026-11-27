import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, CheckCircle2, Hand, Link2, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { GameHud } from '@/components/game/GameHud'
import { FeedbackBanner } from '@/components/game/FeedbackBanner'
import { MolecularVisual } from '@/components/questions/MolecularVisual'
import { INCLUSIVE_ROUNDS } from '@/data/inclusive'
import {
  DEFAULT_GAME_SETTINGS,
  STORAGE_KEYS,
  readStorageJson,
  saveSessionResult,
} from '@/hooks/useLocalStorage'
import { useTimer } from '@/hooks/useTimer'
import type { AnswerReviewItem, GameSettings, InclusivePair, SessionResult } from '@/types/game'
import {
  calculateAccuracy,
  calculateQuestionPoints,
  getDifficultyLabel,
  getModeLabel,
} from '@/utils/scoring'
import { cn } from '@/utils/cn'

function reorderDeterministically<T>(items: T[], seed: number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = (i * 7 + seed * 3 + 1) % (i + 1)
    const temp = copy[i]
    copy[i] = copy[j]
    copy[j] = temp
  }
  return copy
}

export default function InclusiveGame() {
  const navigate = useNavigate()
  const settings = useMemo(
    () => readStorageJson<GameSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_GAME_SETTINGS),
    [],
  )

  const rounds = useMemo(() => {
    if (settings.difficulty === 'todas') return INCLUSIVE_ROUNDS
    const filtered = INCLUSIVE_ROUNDS.filter((r) => r.difficulty === settings.difficulty)
    return filtered.length > 0 ? filtered : INCLUSIVE_ROUNDS
  }, [settings.difficulty])

  const totalPairsAcrossRounds = useMemo(
    () => rounds.reduce((acc, r) => acc + r.pairs.length, 0),
    [rounds],
  )

  const [roundIndex, setRoundIndex] = useState(0)
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null)
  const [matchedIds, setMatchedIds] = useState<string[]>([])
  const [wrongRightId, setWrongRightId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{
    status: 'correct' | 'incorrect'
    points: number
    explanation: string
  } | null>(null)

  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [errorCount, setErrorCount] = useState(0)
  const [review, setReview] = useState<AnswerReviewItem[]>([])
  const hasSavedRef = useRef(false)

  const currentRound = rounds[roundIndex]
  const rightColumnItems = useMemo(
    () =>
      currentRound ? reorderDeterministically(currentRound.pairs, roundIndex + 1) : [],
    [currentRound, roundIndex],
  )

  const isRoundCompleted =
    Boolean(currentRound) && matchedIds.length === currentRound.pairs.length

  const { remainingSeconds, elapsedSeconds, isLowTime, resetQuestionTimer } = useTimer({
    limitSeconds: settings.secondsPerQuestion,
    isRunning: !isRoundCompleted && Boolean(currentRound),
  })

  const completedPairsBeforeRound = useMemo(
    () =>
      rounds
        .slice(0, roundIndex)
        .reduce((acc, round) => acc + round.pairs.length, 0),
    [rounds, roundIndex],
  )

  const selectedPair: InclusivePair | undefined = currentRound?.pairs.find(
    (p) => p.id === selectedLeftId,
  )

  const handleSelectRight = (rightPair: InclusivePair) => {
    if (!selectedLeftId || !currentRound || matchedIds.includes(rightPair.id)) return

    if (selectedLeftId === rightPair.id) {
      const nextStreak = streak + 1
      const points = calculateQuestionPoints({
        difficulty: currentRound.difficulty,
        isCorrect: true,
        streakAfterAnswer: nextStreak,
        remainingSeconds,
        totalSecondsPerQuestion: settings.secondsPerQuestion,
      })

      setMatchedIds((prev) => [...prev, rightPair.id])
      setSelectedLeftId(null)
      setWrongRightId(null)
      setStreak(nextStreak)
      setScore((prev) => prev + points.total)
      setCorrectCount((prev) => prev + 1)
      setFeedback({
        status: 'correct',
        points: points.total,
        explanation: `${rightPair.concept} (${rightPair.formulaOrTag}): ${rightPair.explanation}`,
      })
      setReview((prev) => [
        ...prev,
        {
          id: rightPair.id,
          title: `Associação: ${rightPair.concept} (${rightPair.formulaOrTag})`,
          correct: true,
          userAnswer: rightPair.matchLabel,
          correctAnswer: rightPair.matchLabel,
          explanation: rightPair.explanation,
        },
      ])
    } else {
      setWrongRightId(rightPair.id)
      setStreak(0)
      setErrorCount((prev) => prev + 1)
      setFeedback({
        status: 'incorrect',
        points: 0,
        explanation:
          'Essa associação não corresponde ao conceito selecionado. Observe a representação molecular e tente conectar novamente.',
      })
      window.setTimeout(() => setWrongRightId(null), 550)
    }
  }

  const handleNextRound = () => {
    const isLastRound = roundIndex + 1 >= rounds.length
    if (isLastRound) {
      if (hasSavedRef.current) return
      hasSavedRef.current = true
      const totalAttempts = correctCount + errorCount
      const result: SessionResult = {
        id: `session-${Date.now()}`,
        mode: 'inclusive',
        modeLabel: getModeLabel('inclusive'),
        difficulty: settings.difficulty,
        score,
        correctCount,
        errorCount,
        totalItems: totalPairsAcrossRounds,
        accuracyPercent: calculateAccuracy(correctCount, Math.max(totalAttempts, totalPairsAcrossRounds)),
        elapsedSeconds,
        completedAt: new Date().toISOString(),
        review,
      }
      saveSessionResult(result)
      navigate('/resultados')
      return
    }

    setRoundIndex((prev) => prev + 1)
    setSelectedLeftId(null)
    setMatchedIds([])
    setWrongRightId(null)
    setFeedback(null)
    resetQuestionTimer(settings.secondsPerQuestion)
  }

  if (!currentRound) return null

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <GameHud
        modeLabel="Conexão Inclusiva"
        modeBadgeVariant="inclusive"
        currentIndex={completedPairsBeforeRound + matchedIds.length}
        totalItems={totalPairsAcrossRounds}
        score={score}
        streak={streak}
        limitSeconds={settings.secondsPerQuestion}
        remainingSeconds={remainingSeconds}
        elapsedSeconds={elapsedSeconds}
        isLowTime={isLowTime}
      />

      <motion.div
        key={currentRound.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="mt-6 space-y-6"
      >
        <Card className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="inclusive">
                  Rodada {roundIndex + 1} de {rounds.length}
                </Badge>
                <Badge variant="neutral">
                  {getDifficultyLabel(currentRound.difficulty)}
                </Badge>
              </div>
              <h1 className="mt-2 text-xl font-bold text-slate-50 sm:text-2xl">
                {currentRound.title}
              </h1>
              <p className="mt-1 text-sm text-slate-300">{currentRound.subtitle}</p>
            </div>

            <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/8 px-3.5 py-2 text-xs text-cyan-200">
              <span className="font-semibold">Como jogar:</span> 1. Selecione um conceito à
              esquerda • 2. Conecte à descrição correspondente à direita.
            </div>
          </div>

          {/* Barra de contexto Libras do item selecionado */}
          {selectedPair && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-400/30 bg-violet-950/25 px-4 py-3 text-xs sm:text-sm">
              <div className="flex items-start gap-2.5">
                <Hand className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="text-slate-200">
                    <strong className="text-violet-200">
                      Libras ({selectedPair.concept}):
                    </strong>{' '}
                    {selectedPair.librasMedia.status === 'verified' &&
                    selectedPair.librasMedia.url
                      ? selectedPair.librasMedia.caption
                      : 'Demonstração em processo de curadoria. A imagem no cartão é apenas uma ilustração científica (não representa um sinal em Libras).'}
                  </p>
                  {selectedPair.librasMedia.regionalVariationNote && (
                    <p className="text-xs text-slate-300">
                      {selectedPair.librasMedia.regionalVariationNote}
                    </p>
                  )}
                </div>
              </div>
              {selectedPair.librasMedia.status === 'verified' && selectedPair.librasMedia.url ? (
                <Badge variant="success">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Sinal validado
                </Badge>
              ) : (
                <Badge variant="warning">
                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                  Demonstração em curadoria
                </Badge>
              )}
            </div>
          )}

          {/* Tabuleiro de Associação */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Coluna A: Conceito + Representação Visual */}
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                1. Conceito, Representação Científica e Libras
              </h2>
              {currentRound.pairs.map((pair) => {
                const isMatched = matchedIds.includes(pair.id)
                const isSelected = selectedLeftId === pair.id
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedLeftId(pair.id)}
                    className={cn(
                      'flex w-full items-center gap-4 rounded-2xl border p-3.5 text-left transition-all cursor-pointer disabled:cursor-default',
                      isMatched &&
                        'border-emerald-400/40 bg-emerald-500/10 text-emerald-100 opacity-85',
                      !isMatched &&
                        isSelected &&
                        'border-cyan-400 bg-cyan-500/15 text-white shadow-md shadow-cyan-950/40',
                      !isMatched &&
                        !isSelected &&
                        'border-white/12 bg-[#0B1730]/90 text-slate-100 hover:border-cyan-400/45 hover:bg-[#112244]',
                    )}
                  >
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#071124]">
                      <MolecularVisual visualId={pair.visualId} className="h-12 w-12" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold sm:text-base">
                          {pair.concept}
                        </span>
                        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-[var(--font-mono)] text-[11px] text-cyan-200">
                          {pair.formulaOrTag}
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                        <Hand className="h-3 w-3 text-violet-300" aria-hidden="true" />
                        {pair.librasMedia.status === 'verified' && pair.librasMedia.url
                          ? 'Sinal em Libras validado'
                          : 'Ilustração científica • Libras em curadoria'}
                      </p>
                    </div>
                    {isMatched ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Link2
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isSelected ? 'text-cyan-300' : 'text-slate-500',
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Coluna B: Descrição / Propriedade Científica */}
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                2. Correspondência Científica
              </h2>
              {rightColumnItems.map((pair) => {
                const isMatched = matchedIds.includes(pair.id)
                const isWrong = wrongRightId === pair.id
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched || !selectedLeftId}
                    onClick={() => handleSelectRight(pair)}
                    className={cn(
                      'flex w-full flex-col justify-center rounded-2xl border p-4 text-left transition-all cursor-pointer disabled:cursor-default',
                      isMatched &&
                        'border-emerald-400/40 bg-emerald-500/10 text-emerald-100 opacity-85',
                      isWrong && 'border-rose-400 bg-rose-500/15 text-rose-100',
                      !isMatched &&
                        !isWrong &&
                        selectedLeftId &&
                        'border-cyan-400/35 bg-[#0E1E3E] text-slate-100 hover:border-cyan-300 hover:bg-[#142A54]',
                      !isMatched &&
                        !isWrong &&
                        !selectedLeftId &&
                        'border-white/10 bg-[#09152B]/80 text-slate-300 opacity-75',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold sm:text-base">
                        {pair.matchLabel}
                      </span>
                      {isMatched && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {pair.matchDetail}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        </Card>

        {feedback && (
          <FeedbackBanner
            status={feedback.status}
            pointsEarned={feedback.points}
            explanation={feedback.explanation}
          />
        )}

        {isRoundCompleted && (
          <div className="flex justify-end">
            <Button variant="primary" size="lg" onClick={handleNextRound}>
              {roundIndex + 1 >= rounds.length
                ? 'Ver Resultados da Sessão'
                : 'Próxima Rodada'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  )
}
