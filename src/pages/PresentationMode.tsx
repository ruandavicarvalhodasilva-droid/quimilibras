import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  FlaskConical,
  Hand,
  Home as HomeIcon,
  Layers,
  MonitorPlay,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { QuimilibrasLogo } from '@/components/layout/QuimilibrasLogo'
import { LeaderboardPanel } from '@/components/presentation/LeaderboardPanel'
import { ParticipantManager } from '@/components/presentation/ParticipantManager'
import { PresenterControls } from '@/components/presentation/PresenterControls'
import { ProjectorStage } from '@/components/presentation/ProjectorStage'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useTimer } from '@/hooks/useTimer'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import type { DifficultyFilter } from '@/types/game'
import type {
  PresentationDeckSource,
  PresentationSessionState,
} from '@/types/presentation'
import {
  PRESENTATION_STORAGE_KEY,
  addParticipant,
  buildAllSlidesMap,
  buildPresentationDeck,
  clearParticipantAnswerForSlide,
  getOptionVoteCounts,
  getRankedParticipants,
  recordParticipantAnswer,
  removeParticipant,
  resetParticipantsScores,
} from '@/utils/presentation'
import { cn } from '@/utils/cn'

const DEFAULT_PRESENTATION_STATE: PresentationSessionState = {
  phase: 'setup',
  deckSource: 'mixed',
  difficulty: 'todas',
  secondsPerQuestion: 60,
  currentIndex: 0,
  isAnswerRevealed: false,
  isExplanationVisible: false,
  projectorMode: false,
  participants: [],
}

const DECK_OPTIONS: {
  value: PresentationDeckSource
  label: string
  description: string
  icon: typeof FlaskConical
}[] = [
  {
    value: 'mixed',
    label: 'Roteiro Misto',
    description: 'Intercala questões de Química e desafios de Libras.',
    icon: Layers,
  },
  {
    value: 'chemistry',
    label: 'Desafio Químico',
    description: '16 questões nos 7 eixos fundamentais da Química.',
    icon: FlaskConical,
  },
  {
    value: 'libras',
    label: 'Reconhecendo Libras',
    description: '8 desafios com espaço reservado para sinais validados.',
    icon: Hand,
  },
]

const DIFFICULTY_OPTIONS: { value: DifficultyFilter; label: string }[] = [
  { value: 'todas', label: 'Todos os níveis' },
  { value: 'facil', label: 'Iniciante' },
  { value: 'medio', label: 'Intermediário' },
  { value: 'dificil', label: 'Avançado' },
]

const TIMER_OPTIONS = [
  { value: 0, label: 'Sem limite' },
  { value: 30, label: '30s' },
  { value: 60, label: '60s' },
  { value: 90, label: '90s' },
]

