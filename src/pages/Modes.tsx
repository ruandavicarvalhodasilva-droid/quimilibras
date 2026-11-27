import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  FlaskConical,
  Hand,
  Layers,
  MonitorPlay,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { MolecularBackdrop } from '@/components/layout/MolecularBackdrop'
import { CHEMISTRY_QUESTIONS } from '@/data/questions'
import { LIBRAS_QUESTIONS } from '@/data/libras'
import { INCLUSIVE_ROUNDS } from '@/data/inclusive'
import { LIBRAS_SIGN_REGISTRY } from '@/avatar/library/registry'
import {
  DEFAULT_GAME_SETTINGS,
  STORAGE_KEYS,
  getBestScoreByMode,
  useLocalStorage,
} from '@/hooks/useLocalStorage'
import type { DifficultyFilter, GameMode, GameSettings } from '@/types/game'
import { getDifficultyLabel, getModeRoute } from '@/utils/scoring'
import { cn } from '@/utils/cn'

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

export default function Modes() {
  const navigate = useNavigate()
  const [settings, setSettings] = useLocalStorage<GameSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_GAME_SETTINGS,
  )

  const countByDifficulty = (mode: GameMode, filter: DifficultyFilter): number => {
    if (mode === 'chemistry') {
      return filter === 'todas'
        ? CHEMISTRY_QUESTIONS.length
        : CHEMISTRY_QUESTIONS.filter((q) => q.difficulty === filter).length
    }
    if (mode === 'libras') {
      return filter === 'todas'
        ? LIBRAS_QUESTIONS.length
        : LIBRAS_QUESTIONS.filter((q) => q.difficulty === filter).length
    }
    const rounds =
      filter === 'todas'
        ? INCLUSIVE_ROUNDS
        : INCLUSIVE_ROUNDS.filter((r) => r.difficulty === filter)
    return rounds.reduce((acc, round) => acc + round.pairs.length, 0)
  }

  const modalities = [
    {
      id: 'libras' as GameMode,
      title: 'Reconhecendo Libras',
      badge: 'Língua & Conceito',
      badgeVariant: 'libras' as const,
      icon: Hand,
      accent: 'text-violet-300 bg-violet-500/15 border-violet-400/25',
      buttonVariant: 'violet' as const,
      description:
        'Observe o quadro dedicado ao sinal em Libras (com suporte a vídeos/imagens validados e legendas CC) e identifique o conceito químico correspondente.',
      objective:
        'Desenvolver o reconhecimento de termos científicos da Química em Libras com respeito linguístico.',
      unitLabel: 'questões',
      count: countByDifficulty('libras', settings.difficulty),
      bestScore: getBestScoreByMode('libras'),
    },
    {
      id: 'chemistry' as GameMode,
      title: 'Desafio Químico',
      badge: '7 Eixos Científicos',
      badgeVariant: 'chemistry' as const,
      icon: FlaskConical,
      accent: 'text-blue-300 bg-blue-500/15 border-blue-400/25',
      buttonVariant: 'primary' as const,
      description:
        'Teste seus conhecimentos sobre átomos, elementos químicos, moléculas, substâncias, ligações, transformações químicas e tabela periódica.',
      objective:
        'Consolidar conceitos fundamentais da Química Geral com explicações científicas detalhadas.',
      unitLabel: 'questões',
      count: countByDifficulty('chemistry', settings.difficulty),
      bestScore: getBestScoreByMode('chemistry'),
    },
    {
      id: 'inclusive' as GameMode,
      title: 'Conexão Inclusiva',
      badge: 'Associação Multimodal',
      badgeVariant: 'inclusive' as const,
      icon: Layers,
      accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/25',
      buttonVariant: 'primary' as const,
      description:
        'Associe conceitos químicos, ilustrações moleculares e registros de sinais em Libras às suas propriedades e definições científicas corretas.',
      objective:
        'Integrar linguagem científica, representação visual e comunicação inclusiva em pares interativos.',
      unitLabel: 'associações',
      count: countByDifficulty('inclusive', settings.difficulty),
      bestScore: getBestScoreByMode('inclusive'),
    },
  ]

  const handleStartMode = (mode: GameMode) => {
    navigate(getModeRoute(mode))
  }

  return (
    <div className="relative">
      <MolecularBackdrop />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Cabeçalho */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-cyan-300"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar para a Home
            </Link>
            <h1 className="text-3xl font-extrabold text-slate-50 sm:text-4xl">
              Central de Desafios
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Configure o nível de dificuldade e o cronômetro da sessão e escolha uma das
              quatro modalidades interativas do QUIMILIBRAS — incluindo o novo quiz 3D{' '}
              <strong className="text-cyan-200">Qual é o sinal?</strong>.
            </p>
          </div>

          <Link to="/apresentacao">
            <Button variant="presentation" size="md">
              <MonitorPlay className="h-4 w-4" aria-hidden="true" />
              Modo Apresentação (Meet)
            </Button>
          </Link>
        </div>

        {/* Painel de Configurações Persistidas em LocalStorage */}
        <section
          aria-labelledby="titulo-configuracoes-sessao"
          className="surface-card mt-8 rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <SlidersHorizontal className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <h2 id="titulo-configuracoes-sessao" className="text-sm font-semibold text-slate-100">
              Configurações da Sessão
            </h2>
            <span className="ml-auto text-xs font-normal text-slate-400">
              Salvo automaticamente
            </span>
          </div>

          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            {/* Filtro de Dificuldade */}
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Nível de Dificuldade
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Selecionar nível de dificuldade">
                {DIFFICULTY_OPTIONS.map((option) => {
                  const active = settings.difficulty === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, difficulty: option.value }))
                      }
                      className={cn(
                        'rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm',
                        active
                          ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                          : 'border-white/10 bg-[#071124]/70 text-slate-300 hover:border-white/25 hover:text-white',
                      )}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Configuração de Cronômetro */}
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                <Clock className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                Cronômetro por Questão / Rodada
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Selecionar tempo do cronômetro">
                {TIMER_OPTIONS.map((option) => {
                  const active = settings.secondsPerQuestion === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSettings((prev) => ({
                          ...prev,
                          secondsPerQuestion: option.value,
                        }))
                      }
                      className={cn(
                        'rounded-xl border px-3.5 py-2 font-[var(--font-mono)] text-xs font-medium transition-colors cursor-pointer sm:text-sm',
                        active
                          ? 'border-blue-400 bg-blue-500/18 text-blue-100'
                          : 'border-white/10 bg-[#071124]/70 text-slate-300 hover:border-white/25 hover:text-white',
                      )}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Cards das 4 Modalidades (incluindo Quiz 3D "Qual é o sinal?") */}
        <section
          aria-labelledby="titulo-lista-modalidades"
          className="mt-8 grid gap-6 md:grid-cols-2"
        >
          <h2 id="titulo-lista-modalidades" className="sr-only">
            Modalidades disponíveis
          </h2>

          {/* Novo Modo: Quiz 3D "Qual é o sinal?" (Biblioteca de 8 Sinais Experimentais) */}
          {(() => {
            const readyCount = LIBRAS_SIGN_REGISTRY.filter(
              (s) => s.availability === 'ready_experimental',
            ).length
            let quizBest = 0
            try {
              const raw = window.localStorage.getItem('quimilibras_best_sign_quiz')
              quizBest = raw ? Number(raw) || 0 : 0
            } catch {
              quizBest = 0
            }

            return (
              <Card
                interactive
                className="flex flex-col justify-between border-cyan-400/30 bg-gradient-to-b from-[#0E1E3B]/95 to-[#09142A]/95"
              >
                <div>
                  <CardHeader className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
                        <Sparkles className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <Badge variant="libras">Avatar 3D • {readyCount} Sinais</Badge>
                    </div>

                    <div className="space-y-2">
                      <CardTitle className="text-xl">Qual é o sinal?</CardTitle>
                      <CardDescription>
                        Observe o avatar 3D reproduzindo em loop os sinais experimentais da
                        Biblioteca do QUIMILIBRAS e escolha entre 4 conceitos químicos qual sinal
                        está sendo executado.
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="rounded-xl border border-amber-400/20 bg-amber-500/8 p-3.5 text-xs leading-relaxed text-amber-100/90">
                      <span className="font-semibold text-amber-200">
                        Estudo experimental:{' '}
                      </span>
                      REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Carregamento sob
                      demanda em canvas 3D único.
                    </div>

                    <dl className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl border border-white/8 bg-white/3 p-3">
                        <dt className="text-slate-400">Formato</dt>
                        <dd className="mt-1 font-semibold text-slate-100">4 alternativas</dd>
                      </div>
                      <div className="rounded-xl border border-white/8 bg-white/3 p-3">
                        <dt className="text-slate-400">Conteúdo</dt>
                        <dd className="mt-1 font-[var(--font-mono)] font-semibold text-cyan-200">
                          {readyCount} sinais 3D
                        </dd>
                      </div>
                    </dl>

                    {quizBest > 0 && (
                      <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-500/8 px-3.5 py-2 text-xs text-emerald-200">
                        <span className="inline-flex items-center gap-1.5">
                          <Trophy className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          Melhor pontuação local
                        </span>
                        <span className="font-[var(--font-mono)] font-semibold">
                          {quizBest} pts
                        </span>
                      </div>
                    )}
                  </CardContent>
                </div>

                <CardFooter className="border-t border-white/8 pt-4">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={readyCount < 4}
                    onClick={() => navigate('/jogar/qual-sinal')}
                  >
                    Iniciar Qual é o sinal?
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </CardFooter>
              </Card>
            )
          })()}
          {modalities.map((mode) => {
            const Icon = mode.icon
            return (
              <Card key={mode.id} interactive className="flex flex-col justify-between">
                <div>
                  <CardHeader className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${mode.accent}`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <Badge variant={mode.badgeVariant}>{mode.badge}</Badge>
                    </div>

                    <div className="space-y-2">
                      <CardTitle className="text-xl">{mode.title}</CardTitle>
                      <CardDescription>{mode.description}</CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="rounded-xl border border-white/8 bg-[#071124]/65 p-3.5 text-xs leading-relaxed text-slate-300">
                      <span className="font-semibold text-slate-100">
                        Objetivo pedagógico:{' '}
                      </span>
                      {mode.objective}
                    </div>

                    <dl className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl border border-white/8 bg-white/3 p-3">
                        <dt className="text-slate-400">Dificuldade</dt>
                        <dd className="mt-1 font-semibold text-slate-100">
                          {getDifficultyLabel(settings.difficulty)}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-white/8 bg-white/3 p-3">
                        <dt className="text-slate-400">Conteúdo</dt>
                        <dd className="mt-1 font-[var(--font-mono)] font-semibold text-cyan-200">
                          {mode.count} {mode.unitLabel}
                        </dd>
                      </div>
                    </dl>

                    {mode.bestScore > 0 && (
                      <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-500/8 px-3.5 py-2 text-xs text-emerald-200">
                        <span className="inline-flex items-center gap-1.5">
                          <Trophy className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          Melhor pontuação local
                        </span>
                        <span className="font-[var(--font-mono)] font-semibold">
                          {mode.bestScore} pts
                        </span>
                      </div>
                    )}
                  </CardContent>
                </div>

                <CardFooter className="border-t border-white/8 pt-4">
                  <Button
                    variant={mode.buttonVariant}
                    size="lg"
                    className="w-full"
                    disabled={mode.count === 0}
                    onClick={() => handleStartMode(mode.id)}
                  >
                    Iniciar {mode.title}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </section>
      </div>
    </div>
  )
}
