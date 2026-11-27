import { Link } from 'react-router-dom'
import { ArrowLeft, Clock, Flame, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { formatDuration } from '@/utils/scoring'
import { cn } from '@/utils/cn'

interface GameHudProps {
  modeLabel: string
  modeBadgeVariant: 'libras' | 'chemistry' | 'inclusive'
  currentIndex: number
  totalItems: number
  score: number
  streak: number
  limitSeconds: number
  remainingSeconds: number
  elapsedSeconds: number
  isLowTime: boolean
}

export function GameHud({
  modeLabel,
  modeBadgeVariant,
  currentIndex,
  totalItems,
  score,
  streak,
  limitSeconds,
  remainingSeconds,
  elapsedSeconds,
  isLowTime,
}: GameHudProps) {
  const stepNumber = Math.min(currentIndex + 1, totalItems)

  return (
    <div className="surface-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/modos">
            <Button variant="ghost" size="sm" aria-label="Voltar à Central de Desafios">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Modalidades</span>
            </Button>
          </Link>
          <Badge variant={modeBadgeVariant}>{modeLabel}</Badge>
          <span className="font-[var(--font-mono)] text-xs font-medium text-slate-300 sm:text-sm">
            {stepNumber} / {totalItems}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {streak >= 2 && (
            <div
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/12 px-3 py-1.5 font-[var(--font-mono)] text-xs font-semibold text-amber-200"
              aria-label={`Sequência de ${streak} acertos`}
            >
              <Flame className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              {streak}x
            </div>
          )}

          <div
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#071124]/80 px-3 py-1.5 font-[var(--font-mono)] text-xs font-semibold text-slate-100 sm:text-sm"
            aria-label={`Pontuação atual: ${score} pontos`}
          >
            <Trophy className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            {score} pts
          </div>

          <div
            role="timer"
            aria-live={isLowTime ? 'polite' : 'off'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-[var(--font-mono)] text-xs font-semibold transition-colors sm:text-sm',
              isLowTime
                ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                : 'border-white/10 bg-[#071124]/80 text-slate-200',
            )}
          >
            <Clock
              className={cn('h-4 w-4', isLowTime ? 'text-rose-400' : 'text-blue-400')}
              aria-hidden="true"
            />
            {limitSeconds > 0 ? (
              <span>{formatDuration(remainingSeconds)}</span>
            ) : (
              <span>{formatDuration(elapsedSeconds)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3.5">
        <Progress
          value={stepNumber}
          max={Math.max(totalItems, 1)}
          label={`Progresso: item ${stepNumber} de ${totalItems}`}
        />
      </div>
    </div>
  )
}
