import { Link } from 'react-router-dom'
import { Award, CheckCircle2, Home as HomeIcon, QrCode, Trophy, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { MultiplayerParticipant } from '@/types/multiplayer'
import { calculateAccuracy } from '@/utils/scoring'
import { cn } from '@/utils/cn'

interface MultiplayerPodiumProps {
  role: 'host' | 'participant'
  pin: string
  participants: MultiplayerParticipant[]
  currentParticipantId?: string | null
  onResetSession?: () => void
}

export function MultiplayerPodium({
  role,
  pin,
  participants,
  currentParticipantId,
  onResetSession,
}: MultiplayerPodiumProps) {
  const topThree = participants.slice(0, 3)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="inclusive">Partida Encerrada</Badge>
              <Badge variant="neutral">PIN {pin}</Badge>
            </div>
            <h1 className="flex items-center gap-3 text-3xl font-extrabold text-slate-50 sm:text-4xl">
              <Trophy className="h-8 w-8 text-cyan-300" aria-hidden="true" />
              Pódio e Classificação Final
            </h1>
            <p className="text-sm text-slate-300">
              Pontuação oficial calculada pelo servidor ao longo da partida.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {role === 'host' ? (
              <Link to="/multiplayer/criar" onClick={onResetSession}>
                <Button variant="primary" size="lg">
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  Iniciar Nova Sala
                </Button>
              </Link>
            ) : (
              <Link to="/entrar" onClick={onResetSession}>
                <Button variant="violet" size="lg">
                  Entrar em Outra Sala
                </Button>
              </Link>
            )}
            <Link to="/" onClick={onResetSession}>
              <Button variant="secondary" size="lg">
                <HomeIcon className="h-4 w-4" aria-hidden="true" />
                Início
              </Button>
            </Link>
          </div>
        </div>

        {/* Pódio Top 3 */}
        {topThree.length > 0 ? (
          <section aria-label="Pódio dos três primeiros colocados" className="mt-8">
            <div className="grid gap-4 sm:grid-cols-3">
              {topThree.map((p, index) => {
                const place = index + 1
                const totalAnswered = p.correct_answers + p.incorrect_answers
                const accuracy = calculateAccuracy(p.correct_answers, totalAnswered)
                const isCurrent = p.id === currentParticipantId

                return (
                  <div
                    key={p.id}
                    className={cn(
                      'flex flex-col items-center rounded-2xl border p-5 text-center',
                      place === 1 &&
                        'border-cyan-400/50 bg-gradient-to-b from-cyan-500/18 to-[#0B1730] sm:order-2 sm:-translate-y-2',
                      place === 2 &&
                        'border-violet-400/35 bg-violet-500/10 sm:order-1',
                      place === 3 &&
                        'border-blue-400/35 bg-blue-500/10 sm:order-3',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-12 w-12 items-center justify-center rounded-2xl font-[var(--font-mono)] text-lg font-extrabold',
                        place === 1 && 'bg-cyan-400 text-[#071124]',
                        place === 2 && 'bg-violet-400/25 text-violet-100 border border-violet-300/40',
                        place === 3 && 'bg-blue-400/25 text-blue-100 border border-blue-300/40',
                      )}
                    >
                      {place === 1 ? <Award className="h-6 w-6" aria-hidden="true" /> : `${place}º`}
                    </span>

                    <p className="mt-3 max-w-full truncate text-lg font-bold text-slate-50">
                      {p.nickname}
                      {isCurrent && (
                        <span className="ml-1.5 text-xs font-medium text-cyan-300">(você)</span>
                      )}
                    </p>

                    <p className="mt-1 font-[var(--font-mono)] text-2xl font-extrabold text-cyan-200">
                      {p.score} pts
                    </p>

                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      {p.correct_answers} {p.correct_answers === 1 ? 'acerto' : 'acertos'} •{' '}
                      {accuracy}% aproveitamento
                    </p>
                  </div>
                )
              })}
            </div>
          </section>
        ) : (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#071124]/70 p-8 text-center text-sm text-slate-400">
            Nenhum participante registrou pontuação nesta partida.
          </div>
        )}

        {/* Classificação completa */}
        {participants.length > 0 && (
          <section aria-label="Classificação completa" className="mt-8">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-100">
              <Users className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              Classificação Geral ({participants.length})
            </h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-white/10 bg-[#071124]/75">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-white/10 text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Pos.</th>
                    <th className="px-4 py-3 font-medium">Participante</th>
                    <th className="px-4 py-3 font-medium">Pontos</th>
                    <th className="px-4 py-3 font-medium">Acertos / Erros</th>
                    <th className="px-4 py-3 font-medium">Desempenho</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-slate-200">
                  {participants.map((p, idx) => {
                    const total = p.correct_answers + p.incorrect_answers
                    const acc = calculateAccuracy(p.correct_answers, total)
                    const isCurrent = p.id === currentParticipantId
                    return (
                      <tr
                        key={p.id}
                        className={cn(isCurrent && 'bg-cyan-500/10 text-cyan-50')}
                      >
                        <td className="px-4 py-3 font-[var(--font-mono)] font-bold text-cyan-300">
                          {idx + 1}º
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {p.nickname}
                          {isCurrent && (
                            <span className="ml-1.5 text-xs text-cyan-300">(você)</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-[var(--font-mono)] font-bold text-slate-50">
                          {p.score} pts
                        </td>
                        <td className="px-4 py-3 font-[var(--font-mono)]">
                          {p.correct_answers} / {p.incorrect_answers}
                        </td>
                        <td className="px-4 py-3 font-[var(--font-mono)] text-slate-300">
                          {acc}%
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </Card>
    </div>
  )
}
