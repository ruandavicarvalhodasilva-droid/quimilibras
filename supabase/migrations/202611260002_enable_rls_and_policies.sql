-- ============================================================================
-- QUIMILIBRAS — Migration 002: Row Level Security (RLS) e Proteção de Dados
-- ============================================================================
-- Estratégia Zero-Trust:
-- 1. Ativa RLS em todas as tabelas do multiplayer.
-- 2. Revoga permissões diretas de INSERT, UPDATE e DELETE para `anon` e
--    `authenticated`: TODAS as mutações (criar sala, entrar, responder,
--    pontuar, controlar partida) acontecem exclusivamente nas Supabase Edge
--    Functions usando credencial server-side (`service_role`).
-- 3. Nenhuma política de SELECT aberto para `anon` é criada nas tabelas base,
--    evitando exposição de `host_token_hash`, `participant_token_hash`, PINs
--    ou dados de outras salas. Consultas autenticadas por sala passam pela
--    Edge Function `room-state` e atualizações ao vivo via Realtime Broadcast.
-- 4. Para o futuro (contas de professores), políticas dedicadas para
--    `owner_user_id = auth.uid()` permitem ao professor consultar suas próprias
--    salas sem expor salas de terceiros.

alter table public.rooms enable row level security;
alter table public.participants enable row level security;
alter table public.answers enable row level security;
alter table public.room_events enable row level security;

-- Garante que roles do cliente não possam escrever diretamente nas tabelas
revoke insert, update, delete on public.rooms from anon, authenticated;
revoke insert, update, delete on public.participants from anon, authenticated;
revoke insert, update, delete on public.answers from anon, authenticated;
revoke insert, update, delete on public.room_events from anon, authenticated;

-- Bloqueia leitura direta anônima nas tabelas base (evita vazar outras salas e hashes)
revoke select on public.rooms from anon;
revoke select on public.participants from anon;
revoke select on public.answers from anon;
revoke select on public.room_events from anon;

-- Política preparada para evolução futura: professores autenticados veem apenas suas próprias salas
drop policy if exists "Professores autenticados leem proprias salas" on public.rooms;
create policy "Professores autenticados leem proprias salas"
  on public.rooms
  for select
  to authenticated
  using (owner_user_id is not null and owner_user_id = auth.uid());

-- Política explícita de negação de escrita para clientes (defesa em profundidade)
drop policy if exists "Bloquear escrita direta em rooms" on public.rooms;
create policy "Bloquear escrita direta em rooms"
  on public.rooms
  for all
  to anon
  using (false)
  with check (false);

drop policy if exists "Bloquear acesso direto em participants" on public.participants;
create policy "Bloquear acesso direto em participants"
  on public.participants
  for all
  to anon
  using (false)
  with check (false);

drop policy if exists "Bloquear acesso direto em answers" on public.answers;
create policy "Bloquear acesso direto em answers"
  on public.answers
  for all
  to anon
  using (false)
  with check (false);

drop policy if exists "Bloquear acesso direto em room_events" on public.room_events;
create policy "Bloquear acesso direto em room_events"
  on public.room_events
  for all
  to anon
  using (false)
  with check (false);

-- ----------------------------------------------------------------------------
-- Função utilitária server-side para limpar salas expiradas (acionada por cron
-- ou pela Edge Function `cleanup-expired-rooms`).
-- ----------------------------------------------------------------------------
create or replace function public.cleanup_expired_rooms(retention_hours integer default 24)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  expired_count integer := 0;
  deleted_count integer := 0;
begin
  -- 1. Marca como 'expired' salas abertas que ultrapassaram expires_at
  update public.rooms
     set status = 'expired'
   where status in ('lobby', 'active')
     and expires_at <= now();
  get diagnostics expired_count = row_count;

  -- 2. Remove definitivamente salas encerradas/expiradas após janela de retenção
  delete from public.rooms
   where status in ('ended', 'expired')
     and expires_at <= now() - make_interval(hours => greatest(retention_hours, 1));
  get diagnostics deleted_count = row_count;

  return jsonb_build_object(
    'expired_marked', expired_count,
    'deleted_rooms', deleted_count,
    'executed_at', now()
  );
end;
$$;

-- Impede que usuários anônimos ou autenticados chamem cleanup diretamente
revoke execute on function public.cleanup_expired_rooms(integer) from public, anon, authenticated;
