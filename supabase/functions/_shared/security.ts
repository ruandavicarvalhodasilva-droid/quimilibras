/**
 * Utilitários criptográficos e de validação executados exclusivamente no servidor
 * (Supabase Edge Functions / Deno).
 */

export function generateSecureToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Gera PIN numérico de 6 dígitos (100000..999999) usando fonte criptográfica.
 */
export function generateRoomPin(): string {
  const bytes = new Uint32Array(1)
  crypto.getRandomValues(bytes)
  const numeric = 100000 + (bytes[0] % 900000)
  return String(numeric)
}

export async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Comparação em tempo constante para evitar ataques de timing ao validar hashes.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

const NICKNAME_ALLOWED_REGEX = /^[\p{L}\p{N}\s._-]+$/u

export function validateAndSanitizeNickname(raw: unknown): {
  nickname: string | null
  error: string | null
} {
  if (typeof raw !== 'string') {
    return { nickname: null, error: 'Apelido inválido.' }
  }

  const normalized = raw.trim().replace(/\s+/g, ' ')
  if (normalized.length < 2) {
    return { nickname: null, error: 'O apelido deve ter pelo menos 2 caracteres.' }
  }
  if (normalized.length > 24) {
    return { nickname: null, error: 'O apelido deve ter no máximo 24 caracteres.' }
  }
  if (!NICKNAME_ALLOWED_REGEX.test(normalized)) {
    return {
      nickname: null,
      error: 'Use apenas letras, números, espaços, ponto, hífen ou sublinhado no apelido.',
    }
  }

  return { nickname: normalized, error: null }
}

export function validatePin(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const digits = raw.replace(/\s+/g, '')
  return /^[0-9]{6}$/.test(digits) ? digits : null
}
