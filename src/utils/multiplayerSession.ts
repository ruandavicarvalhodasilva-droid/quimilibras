/**
 * Armazenamento seguro de sessões multiplayer em `sessionStorage` (isolado por aba).
 * Tokens NUNCA são colocados em URLs nem expostos entre papéis diferentes.
 */

const HOST_SESSION_PREFIX = 'quimilibras:mp:host:'
const PARTICIPANT_SESSION_PREFIX = 'quimilibras:mp:participant:'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export interface HostRoomSession {
  roomId: string
  pin: string
  hostToken: string
  createdAt: string
}

export interface ParticipantRoomSession {
  roomId: string
  pin: string
  participantId: string
  nickname: string
  participantToken: string
  joinedAt: string
}

export function isValidRoomUuid(value: string | undefined): value is string {
  return Boolean(value && UUID_REGEX.test(value))
}

export function buildJoinRoomUrl(pin: string, origin?: string): string {
  const safeOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : '')
  const cleanPin = pin.replace(/\D+/g, '').slice(0, 6)
  return `${safeOrigin}/entrar?pin=${encodeURIComponent(cleanPin)}`
}

export function saveHostSession(session: HostRoomSession): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(
      `${HOST_SESSION_PREFIX}${session.roomId}`,
      JSON.stringify(session),
    )
  } catch {
    // Ignora caso sessionStorage esteja indisponível
  }
}

export function getHostSession(roomId: string): HostRoomSession | null {
  if (typeof window === 'undefined' || !isValidRoomUuid(roomId)) return null
  try {
    const raw = window.sessionStorage.getItem(`${HOST_SESSION_PREFIX}${roomId}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as HostRoomSession
    if (!parsed?.hostToken || parsed.roomId !== roomId) return null
    return parsed
  } catch {
    return null
  }
}

export function clearHostSession(roomId: string): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(`${HOST_SESSION_PREFIX}${roomId}`)
  } catch {
    // noop
  }
}

export function saveParticipantSession(session: ParticipantRoomSession): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(
      `${PARTICIPANT_SESSION_PREFIX}${session.roomId}`,
      JSON.stringify(session),
    )
  } catch {
    // noop
  }
}

export function getParticipantSession(roomId: string): ParticipantRoomSession | null {
  if (typeof window === 'undefined' || !isValidRoomUuid(roomId)) return null
  try {
    const raw = window.sessionStorage.getItem(`${PARTICIPANT_SESSION_PREFIX}${roomId}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ParticipantRoomSession
    if (!parsed?.participantToken || parsed.roomId !== roomId) return null
    return parsed
  } catch {
    return null
  }
}

export function clearParticipantSession(roomId: string): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(`${PARTICIPANT_SESSION_PREFIX}${roomId}`)
  } catch {
    // noop
  }
}
