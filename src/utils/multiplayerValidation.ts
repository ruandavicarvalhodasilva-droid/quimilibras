const NICKNAME_REGEX = /^[\p{L}\p{N}\s._-]+$/u

export function normalizePin(raw: string): string {
  return raw.replace(/\D+/g, '').slice(0, 6)
}

export function isValidPin(raw: string): boolean {
  return /^[0-9]{6}$/.test(raw.replace(/\s+/g, ''))
}

export function formatPinDisplay(pin: string): string {
  const digits = normalizePin(pin)
  if (digits.length !== 6) return digits
  return `${digits.slice(0, 3)} ${digits.slice(3)}`
}

export function validateNickname(raw: string): {
  valid: boolean
  normalized: string
  error: string | null
} {
  const normalized = raw.trim().replace(/\s+/g, ' ')
  if (normalized.length < 2) {
    return {
      valid: false,
      normalized,
      error: 'O apelido deve ter pelo menos 2 caracteres.',
    }
  }
  if (normalized.length > 24) {
    return {
      valid: false,
      normalized,
      error: 'O apelido deve ter no máximo 24 caracteres.',
    }
  }
  if (!NICKNAME_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Use apenas letras, números, espaços, ponto, hífen ou sublinhado.',
    }
  }
  return { valid: true, normalized, error: null }
}

export function isValidAnswerIndex(value: number): value is 0 | 1 | 2 | 3 {
  return Number.isInteger(value) && value >= 0 && value <= 3
}