export default function PresentationMode() {
  const [state, setState] = useLocalStorage<PresentationSessionState>(
    PRESENTATION_STORAGE_KEY,
    DEFAULT_PRESENTATION_STATE,
  )
  const [isTimerPaused, setIsTimerPaused] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement),
  )
  const [fullscreenError, setFullscreenError] = useState<string | null>(null)

  const allSlidesMap = useMemo(() => buildAllSlidesMap(), [])
  const deck = useMemo(
    () => buildPresentationDeck(state.deckSource, state.difficulty),
    [state.deckSource, state.difficulty],
  )

  const safeIndex = Math.min(Math.max(state.currentIndex, 0), Math.max(deck.length - 1, 0))
  const currentSlide = deck[safeIndex]

  const rankedParticipants = useMemo(
    () => getRankedParticipants(state.participants),
    [state.participants],
  )

  const voteCounts = useMemo(
    () =>
      currentSlide
        ? getOptionVoteCounts(state.participants, currentSlide.id)
        : ([0, 0, 0, 0] as [number, number, number, number]),
    [state.participants, currentSlide],
  )

  const { remainingSeconds, elapsedSeconds, isLowTime, resetQuestionTimer, resetAll } =
    useTimer({
      limitSeconds: state.secondsPerQuestion,
      isRunning: state.phase === 'live' && !isTimerPaused && !state.isAnswerRevealed,
    })

  // Sincroniza estado com eventos nativos de tela cheia (incluindo ESC do navegador)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const handleToggleFullscreen = useCallback(async () => {
    setFullscreenError(null)
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      setFullscreenError(
        'O navegador bloqueou a tela cheia automática. Use F11 ou clique novamente no botão Tela Cheia.',
      )
    }
  }, [])

  const handleExitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      }
    } catch {
      // Ignora erro caso já tenha saído da tela cheia
    }
  }, [])

  const handleStartPresentation = () => {
    setState((prev) => ({
      ...prev,
      phase: 'live',
      currentIndex: 0,
      isAnswerRevealed: false,
      isExplanationVisible: false,
    }))
    setIsTimerPaused(false)
    resetAll(state.secondsPerQuestion)
  }

  const handleNextSlide = useCallback(() => {
    setState((prev) => {
      if (prev.currentIndex >= deck.length - 1) return prev
      return {
        ...prev,
        currentIndex: prev.currentIndex + 1,
        isAnswerRevealed: false,
        isExplanationVisible: false,
      }
    })
    setIsTimerPaused(false)
    resetQuestionTimer(state.secondsPerQuestion)
  }, [deck.length, resetQuestionTimer, setState, state.secondsPerQuestion])

  const handlePrevSlide = useCallback(() => {
    setState((prev) => {
      if (prev.currentIndex <= 0) return prev
      return {
        ...prev,
        currentIndex: prev.currentIndex - 1,
        isAnswerRevealed: false,
        isExplanationVisible: false,
      }
    })
    setIsTimerPaused(false)
    resetQuestionTimer(state.secondsPerQuestion)
  }, [resetQuestionTimer, setState, state.secondsPerQuestion])

  const handleToggleReveal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAnswerRevealed: !prev.isAnswerRevealed,
    }))
  }, [setState])

  const handleToggleExplanation = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isExplanationVisible: !prev.isExplanationVisible,
    }))
  }, [setState])

  const handleToggleTimer = useCallback(() => {
    setIsTimerPaused((prev) => !prev)
  }, [])

  const handleResetTimer = useCallback(() => {
    setIsTimerPaused(false)
    resetQuestionTimer(state.secondsPerQuestion)
  }, [resetQuestionTimer, state.secondsPerQuestion])

  const handleRestartRound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'live',
      currentIndex: 0,
      isAnswerRevealed: false,
      isExplanationVisible: false,
      participants: resetParticipantsScores(prev.participants),
    }))
    setIsTimerPaused(false)
    resetAll(state.secondsPerQuestion)
  }, [resetAll, setState, state.secondsPerQuestion])

  const handleEndPresentation = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'ended',
      projectorMode: false,
    }))
    void handleExitFullscreen()
  }, [handleExitFullscreen, setState])

  const handleAddParticipant = useCallback(
    (rawName: string): string | null => {
      const result = addParticipant(state.participants, rawName)
      if (result.error) return result.error
      setState((prev) => {
        const next = addParticipant(prev.participants, rawName)
        if (next.error) return prev
        return { ...prev, participants: next.participants }
      })
      return null
    },
    [setState, state.participants],
  )

  const handleRemoveParticipant = useCallback(
    (participantId: string) => {
      setState((prev) => ({
        ...prev,
        participants: removeParticipant(prev.participants, participantId),
      }))
    },
    [setState],
  )

  const handleRecordAnswer = useCallback(
    (participantId: string, optionIndex: 0 | 1 | 2 | 3) => {
      if (!currentSlide) return
      setState((prev) => ({
        ...prev,
        participants: recordParticipantAnswer(
          prev.participants,
          participantId,
          currentSlide,
          optionIndex,
          allSlidesMap,
        ),
      }))
    },
    [allSlidesMap, currentSlide, setState],
  )

  const handleClearAnswer = useCallback(
    (participantId: string) => {
      if (!currentSlide) return
      setState((prev) => ({
        ...prev,
        participants: clearParticipantAnswerForSlide(
          prev.participants,
          participantId,
          currentSlide.id,
          allSlidesMap,
        ),
      }))
    },
    [allSlidesMap, currentSlide, setState],
  )

  // Atalhos de teclado ativos na fase ao vivo (protegidos contra conflito em inputs)
  useKeyboardShortcuts({
    enabled: state.phase === 'live',
    onNext: handleNextSlide,
    onPrev: handlePrevSlide,
    onReveal: handleToggleReveal,
    onToggleExplanation: handleToggleExplanation,
    onToggleFullscreen: () => {
      void handleToggleFullscreen()
    },
    onExitFullscreen: () => {
      void handleExitFullscreen()
    },
    onToggleTimer: handleToggleTimer,
  })

  // ==========================
  // FASE 1: SETUP
  // ==========================
  if (state.phase === 'setup') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-cyan-300"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar para a Home
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="inclusive">Google Meet • 1920×1080</Badge>
              <Badge variant="neutral">Funcionamento offline após carregamento</Badge>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-50 sm:text-4xl">
              Modo Apresentação
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Configure o roteiro, cadastre os participantes da reunião e compartilhe a tela
              no Google Meet com controle total por botões ou teclado.
            </p>
          </div>

          <Button variant="primary" size="xl" onClick={handleStartPresentation}>
            <Play className="h-5 w-5" aria-hidden="true" />
            Iniciar Apresentação ({deck.length} questões)
          </Button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Configurações do roteiro */}
          <Card className="p-6 lg:col-span-7">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              Configuração do Roteiro
            </div>

            <div className="mt-5 space-y-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  1. Banco de Questões
                </p>
                <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
                  {DECK_OPTIONS.map((option) => {
                    const Icon = option.icon
                    const active = state.deckSource === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            deckSource: option.value,
                            currentIndex: 0,
                          }))
                        }
                        className={cn(
                          'flex flex-col items-start rounded-2xl border p-4 text-left transition-colors cursor-pointer',
                          active
                            ? 'border-cyan-400 bg-cyan-500/15 text-white'
                            : 'border-white/10 bg-[#071124]/75 text-slate-300 hover:border-white/25',
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-5 w-5',
                            active ? 'text-cyan-300' : 'text-slate-400',
                          )}
                          aria-hidden="true"
                        />
                        <span className="mt-2.5 text-sm font-semibold">{option.label}</span>
                        <span className="mt-1 text-xs leading-relaxed text-slate-400">
                          {option.description}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    2. Dificuldade
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DIFFICULTY_OPTIONS.map((opt) => {
                      const active = state.difficulty === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              difficulty: opt.value,
                              currentIndex: 0,
                            }))
                          }
                          className={cn(
                            'rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                            active
                              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                              : 'border-white/10 bg-[#071124]/75 text-slate-300 hover:border-white/25',
                          )}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                    3. Tempo por Questão
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TIMER_OPTIONS.map((opt) => {
                      const active = state.secondsPerQuestion === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              secondsPerQuestion: opt.value,
                            }))
                          }
                          className={cn(
                            'rounded-xl border px-3 py-1.5 font-[var(--font-mono)] text-xs font-medium transition-colors cursor-pointer',
                            active
                              ? 'border-blue-400 bg-blue-500/18 text-blue-100'
                              : 'border-white/10 bg-[#071124]/75 text-slate-300 hover:border-white/25',
                          )}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/8 p-4 text-xs leading-relaxed text-slate-200 sm:text-sm">
                <p className="font-semibold text-cyan-200">
                  Fluxo recomendado para o Google Meet:
                </p>
                <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-slate-300">
                  <li>Compartilhe a aba ou janela do QUIMILIBRAS no Google Meet.</li>
                  <li>Ative o <strong>Modo Projetor</strong> ou <strong>Tela Cheia (F)</strong> para texto ampliado.</li>
                  <li>Peça aos participantes que enviem A, B, C ou D no chat do Meet.</li>
                  <li>Registre as respostas, pressione <strong>Espaço</strong> para revelar e <strong>E</strong> para explicar.</li>
                </ol>
              </div>
            </div>
          </Card>

          {/* Cadastro prévio de participantes */}
          <div className="space-y-4 lg:col-span-5">
            <ParticipantManager
              participants={state.participants}
              onAddParticipant={handleAddParticipant}
              onRemoveParticipant={handleRemoveParticipant}
            />
          </div>
        </div>
      </div>
    )
  }

  // ==========================
  // FASE 3: ENCERRAMENTO
  // ==========================
  if (state.phase === 'ended') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Card className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-2">
              <Badge variant="inclusive">Apresentação Encerrada</Badge>
              <h1 className="flex items-center gap-3 text-3xl font-extrabold text-slate-50">
                <Trophy className="h-8 w-8 text-cyan-300" aria-hidden="true" />
                Classificação Final
              </h1>
              <p className="text-sm text-slate-300">
                Os resultados permanecem salvos localmente no navegador até que você inicie
                uma nova rodada.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button variant="primary" size="lg" onClick={handleRestartRound}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Nova Rodada (Zerar Pontos)
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setState((prev) => ({ ...prev, phase: 'setup' }))}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Configurações
              </Button>
              <Link to="/">
                <Button variant="ghost" size="lg">
                  <HomeIcon className="h-4 w-4" aria-hidden="true" />
                  Início
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <LeaderboardPanel
              ranked={rankedParticipants}
              title="Placar Final da Reunião"
            />
          </div>
        </Card>
      </div>
    )
  }

  // ==========================
  // FASE 2: AO VIVO (APRESENTADOR OU PROJETOR)
  // ==========================
  if (!currentSlide) return null

  const liveContent = (
    <div
      className={cn(
        'mx-auto w-full px-4 sm:px-6 lg:px-8',
        state.projectorMode ? 'max-w-7xl py-5' : 'max-w-[1440px] py-6',
      )}
    >
      {/* Barra superior exclusiva no Modo Projetor */}
      {state.projectorMode && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <QuimilibrasLogo size="sm" />
          <div className="flex items-center gap-2">
            <Badge variant="inclusive">
              <MonitorPlay className="h-3.5 w-3.5" aria-hidden="true" />
              Modo Projetor • Google Meet
            </Badge>
          </div>
        </div>
      )}

      {fullscreenError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-amber-400/35 bg-amber-500/12 px-4 py-2.5 text-xs text-amber-200"
        >
          {fullscreenError}
        </div>
      )}

      {/* Controles do Apresentador */}
      <PresenterControls
        currentIndex={safeIndex}
        totalSlides={deck.length}
        isAnswerRevealed={state.isAnswerRevealed}
        isExplanationVisible={state.isExplanationVisible}
        isTimerRunning={!isTimerPaused && !state.isAnswerRevealed}
        hasTimerLimit={state.secondsPerQuestion > 0}
        projectorMode={state.projectorMode}
        isFullscreen={isFullscreen}
        onPrev={handlePrevSlide}
        onNext={handleNextSlide}
        onToggleReveal={handleToggleReveal}
        onToggleExplanation={handleToggleExplanation}
        onToggleTimer={handleToggleTimer}
        onResetTimer={handleResetTimer}
        onToggleProjectorMode={() =>
          setState((prev) => ({ ...prev, projectorMode: !prev.projectorMode }))
        }
        onToggleFullscreen={() => {
          void handleToggleFullscreen()
        }}
        onRestartRound={handleRestartRound}
        onEndPresentation={handleEndPresentation}
      />

      {/* Área Principal */}
      {state.projectorMode ? (
        <div className="mt-5 space-y-5">
          <ProjectorStage
            slide={currentSlide}
            currentIndex={safeIndex}
            totalSlides={deck.length}
            isAnswerRevealed={state.isAnswerRevealed}
            isExplanationVisible={state.isExplanationVisible}
            projectorMode
            limitSeconds={state.secondsPerQuestion}
            remainingSeconds={remainingSeconds}
            elapsedSeconds={elapsedSeconds}
            isLowTime={isLowTime}
            voteCounts={voteCounts}
            topRanked={rankedParticipants}
          />

          {rankedParticipants.length > 0 && (
            <div className="surface-card rounded-2xl p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  Classificação:
                </span>
                {rankedParticipants.slice(0, 5).map((p) => (
                  <div
                    key={p.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#071124]/80 px-3 py-1.5 text-xs sm:text-sm"
                  >
                    <span className="font-[var(--font-mono)] font-bold text-cyan-300">
                      {p.position}º
                    </span>
                    <span className="font-semibold text-slate-100">{p.name}</span>
                    <span className="font-[var(--font-mono)] text-slate-300">
                      {p.score} pts ({p.correctCount})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5 grid gap-5 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <ProjectorStage
              slide={currentSlide}
              currentIndex={safeIndex}
              totalSlides={deck.length}
              isAnswerRevealed={state.isAnswerRevealed}
              isExplanationVisible={state.isExplanationVisible}
              projectorMode={false}
              limitSeconds={state.secondsPerQuestion}
              remainingSeconds={remainingSeconds}
              elapsedSeconds={elapsedSeconds}
              isLowTime={isLowTime}
              voteCounts={voteCounts}
              topRanked={rankedParticipants}
            />
          </div>

          <aside className="space-y-5 xl:col-span-4">
            <ParticipantManager
              participants={state.participants}
              currentSlide={currentSlide}
              isAnswerRevealed={state.isAnswerRevealed}
              allowAnswering
              onAddParticipant={handleAddParticipant}
              onRemoveParticipant={handleRemoveParticipant}
              onRecordAnswer={handleRecordAnswer}
              onClearAnswer={handleClearAnswer}
            />

            <LeaderboardPanel ranked={rankedParticipants} compact />
          </aside>
        </div>
      )}
    </div>
  )

  if (state.projectorMode) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#071124] text-[#F1F5F9]">
        {liveContent}
      </div>
    )
  }

  return liveContent
}
