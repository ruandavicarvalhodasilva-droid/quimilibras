import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Check,
  Copy,
  Flag,
  Link2,
  Loader2,
  Play,
  RefreshCw,
  ShieldAlert,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { QrCodeCard } from '@/components/multiplayer/QrCodeCard'
import { SupabaseUnavailableNotice } from '@/components/multiplayer/SupabaseUnavailableNotice'
import { HostLiveMatch } from '@/components/multiplayer/HostLiveMatch'
import { MultiplayerPodium } from '@/components/multiplayer/MultiplayerPodium'
import { isSupabaseConfigured } from '@/lib/supabase'
import {
  endRoom,
  getRoomState,
  MultiplayerServiceError,
  nextQuestion,
  revealAnswer,
  startRoom,
  toggleExplanation,
} from '@/services/multiplayer/roomService'
import { subscribeToRoom } from '@/services/multiplayer/realtimeService'
import {
  buildJoinRoomUrl,
  clearHostSession,
  filterActiveParticipants,
  getHostSession,
  isValidRoomUuid,
} from '@/utils/multiplayerSession'
import { formatPinDisplay } from '@/utils/multiplayerValidation'
import type { RoomStateResponse } from '@/types/multiplayer'
import { getDifficultyLabel } from '@/utils/scoring'

type ConnectionUiStatus = 'connecting' | 'connected' | 'reconnecting' | 'error'

