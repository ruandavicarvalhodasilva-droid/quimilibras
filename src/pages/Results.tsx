import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Clock,
  Home as HomeIcon,
  Layers,
  Percent,
  RotateCcw,
  Trash2,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  clearSessionHistory,
  getLastSessionResult,
  getSessionHistory,
} from '@/hooks/useLocalStorage'
import type { SessionResult } from '@/types/game'
import {
  formatDuration,
  getDifficultyLabel,
  getModeRoute,
} from '@/utils/scoring'

export default function Results() {
  const navigate = useNavigate()
  const [result] = useState<SessionResult | null>(() => getLastSessionResult())
  const [history, setHistory] = useState<SessionResult[]>(() => getSessionHistory())

  const handleClearHistory = () => {
    clearSessionHistory()
    setHistory([])
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-8 text-center">
          <Trophy className="mx-auto h-10 w-10 text-cyan-300" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-slate-50">
            Nenhuma sessão concluída ainda
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Escolha uma modalidade na Central de Desafios para registrar sua pontuação e
            acompanhar seu aproveitamento.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/modos">
              <Button variant="primary">Ir para a Central de Desafios</Button>
            </Link>
            <Link to="/">
              <Button variant="secondary">Voltar ao Início</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Resumo Principal */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="inclusive">Sessão Concluída</Badge>
              <Badge variant="default">{result.modeLabel}</Badge>
              <Badge variant="neutral">{getDifficultyLabel(result.difficulty)}</Badge>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-50 sm:text-4xl">
              Resultados da Experiência
            </h1>
            <p className="text-sm text-slate-300">
              Confira seu desempenho, revise as explicações científicas e reinicie quando
              desejar.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate(getModeRoute(result.mode))}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reiniciar Modalidade
            </Button>
            <Link to="/modos">
              <Button variant="secondary" size="lg">
                <Layers className="h-4 w-4" aria-hidden="true" />
                Outras Modalidades
              </Button>
            </Link>
            <Link to="/">
              <Button variant="ghost" size="lg">
                <HomeIcon className="h-4 w-4" aria-hidden="true" />
                Início
              </Button>
            </Link>
          </div>
        </div>

        {/* Grade de Métricas */}
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/8 p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-cyan-200">
              <Trophy className="h-4 w-4" aria-hidden="true" />
              Pontuação Total
            </dt>
            <dd className="mt-2 font-[var(--font-mono)] text-2xl font-bold text-slate-50">
              {result.score}
            </dd>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/8 p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Acertos
            </dt>
            <dd className="mt-2 font-[var(--font-mono)] text-2xl font-bold text-emerald-100">
              {result.correctCount}
            </dd>
          </div>

          <div className="rounded-2xl border border-rose-400/25 bg-rose-500/8 p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-rose-200">
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Erros
            </dt>
            <dd className="mt-2 font-[var(--font-mono)] text-2xl font-bold text-rose-100">
              {result.errorCount}
            </dd>
          </div>

          <div className="rounded-2xl border border-violet-400/25 bg-violet-500/8 p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-violet-200">
              <Percent className="h-4 w-4" aria-hidden="true" />
              Aproveitamento
            </dt>
            <dd className="mt-2 font-[var(--font-mono)] text-2xl font-bold text-violet-100">
              {result.accuracyPercent}%
            </dd>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#071124]/80 p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Clock className="h-4 w-4 text-blue-400" aria-hidden="true" />
              Tempo Utilizado
            </dt>
            <dd className="mt-2 font-[var(--font-mono)] text-2xl font-bold text-slate-100">
              {formatDuration(result.elapsedSeconds)}
            </dd>
          </div>
        </dl>

        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Aproveitamento geral</span>
            <span className="font-[var(--font-mono)] font-semibold text-cyan-200">
              {result.accuracyPercent}%
            </span>
          </div>
          <Progress
            value={result.accuracyPercent}
            max={100}
            label={`Aproveitamento de ${result.accuracyPercent}%`}
          />
        </div>
      </Card>

      {/* Revisão Comentada */}
      {result.review.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <h2 className="text-xl font-semibold tracking-tight text-slate-50">
              Revisão Comentada da Sessão
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.review.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="rounded-2xl border border-white/10 bg-[#071124]/75 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-100">
                    {idx + 1}. {item.title}
                  </p>
                  <Badge variant={item.correct ? 'success' : 'warning'} className="shrink-0">
                    {item.correct ? 'Acerto' : 'Revisar'}
                  </Badge>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs">
                  <span className="text-slate-300">
                    Sua resposta:{' '}
                    <strong className={item.correct ? 'text-emerald-300' : 'text-rose-300'}>
                      {item.userAnswer}
                    </strong>
                  </span>
                  {!item.correct && (
                    <span className="text-slate-300">
                      Correta:{' '}
                      <strong className="text-emerald-300">{item.correctAnswer}</strong>
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {item.explanation}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Histórico Local */}
      {history.length > 0 && (
        <Card className="mt-6">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-slate-50">
              Histórico Recente (LocalStorage)
            </h2>
            <Button variant="ghost" size="sm" onClick={handleClearHistory}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Limpar histórico
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-white/10 text-slate-400">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Modalidade</th>
                    <th className="py-2 pr-4 font-medium">Pontos</th>
                    <th className="py-2 pr-4 font-medium">Acertos / Erros</th>
                    <th className="py-2 pr-4 font-medium">Aproveitamento</th>
                    <th className="py-2 font-medium">Tempo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-slate-200">
                  {history.slice(0, 6).map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2.5 pr-4 font-medium">{entry.modeLabel}</td>
                      <td className="py-2.5 pr-4 font-[var(--font-mono)] text-cyan-200">
                        {entry.score} pts
                      </td>
                      <td className="py-2.5 pr-4 font-[var(--font-mono)]">
                        {entry.correctCount} / {entry.errorCount}
                      </td>
                      <td className="py-2.5 pr-4 font-[var(--font-mono)]">
                        {entry.accuracyPercent}%
                      </td>
                      <td className="py-2.5 font-[var(--font-mono)] text-slate-400">
                        {formatDuration(entry.elapsedSeconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
