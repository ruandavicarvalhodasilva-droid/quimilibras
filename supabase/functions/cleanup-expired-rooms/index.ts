import { handleCorsPreflight, jsonResponse } from '../_shared/cors.ts'
import { createSupabaseAdmin } from '../_shared/supabaseAdmin.ts'
import { constantTimeEqual } from '../_shared/security.ts'

/**
 * Edge Function de manutenção para marcar salas expiradas e limpar salas antigas.
 * Protegida por `CLEANUP_CRON_SECRET` (acionável por Supabase Scheduled Cron).
 */
Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido.' }, 405)

  const expectedSecret = Deno.env.get('CLEANUP_CRON_SECRET')
  const providedSecret = req.headers.get('x-cleanup-secret') ?? ''

  if (!expectedSecret || !constantTimeEqual(providedSecret, expectedSecret)) {
    return jsonResponse({ error: 'Não autorizado.' }, 401)
  }

  try {
    const body = await req.json().catch(() => ({}))
    const retentionHours = Number.isInteger(body.retentionHours) ? body.retentionHours : 24

    const supabase = createSupabaseAdmin()
    const { data, error } = await supabase.rpc('cleanup_expired_rooms', {
      retention_hours: retentionHours,
    })

    if (error) throw error

    return jsonResponse({ ok: true, summary: data })
  } catch (err) {
    console.error('cleanup-expired-rooms error:', err)
    return jsonResponse({ error: 'Erro interno ao limpar salas expiradas.' }, 500)
  }
})
