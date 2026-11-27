import type {
  AnimationKeyframe,
  AvatarAnimationClip,
  AvatarPose,
  FacialExpressionPose,
  FacialTrackSegment,
  KeyframeEasing,
} from './types'
import {
  blendFace,
  clonePose,
  createDefaultMetadata,
  createNeutralPose,
  interpolatePose,
  smootherStep,
} from './poses'

export function sortKeyframes(keyframes: readonly AnimationKeyframe[]): AnimationKeyframe[] {
  return [...keyframes].sort((a, b) => a.timeSeconds - b.timeSeconds)
}

export function roundTime(seconds: number): number {
  return Math.max(0, Math.round(seconds * 100) / 100)
}

function applyFacialTracksAtTime(
  baseFace: FacialExpressionPose,
  tracks: readonly FacialTrackSegment[] | undefined,
  t: number,
): FacialExpressionPose {
  if (!tracks || tracks.length === 0) return baseFace
  let result = { ...baseFace }

  for (const seg of tracks) {
    if (t < seg.startTime || t > seg.endTime) continue
    const segLen = Math.max(0.05, seg.endTime - seg.startTime)
    const blend = Math.min(Math.max(0.05, seg.blendSeconds), segLen * 0.48)

    let weight = 1
    if (t - seg.startTime < blend) {
      weight = smootherStep((t - seg.startTime) / blend)
    } else if (seg.endTime - t < blend) {
      weight = smootherStep((seg.endTime - t) / blend)
    }
    result = blendFace(result, seg.expression, weight)
  }

  return result
}

export function sampleAnimationAtTime(
  clip: AvatarAnimationClip | null | undefined,
  timeSeconds: number,
): AvatarPose {
  if (!clip || clip.keyframes.length === 0) {
    return createNeutralPose()
  }

  const sorted = sortKeyframes(clip.keyframes)
  const duration = Math.max(0.1, clip.durationSeconds)
  const t = clip.loop
    ? ((timeSeconds % duration) + duration) % duration
    : Math.max(0, Math.min(duration, timeSeconds))

  let pose: AvatarPose
  if (sorted.length === 1 || t <= sorted[0].timeSeconds) {
    pose = clonePose(sorted[0].pose)
  } else {
    const last = sorted[sorted.length - 1]
    if (t >= last.timeSeconds) {
      pose = clonePose(last.pose)
    } else {
      pose = clonePose(last.pose)
      for (let i = 0; i < sorted.length - 1; i++) {
        const current = sorted[i]
        const next = sorted[i + 1]
        if (t >= current.timeSeconds && t <= next.timeSeconds) {
          const span = Math.max(0.0001, next.timeSeconds - current.timeSeconds)
          const localT = (t - current.timeSeconds) / span
          pose = interpolatePose(
            current.pose,
            next.pose,
            localT,
            next.easing,
            next.anticipation ?? 0.08,
            next.settle ?? 0.08,
          )
          break
        }
      }
    }
  }

  pose.face = applyFacialTracksAtTime(pose.face, clip.facialTracks, t)
  return pose
}

