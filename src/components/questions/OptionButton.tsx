import { CheckCircle2, XCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const

interface OptionButtonProps {
  index: number
  label: string
  state: 'default' | 'selected' | 'correct' | 'incorrect' | 'dimmed'
  disabled?: boolean
  large?: boolean
  onClick: () => void
}

export function OptionButton({
  index,
  label,
  state,
  disabled = false,
  large = false,
  onClick,
}: OptionButtonProps) {
  const letter = OPTION_LETTERS[index] ?? String(index + 1)

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={`Alternativa ${letter}: ${label}`}
      className={cn(
        'group flex w-full items-center gap-3.5 rounded-2xl border text-left transition-all duration-150 cursor-pointer disabled:cursor-default',
        large ? 'px-5 py-4 sm:px-6 sm:py-5' : 'px-4 py-3.5 sm:px-5 sm:py-4',
        state === 'default' &&
          'border-white/12 bg-[#0B1730]/90 text-slate-100 hover:border-cyan-400/50 hover:bg-[#112244]',
        state === 'selected' &&
          'border-cyan-400 bg-cyan-500/15 text-white shadow-md shadow-cyan-950/40',
        state === 'correct' &&
          'border-emerald-400 bg-emerald-500/15 text-emerald-50 shadow-md shadow-emerald-950/40',
        state === 'incorrect' &&
          'border-rose-400 bg-rose-500/15 text-rose-50 shadow-md shadow-rose-950/40',
        state === 'dimmed' && 'border-white/8 bg-[#091327]/70 text-slate-400 opacity-65',
      )}
    >
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-xl border font-[var(--font-mono)] font-semibold transition-colors',
          large ? 'h-10 w-10 text-base' : 'h-8 w-8 text-xs',
          state === 'default' &&
            'border-white/15 bg-white/6 text-slate-200 group-hover:border-cyan-400/50 group-hover:text-cyan-200',
          state === 'selected' && 'border-cyan-300 bg-cyan-400/20 text-cyan-100',
          state === 'correct' && 'border-emerald-300 bg-emerald-400/20 text-emerald-100',
          state === 'incorrect' && 'border-rose-300 bg-rose-400/20 text-rose-100',
          state === 'dimmed' && 'border-white/10 bg-white/4 text-slate-500',
        )}
      >
        {letter}
      </span>

      <span className={cn('flex-1 leading-snug font-medium', large ? 'text-lg sm:text-xl' : 'text-sm sm:text-base')}>
        {label}
      </span>

      {state === 'correct' && (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
      )}
      {state === 'incorrect' && (
        <XCircle className="h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
      )}
    </button>
  )
}
