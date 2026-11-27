import { useState, type FormEvent } from 'react'
import { Check, MessageSquare, RotateCcw, Trash2, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PresentationParticipant, PresentationSlide } from '@/types/presentation'
import { cn } from '@/utils/cn'

const LETTERS = ['A', 'B', 'C', 'D'] as const

interface ParticipantManagerProps {
  participants: PresentationParticipant[]
  currentSlide?: PresentationSlide
  isAnswerRevealed?: boolean
  allowAnswering?: boolean
  onAddParticipant: (name: string) => string | null
  onRemoveParticipant: (id: string) => void
  onRecordAnswer?: (participantId: string, optionIndex: 0 | 1 | 2 | 3) => void
  onClearAnswer?: (participantId: string) => void
}

export function ParticipantManager({
  participants,
  currentSlide,
  isAnswerRevealed = false,
  allowAnswering = false,
  onAddParticipant,
  onRemoveParticipant,
  onRecordAnswer,
  onClearAnswer,
}: ParticipantManagerProps) {
  const [nameInput, setNameInput] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const error = onAddParticipant(nameInput)
    if (error) {
      setErrorMsg(error)
      return
    }
    setNameInput('')
    setErrorMsg(null)
  }

  return (
    <div className="surface-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-violet-300" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
            Participantes (Chat Google Meet)
          </h2>
        </div>
        <span className="font-[var(--font-mono)] text-xs text-slate-400">
          {participants.length} cadastrado{participants.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Formulário de cadastro */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <label htmlFor="novo-participante" className="sr-only">
          Nome do participante
        </label>
        <input
          id="novo-participante"
          type="text"
          value={nameInput}
          onChange={(e) => {
            setNameInput(e.target.value)
            if (errorMsg) setErrorMsg(null)
          }}
          placeholder="Adicionar participante (ex.: Ana, Grupo 1)"
          maxLength={40}
          className="h-10 min-w-0 flex-1 rounded-xl border border-white/15 bg-[#071124] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
        />
        <Button type="submit" variant="secondary" size="sm" className="h-10 shrink-0 px-3.5">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Adicionar
        </Button>
      </form>

      {errorMsg && (
        <p role="alert" className="mt-2 text-xs text-rose-300">
          {errorMsg}
        </p>
      )}

      {/* Lista de participantes */}
      {participants.length === 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          Cadastre estudantes ou grupos para registrar as alternativas enviadas pelo chat ou
          voz e atualizar o placar automaticamente.
        </p>
      ) : (
        <ul className="mt-3 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
          {participants.map((participant) => {
            const chosenIndex = currentSlide
              ? participant.answers[currentSlide.id]
              : undefined
            const hasAnswered = chosenIndex !== undefined
            const isCorrect =
              hasAnswered && currentSlide && chosenIndex === currentSlide.correctIndex

            return (
              <li
                key={participant.id}
                className="rounded-xl border border-white/10 bg-[#071124]/75 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">
                      {participant.name}
                    </p>
                    <p className="font-[var(--font-mono)] text-[11px] text-slate-400">
                      {participant.score} pts • {participant.correctCount}{' '}
                      {participant.correctCount === 1 ? 'acerto' : 'acertos'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {allowAnswering && hasAnswered && onClearAnswer && (
                      <button
                        type="button"
                        onClick={() => onClearAnswer(participant.id)}
                        title="Limpar resposta desta questão"
                        aria-label={`Limpar resposta de ${participant.name} nesta questão`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-amber-400/40 hover:text-amber-200 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveParticipant(participant.id)}
                      title="Remover participante"
                      aria-label={`Remover participante ${participant.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-rose-400/40 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Registro de resposta para a questão atual */}
                {allowAnswering && currentSlide && onRecordAnswer && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {LETTERS.map((letter, idx) => {
                      const optionIdx = idx as 0 | 1 | 2 | 3
                      const selected = chosenIndex === optionIdx
                      const showRight = isAnswerRevealed && selected && isCorrect
                      const showWrong = isAnswerRevealed && selected && !isCorrect

                      return (
                        <button
                          key={letter}
                          type="button"
                          onClick={() => onRecordAnswer(participant.id, optionIdx)}
                          aria-pressed={selected}
                          aria-label={`Registrar alternativa ${letter} para ${participant.name}`}
                          className={cn(
                            'h-8 min-w-[34px] rounded-lg border px-2 font-[var(--font-mono)] text-xs font-semibold transition-colors cursor-pointer',
                            showRight &&
                              'border-emerald-400 bg-emerald-500/20 text-emerald-100',
                            showWrong && 'border-rose-400 bg-rose-500/20 text-rose-100',
                            !showRight &&
                              !showWrong &&
                              selected &&
                              'border-cyan-400 bg-cyan-500/20 text-cyan-100',
                            !selected &&
                              'border-white/12 bg-white/4 text-slate-300 hover:border-cyan-400/50 hover:text-white',
                          )}
                        >
                          {letter}
                        </button>
                      )
                    })}

                    <button
                      type="button"
                      onClick={() =>
                        onRecordAnswer(participant.id, currentSlide.correctIndex)
                      }
                      title="Atalho: registrar acerto diretamente"
                      className={cn(
                        'ml-auto inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition-colors cursor-pointer',
                        isCorrect
                          ? 'border-emerald-400/50 bg-emerald-500/18 text-emerald-200'
                          : 'border-white/12 bg-white/5 text-slate-300 hover:border-emerald-400/45 hover:text-emerald-200',
                      )}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Acerto
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
