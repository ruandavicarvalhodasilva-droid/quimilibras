# Arquitetura e Segurança do Supabase Realtime — QUIMILIBRAS

## Estado Atual (Testes Controlados)

- Os canais de sala utilizam o padrão `quimilibras:room:<roomId>` em modo **Broadcast + Presence** (canal público).
- Não existem políticas RLS em `realtime.messages` nesta fase, pois o modelo atual de entrada sem cadastro utiliza tokens próprios (`hostToken` e `participantToken`) em vez de sessões JWT de `auth.users`.
- **Mitigações já ativas**:
  1. `roomId` é um UUID v4 não-enumerável e `room-state` exige autenticação (`hostToken` ou `participantToken`) antes de retornar dados da sala.
  2. Todos os eventos críticos recebidos via Broadcast (`match_started`, `question_changed`, `answer_revealed`, `leaderboard_updated`, `match_ended`) disparam `onAuthoritativeRefreshNeeded` em `src/services/multiplayer/realtimeService.ts`, fazendo a UI confirmar o estado real diretamente na Edge Function `room-state` no servidor.
  3. Um cliente malicioso **não consegue** alterar pontuações no banco nem revelar respostas antes da hora via Broadcast.

## Limitação Conhecida

- Um participante já admitido na sala (que conhece o `roomId`) poderia, em tese, publicar mensagens Broadcast/Presence diretamente no canal público, gerando ruído ou forçando chamadas extras a `room-state`.

## Evolução Compatível Recomendada (Sem Exigir Cadastro de Usuários)

Quando o projeto avançar para uso aberto em produção em larga escala:
1. Nas Edge Functions `create-room` e `join-room`, emitir um **JWT de curta duração** (assinado no servidor com o JWT Secret do projeto Supabase) contendo claims customizadas `{ role: 'authenticated', room_id: '<uuid>', quimilibras_role: 'host' | 'participant' }`.
2. Configurar `supabase.realtime.setAuth(roomRealtimeJwt)` no cliente e ativar `config: { private: true }` em `subscribeToRoom(...)`.
3. Criar políticas RLS em `realtime.messages`:
   - `SELECT` (receber Broadcast/Presence): permitido apenas quando `realtime.topic() = 'quimilibras:room:' || (auth.jwt() ->> 'room_id')`.
   - `INSERT` para `extension = 'broadcast'`: **bloqueado** para clientes (somente `service_role` nas Edge Functions publica eventos autoritativos).
   - `INSERT` para `extension = 'presence'`: permitido apenas na própria sala.
