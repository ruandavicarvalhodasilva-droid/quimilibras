import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Flag,
  Maximize2,
  Minimize2,
  MonitorPlay,
  Pause,
  Play,
  RotateCcw,
  TimerReset,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PresenterControlsProps {
  currentIndex: number
  totalSlides: number
  isAnswerRevealed: boolean
  isExplanationVisible: boolean
  isTimerRunning: boolean
  hasTimerLimit: boolean
  projectorMode: boolean
  isFullscreen: boolean
  onPrev: () => void
  onNext: () => void
  onToggleReveal: () => void
  onToggleExplanation: () => void
  onToggleTimer: () => void
  onResetTimer: () => void
  onToggleProjectorMode: () => void
  onToggleFullscreen: () => void
  onRestartRound: () => void
  onEndPresentation: () => void
}

export function PresenterControls({
  currentIndex,
  totalSlides,
  isAnswerRevealed,
  isExplanationVisible,
  isTimerRunning,
  hasTimerLimit,
  projectorMode,
  isFullscreen,
  onPrev,
  onNext,
  onToggleReveal,
  onToggleExplanation,
  onToggleTimer,
  onResetTimer,
  onToggleProjectorMode,
  onToggleFullscreen,
  onRestartRound,
  onEndPresentation,
}: PresenterControlsProps) {
  return (
    <div
      aria-label="Controles do apresentador"
      className="surface-card rounded-2xl p-3.5 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Navegação de questões */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onPrev}
            disabled={currentIndex <= 0}
            title="Questão anterior (Seta Esquerda)"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Voltar
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={onNext}
            disabled={currentIndex >= totalSlides - 1}
            title="Próxima questão (Seta Direita)"
          >
            Avançar
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>

          <Button
            variant={isAnswerRevealed ? 'secondary' : 'violet'}
            size="sm"
            onClick={onToggleReveal}
            title="Revelar ou ocultar resposta (Espaço)"
          >
            {isAnswerRevealed ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
            {isAnswerRevealed ? 'Ocultar Resposta' : 'Revelar Resposta'}
          </Button>

          <Button
            variant={isExplanationVisible ? 'presentation' : 'outline'}
            size="sm"
            onClick={onToggleExplanation}
            title="Mostrar ou ocultar explicação científica (Tecla E)"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {isExplanationVisible ? 'Ocultar Explicação' : 'Mostrar Explicação'}
          </Button>
        </div>

        {/* Cronômetro, Projetor, Tela Cheia e Encerrar */}
        <div className="flex flex-wrap items-center gap-2">
          {hasTimerLimit && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={onToggleTimer}
                title="Pausar ou retomar cronômetro (Tecla T)"
              >
                {isTimerRunning ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
                {isTimerRunning ? 'Pausar Tempo' : 'Retomar Tempo'}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={onResetTimer}
                title="Reiniciar cronômetro desta questão"
                aria-label="Reiniciar cronômetro desta questão"
              >
                <TimerReset className="h-4 w-4" aria-hidden="true" />
              </Button>
            </>
          )}

          <Button
            variant={projectorMode ? 'presentation' : 'secondary'}
            size="sm"
            onClick={onToggleProjectorMode}
            title="Alternar interface limpa de compartilhamento (Modo Projetor)"
          >
            <MonitorPlay className="h-4 w-4" aria-hidden="true" />
            {projectorMode ? 'Sair do Projetor' : 'Modo Projetor'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onToggleFullscreen}
            title="Tela cheia (Tecla F / ESC)"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
            {isFullscreen ? 'Sair Tela Cheia' : 'Tela Cheia'}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onRestartRound}
            title="Reiniciar rodada mantendo os participantes"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reiniciar
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onEndPresentation}
            className="border-rose-400/35 text-rose-200 hover:border-rose-400/60 hover:bg-rose-500/15"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            Encerrar
          </Button>
        </div>
      </div>

      {/* Legenda discreta de atalhos de teclado */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/8 pt-2.5 text-[11px] text-slate-400">
        <span className="font-medium text-slate-300">Atalhos:</span>
        <span>
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-[var(--font-mono)] text-slate-200">
            ←
          </kbd>{' '}
          /{' '}
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-[var(--font-mono)] text-slate-200">
            →
          </kbd>{' '}
          Questões
        </span>
        <span>
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-[var(--font-mono)] text-slate-200">
            Espaço
          </kbd>{' '}
          Revelar resposta
        </span>
        <span>
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-[var(--font-mono)] text-slate-200">
            E
          </kbd>{' '}
          Explicação
        </span>
        <span>
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-[var(--font-mono)] text-slate-200">
            F
          </kbd>{' '}
          /{' '}
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-[var(--font-mono)] text-slate-200">
            ESC
          </kbd>{' '}
          Tela cheia
        </span>
      </div>
    </div>
  )
}
