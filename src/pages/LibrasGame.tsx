import { useCallback, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { GameHud } from '@/components/game/GameHud'
import { FeedbackBanner } from '@/components/game/FeedbackBanner'
import { LibrasMediaFrame } from '@/components/game/LibrasMediaFrame'
import { OptionButton } from '@/components/questions/OptionButton'
import { LIBRAS_QUESTIONS } from '@/data/libras'
import {
  DEFAULT_GAME_SETTINGS,
  STORAGE_KEYS,
  readStorageJson,
  saveSessionResult,
} from '@/hooks/useLocalStorage'
import { useTimer } from '@/hooks/useTimer'
import type { AnswerReviewItem, GameSettings, SessionResult } from '@/types/game'
import { isLibrasMediaApproved } from '@/types/game'
import {
  calculateAccuracy,
  calculateQuestionPoints,
  getDifficultyLabel,
  getModeLabel,
} from '@/utils/scoring'

export default function LibrasGame() {
  const navigate = useNavigate()
  const settings = useMemo(
    () => readStorageJson<GameSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_GAME_SETTINGS),
    [],
  )

  const questions = useMemo(() => {
    if (settings.difficulty === 'todas') return LIBRAS_QUESTIONS
    const filtered = LIBRAS_QUESTIONS.filter((q) => q.difficulty === settings.difficulty)
    return filtered.length > 0 ? filtered : LIBRAS_QUESTIONS
  }, [settings.difficulty])

  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [lastPoints, setLastPoints] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [errorCount, setErrorCount] = useState(0)
  const [review, setReview] = useState<AnswerReviewItem[]>([])
  const hasSavedRef = useRef(false)

  const currentQuestion = questions[currentIndex]
  const isAnswered = selectedIndex !== null || timedOut

  const handleTimeout = useCallback(() => {
    if (isAnswered || !currentQuestion) return
    setTimedOut(true)
    setStreak(0)
    setLastPoints(0)
    setErrorCount((prev) => prev + 1)
    setReview((prev) => [
      ...prev,
      {
        id: currentQuestion.id,
        title: `Sinal em Libras: ${currentQuestion.concept}`,
        correct: false,
        userAnswer: 'Tempo esgotado',
        correctAnswer: currentQuestion.options[currentQuestion.correctIndex],
        explanation: currentQuestion.explanation,
      },
    ])
  }, [currentQuestion, isAnswered])

  const { remainingSeconds, elapsedSeconds, isLowTime, resetQuestionTimer } = useTimer({
    limitSeconds: settings.secondsPerQuestion,
    isRunning: !isAnswered && Boolean(currentQuestion),
    onExpire: handleTimeout,
  })

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered || !currentQuestion) return
    const isCorrect = optionIndex === currentQuestion.correctIndex
    const nextStreak = isCorrect ? streak + 1 : 0
    const points = calculateQuestionPoints({
      difficulty: currentQuestion.difficulty,
      isCorrect,
      streakAfterAnswer: nextStreak,
      remainingSeconds,
      totalSecondsPerQuestion: settings.secondsPerQuestion,
    })

    setSelectedIndex(optionIndex)
    setStreak(nextStreak)
    setLastPoints(points.total)
    setScore((prev) => prev + points.total)

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1)
    } else {
      setErrorCount((prev) => prev + 1)
    }

    setReview((prev) => [
      ...prev,
      {
        id: currentQuestion.id,
        title: `Sinal em Libras: ${currentQuestion.concept}`,
        correct: isCorrect,
        userAnswer: currentQuestion.options[optionIndex],
        correctAnswer: currentQuestion.options[currentQuestion.correctIndex],
        explanation: currentQuestion.explanation,
      },
    ])
  }

  const handleNext = () => {
    const isLast = currentIndex + 1 >= questions.length
    if (isLast) {
      if (hasSavedRef.current) return
      hasSavedRef.current = true
      const result: SessionResult = {
        id: `session-${Date.now()}`,
        mode: 'libras',
        modeLabel: getModeLabel('libras'),
        difficulty: settings.difficulty,
        score,
        correctCount,
        errorCount,
        totalItems: questions.length,
        accuracyPercent: calculateAccuracy(correctCount, questions.length),
        elapsedSeconds,
        completedAt: new Date().toISOString(),
        review,
      }
      saveSessionResult(result)
      navigate('/resultados')
      return
    }

    setCurrentIndex((prev) => prev + 1)
    setSelectedIndex(null)
    setTimedOut(false)
    setLastPoints(0)
    resetQuestionTimer(settings.secondsPerQuestion)
  }

  if (!currentQuestion) return null

  const hasVerifiedMedia = isLibrasMediaApproved(currentQuestion.media)
  const displayedPrompt = hasVerifiedMedia
    ? currentQuestion.prompt
    : currentQuestion.curationPrompt

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <GameHud
        modeLabel="Reconhecendo Libras"
        modeBadgeVariant="libras"
        currentIndex={currentIndex}
        totalItems={questions.length}
        score={score}
        streak={streak}
        limitSeconds={settings.secondsPerQuestion}
        remainingSeconds={remainingSeconds}
        elapsedSeconds={elapsedSeconds}
        isLowTime={isLowTime}
      />

      <motion.div
        key={currentQuestion.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="mt-6 space-y-6"
      >
        <Card className="p-5 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge variant="libras">{currentQuestion.topic}</Badge>
            <Badge variant="neutral">
              {getDifficultyLabel(currentQuestion.difficulty)}
            </Badge>
          </div>

          <LibrasMediaFrame
            media={currentQuestion.media}
            conceptHint={currentQuestion.topic}
            defaultShowCaptions={settings.showCaptions}
          />

          <h1 className="mt-5 text-lg font-semibold leading-snug text-slate-50 sm:text-xl">
            {displayedPrompt}
          </h1>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((option, idx) => {
              let state: 'default' | 'selected' | 'correct' | 'incorrect' | 'dimmed' =
                'default'
              if (isAnswered) {
                if (idx === currentQuestion.correctIndex) {
                  state = 'correct'
                } else if (idx === selectedIndex) {
                  state = 'incorrect'
                } else {
                  state = 'dimmed'
                }
              }

              return (
                <OptionButton
                  key={option}
                  index={idx}
                  label={option}
                  state={state}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                />
              )
            })}
          </div>
        </Card>

        {isAnswered && (
          <div className="space-y-4">
            <FeedbackBanner
              status={
                timedOut
                  ? 'timeout'
                  : selectedIndex === currentQuestion.correctIndex
                    ? 'correct'
                    : 'incorrect'
              }
              pointsEarned={lastPoints}
              explanation={currentQuestion.explanation}
            />

            <div className="flex justify-end">
              <Button variant="violet" size="lg" onClick={handleNext}>
                {currentIndex + 1 >= questions.length
                  ? 'Ver Resultados da Sessão'
                  : 'Próximo Desafio'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
