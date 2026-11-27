import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Hand,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MolecularBackdrop } from '@/components/layout/MolecularBackdrop'
import type { AvatarAnimationClip } from '@/avatar/types'
import {
  LIBRAS_SIGN_REGISTRY,
  type LibrasSignCatalogEntry,
  type LibrasSignId,
} from '@/avatar/library/registry'
import { loadLibrasSign } from '@/avatar/library/signLoader'
import type { AvatarCameraPreset } from '@/components/game/LibrasAvatar3D'
import { cn } from '@/utils/cn'

const LibrasAvatar3D = lazy(() => import('@/components/game/LibrasAvatar3D'))

const EXPERIMENTAL_NOTICE = 'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE.'
const BEST_SCORE_KEY = 'quimilibras_best_sign_quiz'
const POINTS_NO_HINT = 100
const POINTS_WITH_HINT = 70
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const

const SIGN_HINTS: Record<LibrasSignId, string> = {
  atomo:
    "É o menor 'tijolinho' básico que forma toda a matéria ao nosso redor, com núcleo e elétrons girando em volta.",
  agua: 'Líquido essencial à vida (H₂O), presente na chuva, nos rios e no nosso corpo.',
  molecula:
    'Surge quando dois ou mais átomos se juntam e formam um grupo unido, como o oxigênio que respiramos.',
  'ligacao-quimica': "É a 'cola' ou força que mantém os átomos presos uns aos outros.",
  'tabela-periodica':
    'É o grande quadro organizado em linhas e colunas que reúne todos os elementos conhecidos.',
  'reacao-quimica':
    'Acontece quando substâncias se transformam em outras novas — como o ferro enferrujando ou um bolo assando.',
  'elemento-quimico':
    'É um tipo específico de átomo com identidade própria, como o Ouro, o Ferro ou o Oxigênio.',
  'substancia-pura':
    'É um material formado por um único tipo de componente, sem mistura com outras coisas.',
}

interface QuizRound {
  target: LibrasSignCatalogEntry
  options: LibrasSignCatalogEntry[]
}

interface RoundHistoryItem {
  target: LibrasSignCatalogEntry
  selectedId: string
  isCorrect: boolean
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function buildQuizRounds(pool: readonly LibrasSignCatalogEntry[]): QuizRound[] {
  const orderedTargets = shuffleArray(pool)
  return orderedTargets.map((target) => {
    const distractors = shuffleArray(pool.filter((item) => item.id !== target.id)).slice(0, 3)
    const options = shuffleArray([target, ...distractors])
    return { target, options }
  })
}

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY)
    const parsed = raw ? Number(raw) : 0
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  } catch {
    return 0
  }
}

function writeBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score))
  } catch {
    // ignora restrições de storage
  }
}

