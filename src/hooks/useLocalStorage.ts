import { useCallback, useState } from 'react'
import type { GameMode, GameSettings, SessionResult } from '@/types/game'

export const STORAGE_KEYS = {
  SETTINGS: 'quimilibras:settings:v1',
  HISTORY: 'quimilibras:history:v1',
  LAST_RESULT: 'quimilibras:last-result:v1',
} as const

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  difficulty: 'todas',
  secondsPerQuestion: 60,
  showCaptions: true,
}

export function readStorageJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorageJson<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() =>
    readStorageJson<T>(key, initialValue),
  )

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value
        writeStorageJson(key, nextValue)
        return nextValue
      })
    },
    [key],
  )

  return [storedValue, setValue] as const
}

export function saveSessionResult(result: SessionResult): void {
  writeStorageJson(STORAGE_KEYS.LAST_RESULT, result)
  const history = readStorageJson<SessionResult[]>(STORAGE_KEYS.HISTORY, [])
  const updated = [result, ...history].slice(0, 20)
  writeStorageJson(STORAGE_KEYS.HISTORY, updated)
}

export function getLastSessionResult(): SessionResult | null {
  return readStorageJson<SessionResult | null>(STORAGE_KEYS.LAST_RESULT, null)
}

export function getSessionHistory(): SessionResult[] {
  return readStorageJson<SessionResult[]>(STORAGE_KEYS.HISTORY, [])
}

export function clearSessionHistory(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(STORAGE_KEYS.HISTORY)
  } catch {
    // Ignora falha silenciosa de storage bloqueado
  }
}

export function getBestScoreByMode(mode: GameMode): number {
  const history = getSessionHistory()
  return history
    .filter((entry) => entry.mode === mode)
    .reduce((best, entry) => Math.max(best, entry.score), 0)
}
