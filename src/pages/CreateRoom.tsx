import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  FlaskConical,
  Hand,
  Layers,
  Loader2,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { MolecularBackdrop } from '@/components/layout/MolecularBackdrop'
import { SupabaseUnavailableNotice } from '@/components/multiplayer/SupabaseUnavailableNotice'
import { isSupabaseConfigured } from '@/lib/supabase'
import { createRoom, MultiplayerServiceError } from '@/services/multiplayer/roomService'
import { saveHostSession } from '@/utils/multiplayerSession'
import type { DifficultyFilter } from '@/types/game'
import type { MultiplayerGameMode } from '@/types/multiplayer'
import { cn } from '@/utils/cn'

const MODE_OPTIONS: {
  value: MultiplayerGameMode
  label: string
  description: string
  icon: typeof FlaskConical
}[] = [
  {
    value: 'mixed',
    label: 'Mista',
    description: 'Intercala desafios de Química e Libras.',
    icon: Layers,
  },
  {
    value: 'chemistry',
    label: 'Química',
    description: '16 questões nos 7 eixos científicos.',
    icon: FlaskConical,
  },
  {
    value: 'libras',
    label: 'Libras',
    description: '8 desafios voltados a termos em Libras.',
    icon: Hand,
  },
]

const DIFFICULTY_OPTIONS: { value: DifficultyFilter; label: string }[] = [
  { value: 'todas', label: 'Todos os níveis' },
  { value: 'facil', label: 'Iniciante' },
  { value: 'medio', label: 'Intermediário' },
  { value: 'dificil', label: 'Avançado' },
]

const TIMER_OPTIONS: { value: 0 | 30 | 60 | 90; label: string }[] = [
  { value: 0, label: 'Sem limite' },
  { value: 30, label: '30s' },
  { value: 60, label: '60s' },
  { value: 90, label: '90s' },
]

const PARTICIPANT_PRESETS = [15, 30, 50, 100, 200] as const

export default function CreateRoom() {
  const navigate = useNavigate()
  const onlineAvailable = isSupabaseConfigured()

  const [gameMode, setGameMode] = useState<MultiplayerGameMode>('mixed')
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('todas')
  const [timerDuration, setTimerDuration] = useState<0 | 30 | 60 | 90>(60)
  const [maxParticipants, setMaxParticipants] = useState<number>(50)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!onlineAvailable || submitting) return

    if (!Number.isInteger(maxParticipants) || maxParticipants < 2 || maxParticipants > 200) {
      setErrorMsg('O limite de participantes deve estar entre 2 e 200.')
      return
    }

    setSubmitting(true)
    setErrorMsg(null)

    try {
      const response = await createRoom({
        gameMode,
        difficulty,
        timerDuration,
        maxParticipants,
      })

      saveHostSession({
        roomId: response.room.id,
        pin: response.room.pin,
        hostToken: response.hostToken,
        createdAt: response.room.created_at,
      })

      navigate(`/sala/${response.room.id}/host`, { replace: true })
    } catch (err) {
      if (err instanceof MultiplayerServiceError) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('Não foi possível criar a sala agora. Tente novamente em instantes.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative">
      <MolecularBackdrop />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar para a Home
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="inclusive">Multiplayer Online</Badge>
            <Badge variant="neutral">Sem necessidade de cadastro</Badge>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-50 sm:text-4xl">
            Criar Sala Online
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Configure a partida e gere um código PIN exclusivo e QR Code para que os
            participantes entrem pelo celular ou computador.
          </p>
        </div>

        <div className="mt-8">
          {!onlineAvailable ? (
            <SupabaseUnavailableNotice contextTitle="Criação de sala online indisponível" />
          ) : (
            <Card className="p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-7">
                {/* Modalidade */}
                <fieldset className="space-y-3">
                  <legend className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    1. Modalidade da Sala
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {MODE_OPTIONS.map((option) => {
                      const Icon = option.icon
                      const active = gameMode === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setGameMode(option.value)}
                          className={cn(
                            'flex flex-col items-start rounded-2xl border p-4 text-left transition-colors cursor-pointer',
                            active
                              ? 'border-cyan-400 bg-cyan-500/15 text-white'
                              : 'border-white/12 bg-[#071124]/75 text-slate-300 hover:border-white/25',
                          )}
                        >
                          <Icon
                            className={cn(
                              'h-5 w-5',
                              active ? 'text-cyan-300' : 'text-slate-400',
                            )}
                            aria-hidden="true"
                          />
                          <span className="mt-2.5 text-sm font-semibold">
                            {option.label}
                          </span>
                          <span className="mt-1 text-xs leading-relaxed text-slate-400">
                            {option.description}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </fieldset>

                {/* Dificuldade e Cronômetro */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <fieldset className="space-y-2.5">
                    <legend className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                      2. Dificuldade
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {DIFFICULTY_OPTIONS.map((opt) => {
                        const active = difficulty === opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setDifficulty(opt.value)}
                            className={cn(
                              'rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm',
                              active
                                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                                : 'border-white/12 bg-[#071124]/75 text-slate-300 hover:border-white/25',
                            )}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>

                  <fieldset className="space-y-2.5">
                    <legend className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                      <Clock className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                      3. Cronômetro por Questão
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {TIMER_OPTIONS.map((opt) => {
                        const active = timerDuration === opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setTimerDuration(opt.value)}
                            className={cn(
                              'rounded-xl border px-3.5 py-2 font-[var(--font-mono)] text-xs font-medium transition-colors cursor-pointer sm:text-sm',
                              active
                                ? 'border-blue-400 bg-blue-500/18 text-blue-100'
                                : 'border-white/12 bg-[#071124]/75 text-slate-300 hover:border-white/25',
                            )}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                </div>

                {/* Limite de participantes */}
                <fieldset className="space-y-3">
                  <legend className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <Users className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                    4. Limite de Participantes (2 a 200)
                  </legend>
                  <div className="flex flex-wrap items-center gap-2">
                    {PARTICIPANT_PRESETS.map((preset) => {
                      const active = maxParticipants === preset
                      return (
                        <button
                          key={preset}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setMaxParticipants(preset)}
                          className={cn(
                            'rounded-xl border px-3.5 py-2 font-[var(--font-mono)] text-xs font-medium transition-colors cursor-pointer sm:text-sm',
                            active
                              ? 'border-violet-400 bg-violet-500/18 text-violet-100'
                              : 'border-white/12 bg-[#071124]/75 text-slate-300 hover:border-white/25',
                          )}
                        >
                          {preset}
                        </button>
                      )
                    })}

                    <label htmlFor="max-participants-input" className="sr-only">
                      Definir limite personalizado de participantes
                    </label>
                    <input
                      id="max-participants-input"
                      type="number"
                      min={2}
                      max={200}
                      value={maxParticipants}
                      onChange={(e) => setMaxParticipants(Number(e.target.value))}
                      className="h-10 w-24 rounded-xl border border-white/15 bg-[#071124] px-3 font-[var(--font-mono)] text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </fieldset>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <p className="text-xs text-slate-400">
                    A sala expira automaticamente após 4 horas de inatividade.
                  </p>
                  <Button
                    type="submit"
                    variant="primary"
                    size="xl"
                    disabled={submitting}
                    className="h-auto min-h-14 w-full whitespace-normal py-3 text-center sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        Criando sala...
                      </>
                    ) : (
                      <>
                        Gerar PIN e Abrir Sala de Espera
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
