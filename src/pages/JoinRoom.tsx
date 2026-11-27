import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Hash, Loader2, User } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { MolecularBackdrop } from '@/components/layout/MolecularBackdrop'
import { SupabaseUnavailableNotice } from '@/components/multiplayer/SupabaseUnavailableNotice'
import { isSupabaseConfigured } from '@/lib/supabase'
import {
  joinRoom,
  MultiplayerServiceError,
  validateParticipant,
} from '@/services/multiplayer/roomService'
import {
  clearRejoinSessionByPin,
  getOrCreateClientId,
  getRejoinSessionByPin,
  normalizeNicknameKey,
  saveParticipantSession,
} from '@/utils/multiplayerSession'
import {
  formatPinDisplay,
  isValidPin,
  normalizePin,
  validateNickname,
} from '@/utils/multiplayerValidation'

export default function JoinRoom() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const onlineAvailable = isSupabaseConfigured()

  const initialPin = normalizePin(searchParams.get('pin') ?? '')
  const [pin, setPin] = useState(initialPin)
  const [nickname, setNickname] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!onlineAvailable || submitting) return

    const cleanPin = normalizePin(pin)
    if (!isValidPin(cleanPin)) {
      setErrorMsg('Informe um código PIN válido com 6 dígitos numéricos.')
      return
    }

    const nickCheck = validateNickname(nickname)
    if (!nickCheck.valid) {
      setErrorMsg(nickCheck.error ?? 'Informe um apelido válido.')
      return
    }

    setSubmitting(true)
    setErrorMsg(null)

    try {
      const clientId = getOrCreateClientId()
      const existing = getRejoinSessionByPin(cleanPin)

      // Se o mesmo dispositivo já entrou nesta sala com o mesmo apelido, reaproveita o registro existente (evita duplicação)
      if (
        existing &&
        normalizeNicknameKey(existing.nickname) === normalizeNicknameKey(nickCheck.normalized)
      ) {
        try {
          const check = await validateParticipant(existing.roomId, existing.participantToken)
          if (
            check.valid &&
            check.state &&
            check.state.room.pin === cleanPin &&
            check.state.room.status !== 'ended' &&
            check.state.room.status !== 'expired'
          ) {
            saveParticipantSession({
              ...existing,
              clientId,
            })
            navigate(`/sala/${existing.roomId}/participante`, { replace: true })
            return
          }
          clearRejoinSessionByPin(cleanPin)
        } catch {
          clearRejoinSessionByPin(cleanPin)
        }
      }

      const response = await joinRoom({
        pin: cleanPin,
        nickname: nickCheck.normalized,
      })

      saveParticipantSession({
        roomId: response.room.id,
        pin: response.room.pin,
        participantId: response.participant.id,
        nickname: response.participant.nickname,
        participantToken: response.participantToken,
        joinedAt: response.participant.joined_at,
        clientId,
      })

      navigate(`/sala/${response.room.id}/participante`, { replace: true })
    } catch (err) {
      if (err instanceof MultiplayerServiceError) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('Não foi possível entrar na sala. Verifique o PIN e tente novamente.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative">
      <MolecularBackdrop />

      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-2.5 text-center sm:text-left">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar para a Home
          </Link>
          <div>
            <Badge variant="libras">Entrada por PIN • Sem cadastro</Badge>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-50 sm:text-4xl">
            Entrar em uma Sala
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Digite o PIN de 6 dígitos exibido pelo apresentador e escolha seu apelido para
            participar ao vivo.
          </p>
        </div>

        <div className="mt-8">
          {!onlineAvailable ? (
            <SupabaseUnavailableNotice contextTitle="Entrada em sala online indisponível" />
          ) : (
            <Card className="p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="space-y-2">
                  <label
                    htmlFor="join-pin"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    <Hash className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    Código PIN da Sala
                  </label>
                  <input
                    id="join-pin"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="000 000"
                    value={formatPinDisplay(pin)}
                    onChange={(e) => {
                      setPin(normalizePin(e.target.value))
                      if (errorMsg) setErrorMsg(null)
                    }}
                    className="h-14 w-full rounded-2xl border border-white/15 bg-[#071124] px-4 text-center font-[var(--font-mono)] text-2xl font-bold tracking-[0.22em] text-cyan-200 placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="join-nickname"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    <User className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                    Seu Apelido
                  </label>
                  <input
                    id="join-nickname"
                    type="text"
                    maxLength={24}
                    autoComplete="nickname"
                    placeholder="Ex.: Maria Silva ou Grupo 2"
                    value={nickname}
                    onChange={(e) => {
                      setNickname(e.target.value)
                      if (errorMsg) setErrorMsg(null)
                    }}
                    className="h-12 w-full rounded-2xl border border-white/15 bg-[#071124] px-4 text-base text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <p className="text-xs text-slate-400">
                    Entre 2 e 24 caracteres (letras, números, espaços, ponto, hífen ou
                    sublinhado).
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200"
                  >
                    {errorMsg}
                  </div>
                )}

                <Button
                  type="submit"
                  variant="violet"
                  size="xl"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      Entrando na sala...
                    </>
                  ) : (
                    <>
                      Entrar na Sala
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
