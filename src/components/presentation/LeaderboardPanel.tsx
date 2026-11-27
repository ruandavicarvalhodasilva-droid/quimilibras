import { Award, CheckCircle2, Trophy, Users } from 'lucide-react'
import type { RankedParticipant } from '@/types/presentation'
import { cn } from '@/utils/cn'

interface LeaderboardPanelProps {
  ranked: RankedParticipant[]
  compact?: boolean
  title?: string
}

export function LeaderboardPanel({
  ranked,
  compact = false,
  title = 'Placar ao Vivo',
}: LeaderboardPanelProps) {
  return (
    <div className="surface-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-100 sm:text-base">{title}</h2>
        </div>
        <span className="inline-flex items-center gap-1 font-[var(--font-mono)] text-xs text-slate-400">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          {ranked.length}
        </span>
      </div>

      {ranked.length === 0 ? (
        <p className="mt-4 text-xs leading-relaxed text-slate-400 sm:text-sm">
          Nenhum participante cadastrado ainda. Adicione nomes para acompanhar a
          classificação em tempo real durante o Google Meet.
        </p>
      ) : (
        <ol className={cn('mt-3 space-y-2', compact && 'max-h-[260px] overflow-y-auto pr-1')}>
          {ranked.map((participant) => {
            const isFirst = participant.position === 1 && participant.score > 0
            const isTopThree = participant.position <= 3 && participant.score > 0

            return (
              <li
                key={participant.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors',
                  isFirst
                    ? 'border-cyan-400/40 bg-cyan-500/12'
                    : isTopThree
                      ? 'border-violet-400/25 bg-violet-500/8'
                      : 'border-white/8 bg-[#071124]/70',
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-[var(--font-mono)] text-xs font-bold',
                      isFirst
                        ? 'bg-cyan-400 text-[#071124]'
                        : isTopThree
                          ? 'bg-violet-500/25 text-violet-200 border border-violet-400/35'
                          : 'bg-white/8 text-slate-300',
                    )}
                    aria-label={`Posição ${participant.position}`}
                  >
                    {isFirst ? <Award className="h-4 w-4" aria-hidden="true" /> : `${participant.position}º`}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">
                      {participant.name}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-slate-400">
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      {participant.correctCount}{' '}
                      {participant.correctCount === 1 ? 'acerto' : 'acertos'}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-lg border border-white/10 bg-[#0B1730] px-2.5 py-1 font-[var(--font-mono)] text-xs font-bold text-cyan-200 sm:text-sm">
                  {participant.score} pts
                </span>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
