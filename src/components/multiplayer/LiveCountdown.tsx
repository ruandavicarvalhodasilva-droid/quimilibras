import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { formatDuration } from '@/utils/scoring'
import { cn } from '@/utils/cn'

interface LiveCountdownProps {
  timerDuration: number
  questionStartedAt: string | null
  paused?: boolean
  large?: boolean
}

function computeRemaining(timerDuration: number, questionStartedAt: string | null): number {
  if (timerDuration <= 0 || !questionStartedAt) return 0
  const startedMs = Date.parse(questionStartedAt)
  if (Number.isNaN(startedMs)) return timerDuration
  const elapsed = Math.floor((Date.now() - startedMs) / 1000)
  return Math.max(0, timerDuration - Math.max(0, elapsed))
}

export function LiveCountdown({
  timerDuration,
  questionStartedAt,
  paused = false,
  large = false,
}: LiveCountdownProps) {
  const [remaining, setRemaining] = useState(() =>
    computeRemaining(timerDuration, questionStartedAt),
  )

  useEffect(() => {
    setRemaining(computeRemaining(timerDuration, questionStartedAt))
    if (timerDuration <= 0 || !questionStartedAt || paused) return

    const id = window.setInterval(() => {
      setRemaining(computeRemaining(timerDuration, questionStartedAt))
    }, 500)

    return () => window.clearInterval(id)
  }, [timerDuration, questionStartedAt, paused])

  if (timerDuration <= 0) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#071124]/85 px-3 py-1.5 font-[var(--font-mono)] text-xs font-semibold text-slate-300">
        <Clock className="h-4 w-4 text-cyan-300" aria-hidden="true" />
        Sem limite
      </div>
    )
  }

  const isLow = remaining > 0 && remaining <= 10
  const isZero = remaining === 0

  return (
    <div
      role="timer"
      aria-live={isLow || isZero ? 'polite' : 'off'}
      className={cn(
        'inline-flex items-center gap-2 rounded-xl border font-[var(--font-mono)] font-bold transition-colors',
        large ? 'px-4 py-2 text-lg sm:text-xl' : 'px-3 py-1.5 text-sm',
        isZero && 'border-amber-400/50 bg-amber-500/15 text-amber-200',
        isLow && 'border-rose-400/60 bg-rose-500/18 text-rose-100',
        !isLow && !isZero && 'border-white/12 bg-[#071124]/85 text-slate-100',
      )}
    >
      <Clock
        className={cn(
          large ? 'h-5 w-5' : 'h-4 w-4',
          isLow ? 'text-rose-400' : isZero ? 'text-amber-300' : 'text-cyan-300',
        )}
        aria-hidden="true"
      />
      <span>{isZero ? '00:00' : formatDuration(remaining)}</span>
    </div>
  )
}
