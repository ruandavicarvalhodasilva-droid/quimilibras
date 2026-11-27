import { cn } from '@/utils/cn'

interface ProgressProps {
  value: number
  max?: number
  label?: string
  className?: string
  indicatorClassName?: string
}

export function Progress({
  value,
  max = 100,
  label = 'Progresso',
  className,
  indicatorClassName,
}: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(percentage)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        'h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90 border border-white/8',
        className,
      )}
    >
      <div
        className={cn(
          'h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#7C3AED] transition-all duration-300 ease-out',
          indicatorClassName,
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}
