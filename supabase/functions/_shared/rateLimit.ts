/**
 * Rate limiter leve em memória por IP para mitigação básica contra enumeração
 * de PIN e spam de criação de salas em uma instância da Edge Function.
 * Nota: em produção multi-região, recomenda-se complementar no WAF/Edge.
 */

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return req.headers.get('cf-connecting-ip') ?? 'unknown'
}

export function checkRateLimit(params: {
  key: string
  limit: number
  windowMs: number
  nowMs?: number
}): { allowed: boolean; retryAfterSeconds: number } {
  const now = params.nowMs ?? Date.now()
  const existing = buckets.get(params.key)

  if (!existing || now >= existing.resetAt) {
    buckets.set(params.key, { count: 1, resetAt: now + params.windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (existing.count >= params.limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }

  existing.count += 1
  return { allowed: true, retryAfterSeconds: 0 }
}

export function resetRateLimitBuckets(): void {
  buckets.clear()
}
