import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8'

/**
 * Cliente administrativo utilizado EXCLUSIVAMENTE dentro das Supabase Edge Functions.
 * A variável `SUPABASE_SERVICE_ROLE_KEY` é injetada apenas no ambiente seguro do servidor
 * e jamais deve ser exposta ao navegador.
 */
export function createSupabaseAdmin() {
  const url = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!url || !serviceRoleKey) {
    throw new Error('Variáveis de ambiente do servidor Supabase não configuradas.')
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}
