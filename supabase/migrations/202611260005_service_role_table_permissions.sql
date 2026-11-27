-- ============================================================================
-- QUIMILIBRAS — Migration 005: Permissões Mínimas de Tabela para service_role
-- ============================================================================
-- Concede exclusivamente os privilégios mínimos necessários para as Edge
-- Functions atuarem sob `service_role`, sem DELETE e sem acesso direto a
-- `public.answers` (gravada apenas via RPC `record_participant_answer`).

GRANT SELECT, INSERT, UPDATE ON TABLE public.rooms TO service_role;

GRANT SELECT, UPDATE ON TABLE public.participants TO service_role;

GRANT INSERT ON TABLE public.room_events TO service_role;

GRANT USAGE, SELECT ON SEQUENCE public.room_events_id_seq TO service_role;
