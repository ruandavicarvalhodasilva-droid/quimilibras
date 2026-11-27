import type { MultiplayerParticipant } from '@/types/multiplayer'

/**
 * Armazenamento seguro de sessões multiplayer em `sessionStorage` (isolado por aba)
 * + identificador estável de dispositivo (`clientId`) e registro de reconexão por PIN
 * em `localStorage` para evitar participantes duplicados ao entrar/sair da mesma sala.
 * Tokens NUNCA são colocados em URLs nem expostos entre papéis diferentes.
 */

const HOST_SESSION_PREFIX = 'quimilibras:mp:host:'
const PARTICIPANT_SESSION_PREFIX = 'quimilibras:mp:participant:'
const PARTICIPANT_REJOIN_PREFIX = 'quimilibras:mp:rejoin:'
const CLIENT_ID_STORAGE_KEY = 'quimilibras:mp:client_id'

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
  clientId?: string
}

export function isValidRoomUuid(value: string | undefined): value is string {
  return Boolean(value && UUID_REGEX.test(value))
}

export function normalizeNicknameKey(nickname: string): string {
  return nickname
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
}

/**
 * Gera e persiste um identificador único por dispositivo/navegador para evitar
 * duplicações quando a mesma pessoa sai e entra novamente na mesma sala.
 */
export function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return 'server-client'
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY)
    if (existing && existing.length >= 8) {
      return existing
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `cli-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, generated)
    return generated
  } catch {
    return `cli-ephemeral-${Math.random().toString(36).slice(2, 10)}`
  }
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
  const withClient: ParticipantRoomSession = {
    ...session,
    clientId: session.clientId ?? getOrCreateClientId(),
  }
  try {
    window.sessionStorage.setItem(
      `${PARTICIPANT_SESSION_PREFIX}${session.roomId}`,
      JSON.stringify(withClient),
    )
  } catch {
    // noop
  }
  try {
    const cleanPin = session.pin.replace(/\D+/g, '')
    if (cleanPin.length === 6) {
      window.localStorage.setItem(
        `${PARTICIPANT_REJOIN_PREFIX}${cleanPin}`,
        JSON.stringify(withClient),
      )
    }
  } catch {
    // noop
  }
}

export function getRejoinSessionByPin(pin: string): ParticipantRoomSession | null {
  if (typeof window === 'undefined') return null
  const cleanPin = pin.replace(/\D+/g, '')
  if (cleanPin.length !== 6) return null
  try {
    const raw = window.localStorage.getItem(`${PARTICIPANT_REJOIN_PREFIX}${cleanPin}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ParticipantRoomSession
    if (!parsed?.participantToken || !isValidRoomUuid(parsed.roomId)) return null
    return parsed
  } catch {
    return null
  }
}

export function clearRejoinSessionByPin(pin: string): void {
  if (typeof window === 'undefined') return
  const cleanPin = pin.replace(/\D+/g, '')
  if (cleanPin.length !== 6) return
  try {
    window.localStorage.removeItem(`${PARTICIPANT_REJOIN_PREFIX}${cleanPin}`)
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

/**
 * Filtra participantes ativos (via Supabase Realtime Presence) e deduplica nomes repetidos
 * para eliminar participantes fantasmas ou duplicados no lobby e no placar.
 */
export function filterActiveParticipants(
  participants: readonly MultiplayerParticipant[],
  options: {
    onlineIds: ReadonlySet<string>
    presenceSynced: boolean
    onlyOnlineInLobby?: boolean
    alwaysIncludeId?: string
  },
): MultiplayerParticipant[] {
  const { onlineIds, presenceSynced, onlyOnlineInLobby = false, alwaysIncludeId } = options

  const baseList =
    onlyOnlineInLobby && presenceSynced
      ? participants.filter((p) => onlineIds.has(p.id) || (alwaysIncludeId && p.id === alwaysIncludeId))
      : [...participants]

  // Deduplica por apelido normalizado, priorizando: 1) quem está online agora, 2) maior pontuação, 3) mais recente
  const byName = new Map<string, MultiplayerParticipant>()
  for (const p of baseList) {
    const key = normalizeNicknameKey(p.nickname)
    const prev = byName.get(key)
    if (!prev) {
      byName.set(key, p)
      continue
    }
    const prevOnline = onlineIds.has(prev.id) || (alwaysIncludeId ? prev.id === alwaysIncludeId : false)
    const currOnline = onlineIds.has(p.id) || (alwaysIncludeId ? p.id === alwaysIncludeId : false)

    if (currOnline && !prevOnline) {
      byName.set(key, p)
    } else if (currOnline === prevOnline) {
      if (p.score > prev.score || (p.score === prev.score && p.joined_at > prev.joined_at)) {
        byName.set(key, p)
      }
    }
  }

  return Array.from(byName.values())
}
