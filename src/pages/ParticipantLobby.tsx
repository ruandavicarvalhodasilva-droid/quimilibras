import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  Loader2,
  LogOut,
  RefreshCw,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SupabaseUnavailableNotice } from '@/components/multiplayer/SupabaseUnavailableNotice'
import { ParticipantLiveMatch } from '@/components/multiplayer/ParticipantLiveMatch'
import { MultiplayerPodium } from '@/components/multiplayer/MultiplayerPodium'
import { isSupabaseConfigured } from '@/lib/supabase'
import {
  getRoomState,
  MultiplayerServiceError,
  submitAnswer,
} from '@/services/multiplayer/roomService'
import {
  subscribeToRoom,
  type RoomSubscriptionHandle,
} from '@/services/multiplayer/realtimeService'
import {
  clearParticipantSession,
  filterActiveParticipants,
  getOrCreateClientId,
  getParticipantSession,
  isValidRoomUuid,
} from '@/utils/multiplayerSession'
import { formatPinDisplay } from '@/utils/multiplayerValidation'
import type { RoomStateResponse } from '@/types/multiplayer'

type ConnectionUiStatus = 'connecting' | 'connected' | 'reconnecting' | 'error'

export default function ParticipantLobby() {
  const navigate = useNavigate()
  const { roomId } = useParams<{ roomId: string }>()
  const onlineAvailable = isSupabaseConfigured()

  const validUuid = isValidRoomUuid(roomId)
  const session = useMemo(
    () => (validUuid ? getParticipantSession(roomId) : null),
    [roomId, validUuid],
  )

  const [roomState, setRoomState] = useState<RoomStateResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [submittingAnswer, setSubmittingAnswer] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionUiStatus>('connecting')
  const [reconnectTick, setReconnectTick] = useState(0)
  const [onlineIds, setOnlineIds] = useState<Set<string>>(() => new Set())
  const [presenceSynced, setPresenceSynced] = useState(false)
  const subscriptionRef = useRef<RoomSubscriptionHandle | null>(null)

  const activeLobbyParticipants = useMemo(
    () =>
      filterActiveParticipants(roomState?.participants ?? [], {
        onlineIds,
        presenceSynced,
        onlyOnlineInLobby: true,
        alwaysIncludeId: session?.participantId,
      }),
    [onlineIds, presenceSynced, roomState?.participants, session?.participantId],
  )

  const dedupedMatchParticipants = useMemo(
    () =>
      filterActiveParticipants(roomState?.participants ?? [], {
        onlineIds,
        presenceSynced,
        onlyOnlineInLobby: false,
        alwaysIncludeId: session?.participantId,
      }),
    [onlineIds, presenceSynced, roomState?.participants, session?.participantId],
  )

  const refreshAuthoritativeState = useCallback(async () => {
    if (!validUuid || !session) return
    try {
      const state = await getRoomState({
        roomId: session.roomId,
        participantToken: session.participantToken,
      })

      if (state.role !== 'participant') {
        setErrorMsg('Sua sessão nesta sala não é mais válida. Entre novamente com o PIN.')
        setRoomState(null)
        return
      }

      setRoomState(state)
      setErrorMsg(null)
    } catch (err) {
      setErrorMsg(
        err instanceof MultiplayerServiceError
          ? err.message
          : 'Não foi possível atualizar os dados da sala.',
      )
    } finally {
      setLoading(false)
    }
  }, [session, validUuid])

  useEffect(() => {
    if (!onlineAvailable || !validUuid || !session) {
      setLoading(false)
      return
    }

    void refreshAuthoritativeState()

    const handle = subscribeToRoom({
      roomId: session.roomId,
      presenceKey: session.participantId,
      presenceMeta: {
        role: 'participant',
        participantId: session.participantId,
        nickname: session.nickname,
        clientId: session.clientId ?? getOrCreateClientId(),
      },
      callbacks: {
        onParticipantJoined: () => {
          void refreshAuthoritativeState()
        },
        onParticipantLeft: (event) => {
          const leftId = event.payload?.participantId
          if (typeof leftId === 'string') {
            setOnlineIds((prev) => {
              if (!prev.has(leftId)) return prev
              const next = new Set(prev)
              next.delete(leftId)
              return next
            })
          }
          void refreshAuthoritativeState()
        },
        onPresenceSync: (ids) => {
          setOnlineIds(new Set(ids.filter((id) => !id.startsWith('host:'))))
          setPresenceSynced(true)
        },
        onAuthoritativeRefreshNeeded: () => {
          void refreshAuthoritativeState()
        },
        onConnectionStatusChange: (status) => {
          if (status === 'SUBSCRIBED') setConnectionStatus('connected')
          else if (status === 'CLOSED') setConnectionStatus('reconnecting')
          else setConnectionStatus('error')
        },
      },
    })
    subscriptionRef.current = handle

    const handlePageExit = () => {
      void handle?.leave()
    }
    window.addEventListener('pagehide', handlePageExit)
    window.addEventListener('beforeunload', handlePageExit)

    return () => {
      window.removeEventListener('pagehide', handlePageExit)
      window.removeEventListener('beforeunload', handlePageExit)
      subscriptionRef.current = null
      void handle?.leave()
    }
  }, [onlineAvailable, validUuid, session, refreshAuthoritativeState, reconnectTick])

  if (!onlineAvailable) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <SupabaseUnavailableNotice contextTitle="Sala de espera online indisponível" />
      </div>
    )
  }

  if (!validUuid || !session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6 lg:px-8">
        <Card className="p-6 text-center sm:p-8">
          <h1 className="text-xl font-bold text-slate-50">Sessão não encontrada</h1>
          <p className="mt-2 text-sm text-slate-300">
            Para acessar a sala de espera, informe o código PIN e seu apelido na página de
            entrada.
          </p>
          <div className="mt-6 flex justify-center">
            <Link to="/entrar">
              <Button variant="violet" size="lg">
                Ir para Entrada por PIN
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  const handleSubmitAnswer = async (
    questionId: string,
    selectedAnswer: 0 | 1 | 2 | 3,
  ) => {
    if (submittingAnswer) return
    setSubmittingAnswer(true)
    setErrorMsg(null)
    try {
      await submitAnswer({
        roomId: session.roomId,
        participantToken: session.participantToken,
        questionId,
        selectedAnswer,
      })
      await refreshAuthoritativeState()
    } catch (err) {
      setErrorMsg(
        err instanceof MultiplayerServiceError
          ? err.message
          : 'Não foi possível enviar sua resposta.',
      )
      await refreshAuthoritativeState()
    } finally {
      setSubmittingAnswer(false)
    }
  }

  const handleSync = () => {
    setConnectionStatus('connecting')
    setReconnectTick((n) => n + 1)
  }

  const handleLeaveRoom = async () => {
    await subscriptionRef.current?.leave()
    clearParticipantSession(session.roomId)
    navigate('/entrar', { replace: true })
  }

  // Fase 3: Partida Encerrada -> Pódio Final
  if (roomState && (roomState.room.status === 'ended' || roomState.room.status === 'expired')) {
    return (
      <MultiplayerPodium
        role="participant"
        pin={formatPinDisplay(roomState.room.pin)}
        participants={dedupedMatchParticipants}
        currentParticipantId={session.participantId}
        onResetSession={() => {
          void subscriptionRef.current?.leave()
          clearParticipantSession(session.roomId)
        }}
      />
    )
  }

  // Fase 2: Partida Ativa -> Tela Responsiva de Resposta do Participante
  if (roomState && roomState.room.status === 'active') {
    return (
      <ParticipantLiveMatch
        nickname={session.nickname}
        participantId={session.participantId}
        roomState={{ ...roomState, participants: dedupedMatchParticipants }}
        connectionStatus={connectionStatus}
        submittingAnswer={submittingAnswer}
        errorMsg={errorMsg}
        onSubmitAnswer={handleSubmitAnswer}
        onSync={handleSync}
      />
    )
  }

  // Fase 1: Lobby de Espera
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="libras">Participante Conectado</Badge>
            {connectionStatus === 'connected' ? (
              <Badge variant="success">
                <Wifi className="h-3 w-3" aria-hidden="true" />
                Conectado
              </Badge>
            ) : (
              <Badge variant="warning">
                <WifiOff className="h-3 w-3" aria-hidden="true" />
                {connectionStatus === 'connecting' ? 'Conectando...' : 'Reconectando'}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleSync}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reconectar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleLeaveRoom()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sair
            </Button>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200"
          >
            {errorMsg}
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-emerald-400/25 bg-emerald-500/8 p-5 text-center">
          <CheckCircle2
            className="mx-auto h-9 w-9 text-emerald-400"
            aria-hidden="true"
          />
          <h1 className="mt-3 text-2xl font-extrabold text-slate-50">
            Olá, {session.nickname}!
          </h1>
          <p className="mt-1.5 text-sm text-slate-200">
            Você entrou na sala{' '}
            <strong className="font-[var(--font-mono)] text-cyan-200">
              PIN {formatPinDisplay(roomState?.room.pin ?? session.pin)}
            </strong>
            .
          </p>
          <p className="mt-2 text-xs text-slate-300">
            Aguarde o apresentador iniciar a partida. A primeira questão aparecerá aqui
            automaticamente.
          </p>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-200">
            <span className="inline-flex items-center gap-2">
              <Users className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              Participantes na sala
            </span>
            <span className="font-[var(--font-mono)] text-xs text-slate-400">
              {activeLobbyParticipants.length} online
            </span>
          </div>

          {loading ? (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sincronizando participantes...
            </div>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-2">
              {activeLobbyParticipants.map((p) => (
                <li
                  key={p.id}
                  className="rounded-xl border border-white/10 bg-[#071124]/80 px-3 py-1.5 text-xs font-medium text-slate-200"
                >
                  {p.nickname}
                  {p.id === session.participantId && (
                    <span className="ml-1.5 text-cyan-300">(você)</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </div>
  )
}