export function createEmptyAnimationClip(name = 'Rascunho técnico 1'): AvatarAnimationClip {
  const now = new Date().toISOString()
  return {
    schemaVersion: '1.2',
    id: `anim-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    description: '',
    category: 'Geral',
    collection: 'Sem coleção',
    isTechnicalDraft: true,
    durationSeconds: 3,
    loop: true,
    keyframes: [
      {
        id: `kf-${Date.now()}-0`,
        label: 'Pose inicial (neutra)',
        timeSeconds: 0,
        easing: 'smootherStep',
        anticipation: 0.06,
        settle: 0.08,
        pose: createNeutralPose(),
      },
    ],
    facialTracks: [],
    metadata: createDefaultMetadata(),
    thumbnailDataUrl: null,
    createdAt: now,
    updatedAt: now,
  }
}

export function addOrUpdateKeyframe(
  clip: AvatarAnimationClip,
  timeSeconds: number,
  pose: AvatarPose,
  label?: string,
  easing: KeyframeEasing = 'smootherStep',
): AvatarAnimationClip {
  const rounded = roundTime(timeSeconds)
  const existingIdx = clip.keyframes.findIndex(
    (kf) => Math.abs(kf.timeSeconds - rounded) < 0.04,
  )

  const nextKeyframes = [...clip.keyframes]
  if (existingIdx >= 0) {
    nextKeyframes[existingIdx] = {
      ...nextKeyframes[existingIdx],
      label: label?.trim() || nextKeyframes[existingIdx].label,
      easing,
      pose: clonePose(pose),
    }
  } else {
    nextKeyframes.push({
      id: `kf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: label?.trim() || `Pose ${rounded.toFixed(2)}s`,
      timeSeconds: rounded,
      easing,
      anticipation: 0.08,
      settle: 0.08,
      pose: clonePose(pose),
    })
  }

  const sorted = sortKeyframes(nextKeyframes)
  const maxTime = sorted.reduce((acc, kf) => Math.max(acc, kf.timeSeconds), 0)

  return {
    ...clip,
    durationSeconds: Math.max(clip.durationSeconds, roundTime(maxTime)),
    keyframes: sorted,
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Ajusta a duração individual de uma transição (intervalo entre o keyframe anterior e este),
 * deslocando suavemente os keyframes posteriores para preservar a sincronia da linha do tempo.
 */
export function updateKeyframeTransitionDuration(
  clip: AvatarAnimationClip,
  keyframeId: string,
  newTransitionSeconds: number,
): AvatarAnimationClip {
  const sorted = sortKeyframes(clip.keyframes)
  const idx = sorted.findIndex((kf) => kf.id === keyframeId)
  if (idx <= 0) return clip

  const prevTime = sorted[idx - 1].timeSeconds
  const oldTime = sorted[idx].timeSeconds
  const targetTime = roundTime(prevTime + Math.max(0.15, newTransitionSeconds))
  const delta = targetTime - oldTime

  const updated = sorted.map((kf, i) =>
    i >= idx ? { ...kf, timeSeconds: roundTime(kf.timeSeconds + delta) } : kf,
  )
  const maxTime = updated.reduce((acc, kf) => Math.max(acc, kf.timeSeconds), 0)

  return {
    ...clip,
    durationSeconds: Math.max(clip.durationSeconds, roundTime(maxTime)),
    keyframes: updated,
    updatedAt: new Date().toISOString(),
  }
}

export function removeKeyframe(
  clip: AvatarAnimationClip,
  keyframeId: string,
): AvatarAnimationClip {
  return {
    ...clip,
    keyframes: clip.keyframes.filter((kf) => kf.id !== keyframeId),
    updatedAt: new Date().toISOString(),
  }
}

export function moveKeyframeTime(
  clip: AvatarAnimationClip,
  keyframeId: string,
  newTimeSeconds: number,
): AvatarAnimationClip {
  const clamped = roundTime(Math.max(0, Math.min(60, newTimeSeconds)))
  const updated = sortKeyframes(
    clip.keyframes.map((kf) =>
      kf.id === keyframeId ? { ...kf, timeSeconds: clamped } : kf,
    ),
  )
  const maxTime = updated.reduce((acc, kf) => Math.max(acc, kf.timeSeconds), 0)
  return {
    ...clip,
    durationSeconds: Math.max(clip.durationSeconds, roundTime(maxTime)),
    keyframes: updated,
    updatedAt: new Date().toISOString(),
  }
}

export function duplicateKeyframe(
  clip: AvatarAnimationClip,
  keyframeId: string,
  offsetSeconds = 0.5,
): AvatarAnimationClip {
  const source = clip.keyframes.find((kf) => kf.id === keyframeId)
  if (!source) return clip
  const targetTime = roundTime(source.timeSeconds + offsetSeconds)
  return addOrUpdateKeyframe(
    clip,
    targetTime,
    source.pose,
    `${source.label} (cópia)`,
    source.easing,
  )
}

export function addFacialTrackSegment(
  clip: AvatarAnimationClip,
  segment: Omit<FacialTrackSegment, 'id'>,
): AvatarAnimationClip {
  const start = roundTime(Math.max(0, segment.startTime))
  const end = roundTime(Math.max(start + 0.2, segment.endTime))
  const next: FacialTrackSegment = {
    ...segment,
    id: `face-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    startTime: start,
    endTime: end,
    blendSeconds: roundTime(Math.max(0.05, Math.min(1.5, segment.blendSeconds))),
    expression: { ...segment.expression },
  }

  return {
    ...clip,
    durationSeconds: Math.max(clip.durationSeconds, end),
    facialTracks: [...(clip.facialTracks || []), next].sort(
      (a, b) => a.startTime - b.startTime,
    ),
    updatedAt: new Date().toISOString(),
  }
}

export function removeFacialTrackSegment(
  clip: AvatarAnimationClip,
  segmentId: string,
): AvatarAnimationClip {
  return {
    ...clip,
    facialTracks: (clip.facialTracks || []).filter((s) => s.id !== segmentId),
    updatedAt: new Date().toISOString(),
  }
}

export function duplicateAnimationClip(clip: AvatarAnimationClip): AvatarAnimationClip {
  const now = new Date().toISOString()
  return {
    ...clip,
    id: `anim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: `${clip.name} (cópia)`,
    keyframes: clip.keyframes.map((kf, idx) => ({
      ...kf,
      id: `kf-dup-${Date.now()}-${idx}`,
      pose: clonePose(kf.pose),
    })),
    facialTracks: (clip.facialTracks || []).map((seg, idx) => ({
      ...seg,
      id: `face-dup-${Date.now()}-${idx}`,
      expression: { ...seg.expression },
    })),
    metadata: { ...clip.metadata },
    createdAt: now,
    updatedAt: now,
  }
}