export default function HostLobby() {
  const { roomId } = useParams<{ roomId: string }>()
  const onlineAvailable = isSupabaseConfigured()

  const validUuid = isValidRoomUuid(roomId)
  const hostSession = useMemo(
    () => (validUuid ? getHostSession(roomId) : null),
    [roomId, validUuid],
  )

  const [roomState, setRoomState] = useState<RoomStateResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionUiStatus>('connecting')
  const [copiedField, setCopiedField] = useState<'pin' | 'link' | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [reconnectTick, setReconnectTick] = useState(0)
  const [onlineIds, setOnlineIds] = useState<Set<string>>(() => new Set())
  const [presenceSynced, setPresenceSynced] = useState(false)

  const activeLobbyParticipants = useMemo(
    () =>
      filterActiveParticipants(roomState?.participants ?? [], {
        onlineIds,
        presenceSynced,
        onlyOnlineInLobby: true,
      }),
    [onlineIds, presenceSynced, roomState?.participants],
  )

  const dedupedMatchParticipants = useMemo(
    () =>
      filterActiveParticipants(roomState?.participants ?? [], {
        onlineIds,
        presenceSynced,
        onlyOnlineInLobby: false,
      }),
    [onlineIds, presenceSynced, roomState?.participants],
  )

  const refreshAuthoritativeState = useCallback(async () => {
    if (!validUuid || !hostSession) return
    try {
      const state = await getRoomState({
        roomId: hostSession.roomId,
        hostToken: hostSession.hostToken,
      })

      if (state.role !== 'host') {
        setErrorMsg('Acesso negado: credenciais de apresentador inválidas para esta sala.')
        setRoomState(null)
        return
      }

      setRoomState(state)
      setErrorMsg(null)
    } catch (err) {
      if (err instanceof MultiplayerServiceError) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('Não foi possível sincronizar o estado da sala.')
      }
    } finally {
      setLoading(false)
    }
  }, [hostSession, validUuid])

  useEffect(() => {
    if (!onlineAvailable || !validUuid || !hostSession) {
      setLoading(false)
      return
    }

    void refreshAuthoritativeState()

    const handle = subscribeToRoom({
      roomId: hostSession.roomId,
      presenceKey: `host:${hostSession.roomId}`,
      presenceMeta: { role: 'host' },
      callbacks: {
        // Servidor é sempre a fonte da verdade via `room-state`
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
        onAnswerReceived: () => {
          void refreshAuthoritativeState()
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

    return () => {
      void handle?.unsubscribe()
    }
  }, [onlineAvailable, validUuid, hostSession, refreshAuthoritativeState, reconnectTick])

  if (!onlineAvailable) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <SupabaseUnavailableNotice contextTitle="Sala de espera online indisponível" />
      </div>
    )
  }

  if (!validUuid || !hostSession) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-3 text-rose-300">
            <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
            <h1 className="text-xl font-bold text-slate-50">
              Acesso restrito ao apresentador
            </h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Esta área exige a credencial de apresentador gerada ao criar a sala.
            Participantes devem entrar pelo código PIN.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/multiplayer/criar">
              <Button variant="primary">Criar Nova Sala</Button>
            </Link>
            <Link to="/entrar">
              <Button variant="secondary">Entrar com PIN</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  const runHostAction = async (
    key: string,
    fn: () => Promise<unknown>,
    fallbackError: string,
  ) => {
    if (actionLoading) return
    setActionLoading(key)
    setErrorMsg(null)
    try {
      await fn()
      await refreshAuthoritativeState()
    } catch (err) {
      setErrorMsg(
        err instanceof MultiplayerServiceError ? err.message : fallbackError,
      )
    } finally {
      setActionLoading(null)
    }
  }

  const handleStartMatch = () =>
    void runHostAction(
      'start',
      () => startRoom(hostSession.roomId, hostSession.hostToken),
      'Não foi possível iniciar a partida.',
    )

  const handleRevealAnswer = () =>
    void runHostAction(
      'reveal',
      () => revealAnswer(hostSession.roomId, hostSession.hostToken),
      'Não foi possível revelar a resposta.',
    )

  const handleToggleExplanation = () =>
    void runHostAction(
      'explain',
      () => toggleExplanation(hostSession.roomId, hostSession.hostToken),
      'Não foi possível alternar a explicação.',
    )

  const handleNextQuestion = () =>
    void runHostAction(
      'next',
      () =>
        nextQuestion(
          hostSession.roomId,
          hostSession.hostToken,
          roomState?.room.current_question_index,
        ),
      'Não foi possível avançar para a próxima questão.',
    )

  const handleEndRoom = () =>
    void runHostAction(
      'end',
      () => endRoom(hostSession.roomId, hostSession.hostToken),
      'Não foi possível encerrar a sala.',
    )

  const handleSync = () => {
    setConnectionStatus('connecting')
    setReconnectTick((n) => n + 1)
  }

  // Fase 3: Partida Encerrada -> Pódio Final
  if (roomState && (roomState.room.status === 'ended' || roomState.room.status === 'expired')) {
    return (
      <MultiplayerPodium
        role="host"
        pin={formatPinDisplay(roomState.room.pin)}
        participants={dedupedMatchParticipants}
        onResetSession={() => clearHostSession(hostSession.roomId)}
      />
    )
  }

  // Fase 2: Partida Ativa -> Controle Ao Vivo do Anfitrião
  if (roomState && roomState.room.status === 'active') {
    return (
      <HostLiveMatch
        roomState={{ ...roomState, participants: dedupedMatchParticipants }}
        connectionStatus={connectionStatus}
        actionLoading={actionLoading}
        errorMsg={errorMsg}
        onRevealAnswer={handleRevealAnswer}
        onToggleExplanation={handleToggleExplanation}
        onNextQuestion={handleNextQuestion}
        onEndRoom={handleEndRoom}
        onSync={handleSync}
      />
    )
  }

  // Fase 1: Lobby de Espera
  const pin = roomState?.room.pin ?? hostSession.pin
  const joinUrl = buildJoinRoomUrl(pin)

  const handleCopy = async (kind: 'pin' | 'link', value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(kind)
      window.setTimeout(() => setCopiedField(null), 2000)
    } catch {
      setErrorMsg('Não foi possível copiar automaticamente. Copie o valor manualmente.')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="inclusive">Sala de Espera • Apresentador</Badge>
            {connectionStatus === 'connected' ? (
              <Badge variant="success">
                <Wifi className="h-3 w-3" aria-hidden="true" />
                Conectado ao vivo
              </Badge>
            ) : (
              <Badge variant="warning">
                <WifiOff className="h-3 w-3" aria-hidden="true" />
                {connectionStatus === 'connecting' ? 'Conectando...' : 'Reconectando'}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-50 sm:text-3xl">
            Compartilhe o PIN ou QR Code para entrada
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={handleSync}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Sincronizar
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={actionLoading !== null}
            onClick={handleEndRoom}
            className="border-rose-400/35 text-rose-200 hover:bg-rose-500/15"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            {actionLoading === 'end' ? 'Encerrando...' : 'Encerrar Sala'}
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

      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 text-sm text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-300" aria-hidden="true" />
          Carregando estado da sala...
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <Card className="p-6 lg:col-span-5">
            <div className="space-y-5">
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/8 p-5 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
                  PIN da Sala
                </p>
                <p className="mt-2 font-[var(--font-mono)] text-3xl font-extrabold tracking-[0.14em] text-slate-50 sm:text-5xl sm:tracking-[0.18em]">
                  {formatPinDisplay(pin)}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleCopy('pin', pin)}
                  >
                    {copiedField === 'pin' ? (
                      <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    {copiedField === 'pin' ? 'PIN copiado' : 'Copiar PIN'}
                  </Button>

                  <Button
                    variant="presentation"
                    size="sm"
                    onClick={() => void handleCopy('link', joinUrl)}
                  >
                    {copiedField === 'link' ? (
                      <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Link2 className="h-4 w-4" aria-hidden="true" />
                    )}
                    {copiedField === 'link' ? 'Link copiado' : 'Copiar Link'}
                  </Button>
                </div>
              </div>

              <QrCodeCard url={joinUrl} pin={pin} />

              <Button
                variant="primary"
                size="xl"
                className="w-full"
                disabled={actionLoading !== null}
                onClick={handleStartMatch}
              >
                {actionLoading === 'start' ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    Iniciando...
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5" aria-hidden="true" />
                    Iniciar Partida
                  </>
                )}
              </Button>
            </div>
          </Card>

          <Card className="p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-50">
                  Participantes na Sala
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {roomState && (
                  <>
                    <Badge variant="default">
                      {getDifficultyLabel(roomState.room.difficulty)}
                    </Badge>
                    <Badge variant="neutral">
                      {activeLobbyParticipants.length} / {roomState.room.max_participants}
                    </Badge>
                  </>
                )}
              </div>
            </div>

            {!roomState || activeLobbyParticipants.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
                <Users className="h-10 w-10 text-slate-600" aria-hidden="true" />
                <p className="mt-3 text-base font-semibold text-slate-200">
                  Aguardando participantes entrarem
                </p>
                <p className="mt-1 max-w-md text-sm text-slate-400">
                  Assim que os estudantes escanearem o QR Code ou digitarem o PIN em{' '}
                  <span className="font-[var(--font-mono)] text-cyan-300">/entrar</span>,
                  os nomes aparecerão aqui automaticamente.
                </p>
              </div>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {activeLobbyParticipants.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#071124]/75 px-4 py-3"
                  >
                    <span className="truncate text-sm font-semibold text-slate-100">
                      {p.nickname}
                    </span>
                    <Badge variant="success" className="shrink-0 text-[11px]">
                      Pronto
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
