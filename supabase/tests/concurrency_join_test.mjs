/**
 * Teste de concorrência REAL contra a Edge Function `join-room` + PostgreSQL
 * (executar SOMENTE após aplicar a Migration 004 e implantar `create-room` e `join-room`).
 *
 * Uso:
 *   node supabase/tests/concurrency_join_test.mjs
 *   (lê VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY de .env.local)
 */
import fs from 'node:fs'
import path from 'node:path'

const envPath = path.resolve('.env.local')
const envRaw = fs.readFileSync(envPath, 'utf8')
const env = Object.fromEntries(
  envRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=')
      return [l.slice(0, i), l.slice(i + 1)]
    }),
)

const baseUrl = `${env.VITE_SUPABASE_URL}/functions/v1`
const headers = {
  'Content-Type': 'application/json',
  apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
  Authorization: `Bearer ${env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
}

async function callFn(name, body) {
  const res = await fetch(`${baseUrl}/${name}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

// 1. Cria sala com exatamente 2 vagas
const created = await callFn('create-room', {
  gameMode: 'chemistry',
  difficulty: 'facil',
  timerDuration: 60,
  maxParticipants: 2,
})
if (created.status !== 201) throw new Error('Falha ao criar sala: ' + JSON.stringify(created))
const { room, hostToken } = created.data

// 2. Ocupa vaga 1/2
const first = await callFn('join-room', { pin: room.pin, nickname: 'Vaga1' })
if (first.status !== 201) throw new Error('Falha vaga 1')

// 3. Dispara 2 entradas SIMULTÂNEAS disputando a última vaga (2/2)
const [raceA, raceB] = await Promise.all([
  callFn('join-room', { pin: room.pin, nickname: 'DisputaA' }),
  callFn('join-room', { pin: room.pin, nickname: 'DisputaB' }),
])
const statuses = [raceA.status, raceB.status].sort()
console.log('Disputa última vaga (esperado [201, 409]):', statuses)
if (statuses[0] !== 201 || statuses[1] !== 409) {
  throw new Error('Condição de corrida detectada na última vaga: ' + JSON.stringify(statuses))
}

// 4. Encerra sala de teste
await callFn('host-control', { roomId: room.id, hostToken, action: 'end_room' })
console.log('CONCURRENCY_REAL_TEST_PASSED')
