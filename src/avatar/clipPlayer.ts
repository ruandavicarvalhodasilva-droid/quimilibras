import type { AvatarAnimationClip, AvatarPose } from './types'
import { sampleAnimationAtTime } from './timelineEngine'

export interface ClipPlayerState {
  currentTime: number
  isPlaying: boolean
  speed: number
  pose: AvatarPose
}

/**
 * Reprodutor independente de interface para clipes AvatarAnimationClip.
 * Preparado para consumo direto em futuros módulos (como LibrasGame) sem
 * depender de nenhum componente do Estúdio de Animação.
 */
export function createClipPlayerState(
  clip: AvatarAnimationClip | null,
  autoPlay = false,
  speed = 1,
): ClipPlayerState {
  return {
    currentTime: 0,
    isPlaying: autoPlay,
    speed,
    pose: sampleAnimationAtTime(clip, 0),
  }
}

export function stepClipPlayer(
  state: ClipPlayerState,
  clip: AvatarAnimationClip | null,
  deltaSeconds: number,
): ClipPlayerState {
  if (!state.isPlaying || !clip) return state
  const duration = Math.max(0.5, clip.durationSeconds)
  const dt = Math.min(Math.max(0, deltaSeconds), 0.05)
  const nextRaw = state.currentTime + dt * state.speed

  if (nextRaw >= duration) {
    if (clip.loop) {
      const wrapped = nextRaw % duration
      return {
        ...state,
        currentTime: wrapped,
        pose: sampleAnimationAtTime(clip, wrapped),
      }
    }
    return {
      ...state,
      currentTime: duration,
      isPlaying: false,
      pose: sampleAnimationAtTime(clip, duration),
    }
  }

  return {
    ...state,
    currentTime: nextRaw,
    pose: sampleAnimationAtTime(clip, nextRaw),
  }
}
