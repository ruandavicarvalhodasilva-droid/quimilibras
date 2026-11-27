import type { RealtimeChannel } from '@supabase/supabase-js'
import { getSupabaseClient } from '@/lib/supabase'
import type {
  MultiplayerRealtimeEventType,
  RoomEventEnvelope,
} from '@/types/multiplayer'

export const REALTIME_EVENTS: readonly MultiplayerRealtimeEventType[] = [
  'participant_joined',
  'participant_left',
  'match_started',
  'question_changed',
  'answer_received',
  'answer_revealed',
  'leaderboard_updated',
  'match_ended',
] as const

export function getRoomChannelName(roomId: string): string {
  return `quimilibras:room:${roomId}`
}

export const AUTHORITATIVE_REFRESH_EVENTS: readonly MultiplayerRealtimeEventType[] = [
  'match_started',
  'question_changed',
  'answer_revealed',
  'leaderboard_updated',
  'match_ended',
] as const

export interface RoomRealtimeCallbacks {
  onParticipantJoined?: (event: RoomEventEnvelope) => void
  onParticipantLeft?: (event: RoomEventEnvelope) => void
  onMatchStarted?: (event: RoomEventEnvelope) => void
  onQuestionChanged?: (event: RoomEventEnvelope) => void
  onAnswerReceived?: (event: RoomEventEnvelope) => void
  onAnswerRevealed?: (event: RoomEventEnvelope) => void
  onLeaderboardUpdated?: (event: RoomEventEnvelope) => void
  onMatchEnded?: (event: RoomEventEnvelope) => void
  /**
   * Disparado em eventos críticos de estado/placar para que a UI consulte
   * `room-state` no servidor como fonte única da verdade (defesa contra
   * Broadcast forjado por cliente malicioso).
   */
  onAuthoritativeRefreshNeeded?: (eventType: MultiplayerRealtimeEventType) => void
  onPresenceSync?: (onlineParticipantIds: string[]) => void
  onConnectionStatusChange?: (status: 'SUBSCRIBED' | 'CLOSED' | 'CHANNEL_ERROR' | 'TIMED_OUT') => void
}

export interface RoomSubscriptionHandle {
  channelName: string
  leave: () => Promise<void>
  unsubscribe: () => Promise<void>
}

/**
 * Inscreve o cliente no canal Realtime dedicado de uma sala (Broadcast + Presence).
 * Não depende de `postgres_changes` aberto, evitando exposição de dados de outras salas.
 */
export function subscribeToRoom(params: {
  roomId: string
  presenceKey?: string
  presenceMeta?: {
    participantId?: string
    nickname?: string
    clientId?: string
    role: 'host' | 'participant'
  }
  callbacks: RoomRealtimeCallbacks
}): RoomSubscriptionHandle | null {
  const client = getSupabaseClient()
  if (!client) return null

  const channelName = getRoomChannelName(params.roomId)

  // Remove qualquer canal residual com o mesmo tópico antes de criar nova instância,
  // evitando "cannot add presence callbacks ... after subscribe()" em reconexões rápidas.
  const expectedTopic = `realtime:${channelName}`
  for (const existing of client.getChannels()) {
    if (existing.topic === expectedTopic) {
      void client.removeChannel(existing)
    }
  }

  const channel: RealtimeChannel = client.channel(channelName, {
    config: {
      broadcast: { self: false },
      presence: { key: params.presenceKey ?? 'viewer' },
    },
  })

  const handlerMap: Record<
    MultiplayerRealtimeEventType,
    ((event: RoomEventEnvelope) => void) | undefined
  > = {
    participant_joined: params.callbacks.onParticipantJoined,
    participant_left: params.callbacks.onParticipantLeft,
    match_started: params.callbacks.onMatchStarted,
    question_changed: params.callbacks.onQuestionChanged,
    answer_received: params.callbacks.onAnswerReceived,
    answer_revealed: params.callbacks.onAnswerRevealed,
    leaderboard_updated: params.callbacks.onLeaderboardUpdated,
    match_ended: params.callbacks.onMatchEnded,
  }

  for (const eventType of REALTIME_EVENTS) {
    channel.on('broadcast', { event: eventType }, ({ payload }) => {
      if (!payload || (payload as RoomEventEnvelope).roomId !== params.roomId) {
        return
      }
      const envelope = payload as RoomEventEnvelope
      const handler = handlerMap[eventType]
      if (handler) {
        handler(envelope)
      }
      if (AUTHORITATIVE_REFRESH_EVENTS.includes(eventType)) {
        params.callbacks.onAuthoritativeRefreshNeeded?.(eventType)
      }
    })
  }

  channel.on('presence', { event: 'sync' }, () => {
    const state = channel.presenceState()
    const ids = Object.keys(state)
    params.callbacks.onPresenceSync?.(ids)
  })

  channel.on('presence', { event: 'leave' }, ({ key }) => {
    params.callbacks.onParticipantLeft?.({
      roomId: params.roomId,
      eventType: 'participant_left',
      payload: { participantId: key },
      timestamp: new Date().toISOString(),
    })
  })

  channel.subscribe(async (status) => {
    if (
      status === 'SUBSCRIBED' ||
      status === 'CLOSED' ||
      status === 'CHANNEL_ERROR' ||
      status === 'TIMED_OUT'
    ) {
      params.callbacks.onConnectionStatusChange?.(status)
    }

    if (status === 'SUBSCRIBED' && params.presenceMeta) {
      await channel.track({
        ...params.presenceMeta,
        connectedAt: new Date().toISOString(),
      })
    }
  })

  let closed = false

  const leave = async () => {
    if (closed) return
    closed = true
    try {
      if (params.presenceMeta?.role === 'participant' && params.presenceMeta.participantId) {
        void channel.untrack()
        void channel.send({
          type: 'broadcast',
          event: 'participant_left',
          payload: {
            roomId: params.roomId,
            eventType: 'participant_left',
            payload: {
              participantId: params.presenceMeta.participantId,
              clientId: params.presenceMeta.clientId,
            },
            timestamp: new Date().toISOString(),
          },
        })
      }
    } catch {
      // ignora erros durante encerramento/navegação
    } finally {
      await client.removeChannel(channel)
    }
  }

  return {
    channelName,
    leave,
    unsubscribe: async () => {
      if (closed) return
      closed = true
      try {
        void channel.untrack()
      } catch {
        // noop
      }
      await client.removeChannel(channel)
    },
  }
}
