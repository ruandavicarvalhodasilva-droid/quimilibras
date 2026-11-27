-- ============================================================================
-- QUIMILIBRAS — Migration 001: Estrutura do Multiplayer Online
-- ============================================================================
-- Decisões arquiteturais:
-- 1. Qualquer pessoa pode criar sala sem cadastro (autenticação do host via
--    hash SHA-256 em `host_token_hash`), mantendo `owner_user_id` opcional para
--    suporte futuro a contas de professores sem reconstrução do banco.
-- 2. Participantes entram com PIN + apelido e recebem token próprio cujo hash
--    fica em `participant_token_hash`, impedindo falsificação de respostas.
-- 3. `question_started_at` e `is_answer_revealed` permitem validação de tempo
--    e estado no servidor (sem confiar no relógio do navegador).
-- 4. `room_events` registra trilha auditável de eventos da partida para
--    sincronização e reconexão.

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABELA: rooms
-- ----------------------------------------------------------------------------
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  pin char(6) not null check (pin ~ '^[0-9]{6}$'),
  host_token_hash text not null check (char_length(host_token_hash) = 64),
  owner_user_id uuid references auth.users(id) on delete set null,
  status text not null default 'lobby'
    check (status in ('lobby', 'active', 'ended', 'expired')),
  game_mode text not null default 'mixed'
    check (game_mode in ('chemistry', 'libras', 'mixed')),
  difficulty text not null default 'todas'
    check (difficulty in ('todas', 'facil', 'medio', 'dificil')),
  timer_duration integer not null default 60
    check (timer_duration in (0, 30, 60, 90)),
  current_question_index integer not null default 0
    check (current_question_index >= 0),
  is_answer_revealed boolean not null default false,
  is_explanation_visible boolean not null default false,
  question_started_at timestamptz,
  max_participants integer not null default 100
    check (max_participants between 2 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '4 hours')
);

-- Garante PIN exclusivo entre salas abertas (lobby ou em andamento)
create unique index if not exists rooms_active_pin_unique_idx
  on public.rooms (pin)
  where status in ('lobby', 'active');

create index if not exists rooms_expires_at_idx
  on public.rooms (expires_at)
  where status in ('lobby', 'active');

create index if not exists rooms_owner_user_id_idx
  on public.rooms (owner_user_id)
  where owner_user_id is not null;

-- ----------------------------------------------------------------------------
-- 2. TABELA: participants
-- ----------------------------------------------------------------------------
create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 2 and 24),
  nickname_normalized text generated always as (lower(btrim(nickname))) stored,
  participant_token_hash text not null check (char_length(participant_token_hash) = 64),
  score integer not null default 0 check (score >= 0),
  correct_answers integer not null default 0 check (correct_answers >= 0),
  incorrect_answers integer not null default 0 check (incorrect_answers >= 0),
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  connection_status text not null default 'online'
    check (connection_status in ('online', 'reconnecting', 'offline'))
);

-- Impede apelidos duplicados (case-insensitive) na mesma sala
create unique index if not exists participants_room_nickname_unique_idx
  on public.participants (room_id, nickname_normalized);

-- Otimiza consultas de placar ordenado por sala
create index if not exists participants_room_leaderboard_idx
  on public.participants (room_id, score desc, correct_answers desc, joined_at asc);

-- ----------------------------------------------------------------------------
-- 3. TABELA: answers
-- ----------------------------------------------------------------------------
create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  participant_id uuid not null references public.participants(id) on delete cascade,
  question_id text not null check (char_length(question_id) between 2 and 64),
  selected_answer smallint not null check (selected_answer between 0 and 3),
  is_correct boolean not null,
  points_awarded integer not null default 0 check (points_awarded >= 0),
  answered_at timestamptz not null default now(),
  -- Impede respostas duplicadas do mesmo participante na mesma questão
  constraint answers_unique_participant_question unique (room_id, participant_id, question_id)
);

create index if not exists answers_room_question_idx
  on public.answers (room_id, question_id);

-- ----------------------------------------------------------------------------
-- 4. TABELA: room_events
-- ----------------------------------------------------------------------------
create table if not exists public.room_events (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  event_type text not null check (
    event_type in (
      'room_created',
      'participant_joined',
      'participant_left',
      'match_started',
      'question_changed',
      'answer_received',
      'answer_revealed',
      'leaderboard_updated',
      'match_ended'
    )
  ),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists room_events_room_created_idx
  on public.room_events (room_id, created_at desc);

-- Trigger para manter updated_at em rooms
create or replace function public.set_rooms_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_rooms_updated_at on public.rooms;
create trigger trg_rooms_updated_at
  before update on public.rooms
  for each row
  execute function public.set_rooms_updated_at();