export default function SignQuizGame() {
  const readySigns = useMemo(
    () => LIBRAS_SIGN_REGISTRY.filter((entry) => entry.availability === 'ready_experimental'),
    [],
  )

  const [rounds, setRounds] = useState<QuizRound[]>(() => buildQuizRounds(readySigns))
  const [roundIndex, setRoundIndex] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hintRevealed, setHintRevealed] = useState(false)
  const [lastEarnedPoints, setLastEarnedPoints] = useState(0)
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState<number>(() => readBestScore())
  const [history, setHistory] = useState<RoundHistoryItem[]>([])
  const [finished, setFinished] = useState(false)

  // Controle leve do visualizador 3D (canvas único preservado entre rodadas)
  const [activeClip, setActiveClip] = useState<AvatarAnimationClip | null>(null)
  const [clipLoading, setClipLoading] = useState(true)
  const [clipError, setClipError] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [speed, setSpeed] = useState<number>(1)
  const [cameraPreset, setCameraPreset] = useState<AvatarCameraPreset>('waist-up')
  const [resetSignal, setResetSignal] = useState(0)

  const currentRound = rounds[roundIndex]
  const totalRounds = rounds.length
  const isAnswered = selectedId !== null
  const isCorrect = isAnswered && currentRound ? selectedId === currentRound.target.id : false

  // Carrega sob demanda o clipe da rodada atual via signLoader.ts
  useEffect(() => {
    if (finished || !currentRound) return
    let cancelled = false
    setClipLoading(true)
    setClipError(null)

    loadLibrasSign(currentRound.target.id).then((res) => {
      if (cancelled) return
      if (res.ok) {
        setActiveClip(res.clip)
        setIsPlaying(true)
      } else {
        setClipError(res.reason)
      }
      setClipLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [currentRound, finished])

  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (isAnswered || !currentRound) return
      setSelectedId(optionId)
      const hit = optionId === currentRound.target.id
      const earned = hit ? (hintRevealed ? POINTS_WITH_HINT : POINTS_NO_HINT) : 0
      setLastEarnedPoints(earned)
      const nextScore = score + earned
      if (hit) {
        setScore(nextScore)
        if (nextScore > bestScore) {
          setBestScore(nextScore)
          writeBestScore(nextScore)
        }
      }
      setHistory((prev) => [
        ...prev,
        { target: currentRound.target, selectedId: optionId, isCorrect: hit },
      ])
    },
    [bestScore, currentRound, hintRevealed, isAnswered, score],
  )

  const handleNextRound = useCallback(() => {
    if (roundIndex + 1 >= totalRounds) {
      setFinished(true)
      return
    }
    setSelectedId(null)
    setHintRevealed(false)
    setLastEarnedPoints(0)
    setRoundIndex((prev) => prev + 1)
  }, [roundIndex, totalRounds])

  const handlePlayAgain = useCallback(() => {
    setRounds(buildQuizRounds(readySigns))
    setRoundIndex(0)
    setSelectedId(null)
    setHintRevealed(false)
    setLastEarnedPoints(0)
    setScore(0)
    setHistory([])
    setFinished(false)
    setIsPlaying(true)
    setCameraPreset('waist-up')
    setResetSignal((n) => n + 1)
  }, [readySigns])

  const hits = history.filter((h) => h.isCorrect).length
  const progressPct = totalRounds > 0 ? Math.round(((roundIndex + (isAnswered ? 1 : 0)) / totalRounds) * 100) : 0

  return (
    <div className="relative">
      <MolecularBackdrop />

      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
        {/* Cabeçalho superior compacto para caber em 1280×720 */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <Link
              to="/modos"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-cyan-300 sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Voltar para Central de Desafios
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-50 sm:text-2xl">
                Qual é o sinal?
              </h1>
              <Badge variant="libras">Biblioteca 3D • {totalRounds} Sinais</Badge>
            </div>
          </div>

          {/* Placar e Progresso */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-white/10 bg-[#0B1730]/85 px-3.5 py-1.5 text-xs">
              <span className="text-slate-400">Rodada</span>
              <p className="font-[var(--font-mono)] text-sm font-bold text-cyan-200">
                {finished ? `${totalRounds}/${totalRounds}` : `${roundIndex + 1}/${totalRounds}`}
              </p>
            </div>
            <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-1.5 text-xs">
              <span className="text-cyan-200/80">Pontuação</span>
              <p className="font-[var(--font-mono)] text-sm font-bold text-cyan-100">
                {score} pts
              </p>
            </div>
            {bestScore > 0 && (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-1.5 text-xs">
                <span className="inline-flex items-center gap-1 text-emerald-200/80">
                  <Trophy className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  Recorde
                </span>
                <p className="font-[var(--font-mono)] text-sm font-bold text-emerald-200">
                  {bestScore} pts
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Barra de progresso */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-300"
            style={{ width: `${finished ? 100 : progressPct}%` }}
          />
        </div>

        {/* Aviso experimental permanente (sem revelar o nome do sinal) */}
        <div
          role="note"
          className="mt-3 flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-100"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          <span>
            <strong className="font-semibold">{EXPERIMENTAL_NOTICE}</strong>{' '}
            Observe a execução do avatar 3D e selecione o conceito químico correspondente.
          </span>
        </div>

        {finished ? (
          /* Tela de Resumo Final */
          <Card className="mt-6 overflow-hidden border-cyan-400/25 bg-[#0B1730]/90">
            <CardHeader className="border-b border-white/10 pb-6 text-center">
              <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                <Award className="h-7 w-7" aria-hidden="true" />
              </div>
              <CardTitle className="text-2xl font-extrabold text-slate-50 sm:text-3xl">
                Desafio Concluído!
              </CardTitle>
              <p className="mt-1 text-sm text-slate-300">
                Você concluiu todas as {totalRounds} rodadas do modo <strong>Qual é o sinal?</strong>.
              </p>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#071124]/80 p-4 text-center">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Pontuação Final</p>
                  <p className="mt-1 font-[var(--font-mono)] text-2xl font-extrabold text-cyan-200">
                    {score} pts
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#071124]/80 p-4 text-center">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Acertos</p>
                  <p className="mt-1 font-[var(--font-mono)] text-2xl font-extrabold text-emerald-300">
                    {hits}/{totalRounds}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#071124]/80 p-4 text-center">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Aproveitamento</p>
                  <p className="mt-1 font-[var(--font-mono)] text-2xl font-extrabold text-violet-300">
                    {totalRounds > 0 ? Math.round((hits / totalRounds) * 100) : 0}%
                  </p>
                </div>
              </div>

              {/* Revisão das rodadas */}
              <div>
                <h2 className="mb-3 text-sm font-semibold text-slate-200">
                  Resumo das rodadas
                </h2>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {history.map((item, idx) => (
                    <div
                      key={`${item.target.id}-${idx}`}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm',
                        item.isCorrect
                          ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-100'
                          : 'border-rose-400/25 bg-rose-500/10 text-rose-100',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {idx + 1}. {item.target.concept}
                        </p>
                        <p className="truncate text-xs text-slate-300/80">
                          {item.target.category}
                        </p>
                      </div>
                      {item.isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button variant="primary" size="lg" onClick={handlePlayAgain}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Jogar novamente
                </Button>
                <Link to="/avatar-3d?study=atomo&mode=view">
                  <Button variant="violet" size="lg">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Explorar Biblioteca 3D
                  </Button>
                </Link>
                <Link to="/modos">
                  <Button variant="outline" size="lg">
                    Central de Desafios
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Área Principal do Quiz (Canvas 3D único + 4 Alternativas) */
          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            {/* Coluna do Avatar 3D (Canvas único preservado em todas as rodadas) */}
            <div className="lg:col-span-7">
              <div className="surface-card overflow-hidden rounded-2xl border border-white/10 p-3">
                <div className="relative h-[340px] w-full overflow-hidden rounded-xl sm:h-[410px]">
                  <Suspense
                    fallback={
                      <div className="flex h-full w-full items-center justify-center bg-[#071124] text-sm text-slate-400">
                        Carregando avatar 3D...
                      </div>
                    }
                  >
                    <LibrasAvatar3D
                      animationClip={activeClip}
                      isPlaying={isPlaying}
                      speed={speed}
                      smoothDamping={true}
                      eyeTrackingEnabled={false}
                      cameraPreset={cameraPreset}
                      backgroundTone="light-neutral"
                      resetSignal={resetSignal}
                      badgeText={EXPERIMENTAL_NOTICE}
                      className="h-full w-full"
                    />
                  </Suspense>

                  {clipLoading && (
                    <div className="pointer-events-none absolute right-3 top-3 rounded-lg bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-cyan-200 backdrop-blur-sm">
                      Carregando sinal...
                    </div>
                  )}

                  {clipError && (
                    <div className="absolute inset-x-3 top-3 rounded-lg border border-rose-400/40 bg-rose-950/90 px-3 py-2 text-xs text-rose-100">
                      {clipError}
                    </div>
                  )}
                </div>

                {/* Controles rápidos de reprodução e câmera */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#071124]/80 px-3 py-1.5 font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200 cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          Pausar
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          Reproduzir
                        </>
                      )}
                    </button>

                    {[0.75, 1, 1.25].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSpeed(s)}
                        className={cn(
                          'rounded-lg border px-2.5 py-1.5 font-[var(--font-mono)] transition-colors cursor-pointer',
                          speed === s
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                            : 'border-white/10 bg-[#071124]/60 text-slate-400 hover:text-slate-200',
                        )}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCameraPreset('waist-up')}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 transition-colors cursor-pointer',
                        cameraPreset === 'waist-up'
                          ? 'border-blue-400 bg-blue-500/20 text-blue-100'
                          : 'border-white/10 bg-[#071124]/60 text-slate-400 hover:text-slate-200',
                      )}
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Frontal
                    </button>
                    <button
                      type="button"
                      onClick={() => setCameraPreset('hands-closeup')}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 transition-colors cursor-pointer',
                        cameraPreset === 'hands-closeup'
                          ? 'border-blue-400 bg-blue-500/20 text-blue-100'
                          : 'border-white/10 bg-[#071124]/60 text-slate-400 hover:text-slate-200',
                      )}
                    >
                      <Hand className="h-3.5 w-3.5" aria-hidden="true" />
                      Mãos
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetSignal((n) => n + 1)}
                      title="Recentralizar câmera"
                      className="rounded-lg border border-white/10 bg-[#071124]/60 p-1.5 text-slate-400 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Coluna das Alternativas, Dica Acessível e Feedback */}
            <div className="flex flex-col gap-3 lg:col-span-5">
              <Card className="border-white/10 bg-[#0B1730]/85">
                <CardHeader className="space-y-2 pb-2.5 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                      Rodada {roundIndex + 1} de {totalRounds}
                    </p>
                    {!isAnswered && !hintRevealed && (
                      <button
                        type="button"
                        onClick={() => setHintRevealed(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-200 transition-colors hover:border-amber-300/60 hover:bg-amber-500/20 cursor-pointer"
                      >
                        <Lightbulb className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                        Ver dica
                      </button>
                    )}
                  </div>

                  <CardTitle className="text-base font-bold text-slate-50 sm:text-lg">
                    Qual conceito químico o avatar está sinalizando?
                  </CardTitle>

                  {/* Dica acessível em linguagem cotidiana (opcional, não entrega o nome do conceito) */}
                  {hintRevealed && currentRound && (
                    <div
                      role="note"
                      className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-100"
                    >
                      <div className="mb-0.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
                          <Lightbulb className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                          Dica do cotidiano
                        </span>
                        <span className="font-[var(--font-mono)] text-[11px] text-amber-200/80">
                          +{POINTS_WITH_HINT} pts com dica
                        </span>
                      </div>
                      <p>{SIGN_HINTS[currentRound.target.id]}</p>
                    </div>
                  )}
                </CardHeader>

                <CardContent className="space-y-2 pb-4">
                  {currentRound?.options.map((opt, idx) => {
                    const isSelected = selectedId === opt.id
                    const isTarget = opt.id === currentRound.target.id

                    let stateClass =
                      'border-white/12 bg-[#071124]/75 text-slate-100 hover:border-cyan-400/60 hover:bg-cyan-500/10'
                    if (isAnswered) {
                      if (isTarget) {
                        stateClass =
                          'border-emerald-400 bg-emerald-500/18 text-emerald-100 ring-1 ring-emerald-400/40'
                      } else if (isSelected) {
                        stateClass = 'border-rose-400 bg-rose-500/18 text-rose-100'
                      } else {
                        stateClass = 'border-white/8 bg-[#071124]/45 text-slate-500'
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(opt.id)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all',
                          !isAnswered && 'cursor-pointer',
                          stateClass,
                        )}
                      >
                        <span
                          className={cn(
                            'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-[var(--font-mono)] text-xs font-bold',
                            isAnswered && isTarget
                              ? 'border-emerald-400/60 bg-emerald-500/25 text-emerald-200'
                              : isAnswered && isSelected
                                ? 'border-rose-400/60 bg-rose-500/25 text-rose-200'
                                : 'border-white/15 bg-white/5 text-cyan-200',
                          )}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="flex-1 text-sm font-semibold">
                          {opt.concept}
                        </span>
                        {isAnswered && isTarget && (
                          <CheckCircle2
                            className="h-4.5 w-4.5 shrink-0 text-emerald-400"
                            aria-hidden="true"
                          />
                        )}
                        {isAnswered && isSelected && !isTarget && (
                          <XCircle className="h-4.5 w-4.5 shrink-0 text-rose-400" aria-hidden="true" />
                        )}
                      </button>
                    )
                  })}
                </CardContent>
              </Card>

              {/* Feedback imediato + Botão Próxima Rodada */}
              {isAnswered && currentRound && (
                <div
                  role="status"
                  aria-live="polite"
                  className={cn(
                    'rounded-2xl border p-3.5',
                    isCorrect
                      ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-100'
                      : 'border-rose-400/35 bg-rose-500/12 text-rose-100',
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    {isCorrect ? (
                      <CheckCircle2
                        className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-400"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm font-bold">
                        {isCorrect
                          ? `Correto! +${lastEarnedPoints} pontos${hintRevealed ? ' (com dica)' : ''}`
                          : `Incorreto — o sinal é "${currentRound.target.concept}"`}
                      </p>
                      <p className="text-xs text-slate-200/85">
                        Eixo: <strong>{currentRound.target.category}</strong> • Revisão{' '}
                        <span className="font-[var(--font-mono)]">
                          {currentRound.target.revision}
                        </span>
                      </p>
                    </div>
                  </div>

                  <Button
                    variant={isCorrect ? 'primary' : 'violet'}
                    size="md"
                    className="mt-3 w-full"
                    onClick={handleNextRound}
                  >
                    {roundIndex + 1 >= totalRounds ? 'Ver resultado final' : 'Próxima rodada'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
