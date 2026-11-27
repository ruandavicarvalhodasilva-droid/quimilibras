import { motion } from 'motion/react'
import { CheckCircle2, ClockAlert, XCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

interface FeedbackBannerProps {
  status: 'correct' | 'incorrect' | 'timeout'
  pointsEarned?: number
  explanation: string
  extraNote?: string
}

export function FeedbackBanner({
  status,
  pointsEarned = 0,
  explanation,
  extraNote,
}: FeedbackBannerProps) {
  const isCorrect = status === 'correct'
  const isTimeout = status === 'timeout'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      role="status"
      aria-live="polite"
      className={cn(
        'rounded-2xl border p-4 sm:p-5',
        isCorrect && 'border-emerald-400/35 bg-emerald-500/10',
        !isCorrect && 'border-rose-400/35 bg-rose-500/10',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {isCorrect ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
          ) : isTimeout ? (
            <ClockAlert className="h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
          )}
          <p
            className={cn(
              'text-sm font-semibold sm:text-base',
              isCorrect ? 'text-emerald-200' : 'text-rose-200',
            )}
          >
            {isCorrect
              ? 'Resposta correta!'
              : isTimeout
                ? 'Tempo esgotado nesta questão.'
                : 'Resposta incorreta.'}
          </p>
        </div>

        {isCorrect && pointsEarned > 0 && (
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-0.5 font-[var(--font-mono)] text-xs font-semibold text-emerald-200">
            +{pointsEarned} pts
          </span>
        )}
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{explanation}</p>

      {extraNote && (
        <p className="mt-2 text-xs leading-relaxed text-slate-400">{extraNote}</p>
      )}
    </motion.div>
  )
}
