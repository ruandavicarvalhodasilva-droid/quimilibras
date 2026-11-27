import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8'

export type RealtimeEventType =
  | 'participant_joined'
  | 'participant_left'
  | 'match_started'
  | 'question_changed'
  | 'answer_received'
  | 'answer_revealed'
  | 'leaderboard_updated'
  | 'match_ended'

export function getRoomChannelName(roomId: string): string {
  return `quimilibras:room:${roomId}`
}

export interface BroadcastRequestSpec {
  url: string
  headers: Record<string, string>
  body: {
    messages: Array<{
      topic: string
      event: RealtimeEventType
      payload: {
        roomId: string
        eventType: RealtimeEventType
        payload: Record<string, unknown>
        timestamp: string
      }
    }>
  }
}

export function buildBroadcastRequest(params: {
  supabaseUrl: string
  serviceRoleKey: string
  roomId: string
  eventType: RealtimeEventType
  payload: Record<string, unknown>
  timestamp?: string
}): BroadcastRequestSpec {
  const baseUrl = params.supabaseUrl.replace(/\/+$/, '')
  return {
    url: `${baseUrl}/realtime/v1/api/broadcast`,
    headers: {
      'Content-Type': 'application/json',
      apikey: params.serviceRoleKey,
      Authorization: `Bearer ${params.serviceRoleKey}`,
    },
    body: {
      messages: [
        {
          topic: getRoomChannelName(params.roomId),
          event: params.eventType,
          payload: {
            roomId: params.roomId,
            eventType: params.eventType,
            payload: params.payload,
            timestamp: params.timestamp ?? new Date().toISOString(),
          },
        },
      ],
    },
  }
}

/**
 * Registra o evento em `room_events` (para reconexão/auditoria) e publica
 * uma mensagem Broadcast via endpoint REST oficial do Supabase Realtime.
 */
export async function emitRoomEvent(
  supabase: SupabaseClient,
  roomId: string,
  eventType: RealtimeEventType,
  payload: Record<string, unknown>,
): Promise<void> {
  const { error: insertError } = await supabase.from('room_events').insert({
    room_id: roomId,
    event_type: eventType,
    payload,
  })

  if (insertError) {
    console.error('room_events insert failed:', {
      roomId,
      eventType,
      code: insertError.code,
    })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('realtimeBroadcast skipped: missing server environment configuration', {
      roomId,
      eventType,
    })
    return
  }

  const spec = buildBroadcastRequest({
    supabaseUrl,
    serviceRoleKey,
    roomId,
    eventType,
    payload,
  })

  try {
    const res = await fetch(spec.url, {
      method: 'POST',
      headers: spec.headers,
      body: JSON.stringify(spec.body),
    })

    if (!res.ok) {
      console.error('realtimeBroadcast HTTP error:', {
        roomId,
        eventType,
        status: res.status,
      })
    }
  } catch (err) {
    console.error('realtimeBroadcast network error:', {
      roomId,
      eventType,
      message: err instanceof Error ? err.message : 'unknown error',
    })
  }
}
