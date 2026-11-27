import type {
  AnimationKeyframe,
  AvatarAnimationClip,
  AvatarPose,
  EulerPose,
  EyeGazePose,
  FacialExpressionPose,
  FacialTrackSegment,
  FingerJointPose,
  HandFingersPose,
  HandSide,
  KeyframeEasing,
  LibrasAnimationMetadata,
  SpatialTarget,
} from './types'
import {
  createDefaultMetadata,
  createDefaultSpatialTarget,
  createNeutralEyes,
  createNeutralFace,
  createNeutralPose,
  FINGER_NAMES,
} from './poses'
import { roundTime, sortKeyframes } from './timelineEngine'

const STORAGE_KEY = 'quimilibras.avatar3d.animations.v1'

function safeNumber(value: unknown, fallback: number, min = -Math.PI, max = Math.PI): number {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    return fallback
  }
  return Math.max(min, Math.min(max, value))
}

function sanitizeEuler(raw: unknown, fallback: EulerPose): EulerPose {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<EulerPose>
  return {
    x: safeNumber(obj.x, fallback.x),
    y: safeNumber(obj.y, fallback.y),
    z: safeNumber(obj.z, fallback.z),
  }
}

function sanitizeSpatialTarget(raw: unknown, side: HandSide): SpatialTarget {
  const base = createDefaultSpatialTarget(side)
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<SpatialTarget>
  return {
    enabled: obj.enabled === true,
    x: safeNumber(obj.x, base.x, -0.55, 0.55),
    y: safeNumber(obj.y, base.y, 0.85, 1.75),
    z: safeNumber(obj.z, base.z, 0.02, 0.58),
  }
}

function sanitizeFinger(raw: unknown, fallback: FingerJointPose): FingerJointPose {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<FingerJointPose>
  return {
    proximal: safeNumber(obj.proximal, fallback.proximal, -0.5, 1.8),
    middle: safeNumber(obj.middle, fallback.middle, -0.3, 1.8),
    distal: safeNumber(obj.distal, fallback.distal, -0.3, 1.6),
    spread: safeNumber(obj.spread, fallback.spread, -0.6, 0.6),
  }
}

function sanitizeHandFingers(raw: unknown, fallback: HandFingersPose): HandFingersPose {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<HandFingersPose>
  const out = {} as HandFingersPose
  for (const name of FINGER_NAMES) {
    out[name] = sanitizeFinger(obj[name], fallback[name])
  }
  return out
}

function sanitizeFace(raw: unknown, fallback: FacialExpressionPose): FacialExpressionPose {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<FacialExpressionPose>
  return {
    browsUp: safeNumber(obj.browsUp, fallback.browsUp, 0, 1),
    browsDown: safeNumber(obj.browsDown, fallback.browsDown, 0, 1),
    eyesClose: safeNumber(obj.eyesClose, fallback.eyesClose, 0, 1),
    eyesWide: safeNumber(obj.eyesWide, fallback.eyesWide, 0, 1),
    squint: safeNumber(obj.squint, fallback.squint, 0, 1),
    smileClose: safeNumber(obj.smileClose, fallback.smileClose, 0, 1),
    smileOpen: safeNumber(obj.smileOpen, fallback.smileOpen, 0, 1),
    mouthOpen: safeNumber(obj.mouthOpen, fallback.mouthOpen, 0, 1),
    cheeksPuff: safeNumber(obj.cheeksPuff, fallback.cheeksPuff, 0, 1),
    lipsPucker: safeNumber(obj.lipsPucker, fallback.lipsPucker, 0, 1),
    mouthSad: safeNumber(obj.mouthSad, fallback.mouthSad, 0, 1),
  }
}

function sanitizeEyes(raw: unknown, fallback: EyeGazePose): EyeGazePose {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<EyeGazePose>
  return {
    x: safeNumber(obj.x, fallback.x, -0.25, 0.25),
    y: safeNumber(obj.y, fallback.y, -0.3, 0.3),
  }
}

function sanitizePose(raw: unknown): AvatarPose {
  const base = createNeutralPose()
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<AvatarPose>
  return {
    head: sanitizeEuler(obj.head, base.head),
    neck: sanitizeEuler(obj.neck, base.neck),
    leftArm: sanitizeEuler(obj.leftArm, base.leftArm),
    rightArm: sanitizeEuler(obj.rightArm, base.rightArm),
    leftForeArm: sanitizeEuler(obj.leftForeArm, base.leftForeArm),
    rightForeArm: sanitizeEuler(obj.rightForeArm, base.rightForeArm),
    leftHand: sanitizeEuler(obj.leftHand, base.leftHand),
    rightHand: sanitizeEuler(obj.rightHand, base.rightHand),
    leftFingers: sanitizeHandFingers(obj.leftFingers, base.leftFingers),
    rightFingers: sanitizeHandFingers(obj.rightFingers, base.rightFingers),
    face: sanitizeFace(obj.face, base.face),
    eyes: sanitizeEyes(obj.eyes, base.eyes ?? createNeutralEyes()),
    leftHandIK: sanitizeSpatialTarget(obj.leftHandIK, 'left'),
    rightHandIK: sanitizeSpatialTarget(obj.rightHandIK, 'right'),
  }
}

function sanitizeMetadata(raw: unknown): LibrasAnimationMetadata {
  const base = createDefaultMetadata()
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<LibrasAnimationMetadata>
  const validStatuses = [
    'technical_draft',
    'pending_linguistic_validation',
    'validated',
    'rejected',
  ] as const

  const status = validStatuses.includes(obj.validationStatus as (typeof validStatuses)[number])
    ? (obj.validationStatus as LibrasAnimationMetadata['validationStatus'])
    : base.validationStatus

  return {
    chemicalConcept: typeof obj.chemicalConcept === 'string' ? obj.chemicalConcept : '',
    signDescription: typeof obj.signDescription === 'string' ? obj.signDescription : '',
    movementSequence: typeof obj.movementSequence === 'string' ? obj.movementSequence : '',
    facialExpressionsNote:
      typeof obj.facialExpressionsNote === 'string' ? obj.facialExpressionsNote : '',
    handOrientation: typeof obj.handOrientation === 'string' ? obj.handOrientation : '',
    fingerConfiguration:
      typeof obj.fingerConfiguration === 'string' ? obj.fingerConfiguration : '',
    referenceSource: typeof obj.referenceSource === 'string' ? obj.referenceSource : '',
    linguisticValidator:
      typeof obj.linguisticValidator === 'string' ? obj.linguisticValidator : '',
    validationStatus: status,
  }
}

function sanitizeEasing(raw: unknown): KeyframeEasing {
  if (
    raw === 'linear' ||
    raw === 'easeInOut' ||
    raw === 'smootherStep' ||
    raw === 'anticipateSettle'
  ) {
    return raw
  }
  return 'smootherStep'
}

function sanitizeFacialTracks(raw: unknown): FacialTrackSegment[] {
  if (!Array.isArray(raw)) return []
  const baseFace = createNeutralFace()
  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item, idx) => {
      const seg = item as Partial<FacialTrackSegment>
      const startTime = roundTime(safeNumber(seg.startTime, 0, 0, 120))
      const endTime = roundTime(
        Math.max(startTime + 0.2, safeNumber(seg.endTime, startTime + 1, 0.2, 120)),
      )
      return {
        id: typeof seg.id === 'string' && seg.id ? seg.id : `face-import-${Date.now()}-${idx}`,
        label:
          typeof seg.label === 'string' && seg.label.trim()
            ? seg.label.trim()
            : `Expressão ${idx + 1}`,
        startTime,
        endTime,
        blendSeconds: roundTime(safeNumber(seg.blendSeconds, 0.25, 0.05, 1.5)),
        expression: sanitizeFace(seg.expression, baseFace),
        linguisticRoleNote:
          typeof seg.linguisticRoleNote === 'string' ? seg.linguisticRoleNote : '',
      }
    })
    .sort((a, b) => a.startTime - b.startTime)
}

export function exportAnimationToJson(clip: AvatarAnimationClip): string {
  return JSON.stringify(clip, null, 2)
}

export function downloadAnimationJson(clip: AvatarAnimationClip): void {
  const json = exportAnimationToJson(clip)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const slug =
    clip.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'animacao-avatar-3d'

  const link = document.createElement('a')
  link.href = url
  link.download = `${slug}.quimilibras-anim.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function parseAndValidateAnimationJson(
  rawText: string,
): { ok: true; clip: AvatarAnimationClip } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText) as Partial<AvatarAnimationClip>
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'O arquivo JSON não contém um objeto de animação válido.' }
    }
    if (!Array.isArray(parsed.keyframes) || parsed.keyframes.length === 0) {
      return {
        ok: false,
        error: 'O arquivo JSON precisa conter ao menos 1 pose em "keyframes".',
      }
    }

    const keyframes: AnimationKeyframe[] = sortKeyframes(
      parsed.keyframes.map((rawKf, idx) => {
        const kf = (rawKf && typeof rawKf === 'object' ? rawKf : {}) as Partial<AnimationKeyframe>
        return {
          id: typeof kf.id === 'string' && kf.id ? kf.id : `kf-import-${Date.now()}-${idx}`,
          label: typeof kf.label === 'string' && kf.label.trim() ? kf.label : `Pose ${idx + 1}`,
          timeSeconds: roundTime(safeNumber(kf.timeSeconds, idx, 0, 120)),
          easing: sanitizeEasing(kf.easing),
          anticipation: safeNumber(kf.anticipation, 0.08, 0, 0.35),
          settle: safeNumber(kf.settle, 0.08, 0, 0.35),
          pose: sanitizePose(kf.pose),
        }
      }),
    )

    const facialTracks = sanitizeFacialTracks(parsed.facialTracks)
    const maxKfTime = keyframes.reduce((acc, kf) => Math.max(acc, kf.timeSeconds), 0)
    const maxFaceTime = facialTracks.reduce((acc, seg) => Math.max(acc, seg.endTime), 0)
    const now = new Date().toISOString()

    const clip: AvatarAnimationClip = {
      schemaVersion: '1.2',
      id: `anim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name.trim()
          : 'Animação importada',
      description: typeof parsed.description === 'string' ? parsed.description : '',
      category:
        typeof parsed.category === 'string' && parsed.category.trim()
          ? parsed.category.trim()
          : 'Geral',
      collection:
        typeof parsed.collection === 'string' && parsed.collection.trim()
          ? parsed.collection.trim()
          : 'Sem coleção',
      isTechnicalDraft: parsed.isTechnicalDraft !== false,
      durationSeconds: Math.max(
        0.5,
        roundTime(safeNumber(parsed.durationSeconds, Math.max(2, maxKfTime), 0.5, 120)),
        maxKfTime,
        maxFaceTime,
      ),
      loop: parsed.loop !== false,
      keyframes,
      facialTracks,
      metadata: sanitizeMetadata(parsed.metadata),
      thumbnailDataUrl:
        typeof parsed.thumbnailDataUrl === 'string' &&
        parsed.thumbnailDataUrl.startsWith('data:image/')
          ? parsed.thumbnailDataUrl
          : null,
      createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : now,
      updatedAt: now,
    }

    return { ok: true, clip }
  } catch {
    return { ok: false, error: 'Não foi possível interpretar o arquivo JSON selecionado.' }
  }
}

export function parseBatchAnimationJson(
  rawText: string,
): { ok: true; clips: AvatarAnimationClip[] } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText)
    if (Array.isArray(parsed)) {
      const clips: AvatarAnimationClip[] = []
      for (const item of parsed) {
        const res = parseAndValidateAnimationJson(JSON.stringify(item))
        if (res.ok) clips.push(res.clip)
      }
      if (clips.length === 0) {
        return { ok: false, error: 'Nenhuma animação válida encontrada no lote JSON.' }
      }
      return { ok: true, clips }
    }
    const single = parseAndValidateAnimationJson(rawText)
    if (!single.ok) return single
    return { ok: true, clips: [single.clip] }
  } catch {
    return { ok: false, error: 'Arquivo JSON inválido para importação.' }
  }
}

export function loadSavedAnimations(): AvatarAnimationClip[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const valid: AvatarAnimationClip[] = []
    for (const item of parsed) {
      const check = parseAndValidateAnimationJson(JSON.stringify(item))
      if (check.ok) {
        valid.push({
          ...check.clip,
          id: typeof item?.id === 'string' && item.id ? item.id : check.clip.id,
        })
      }
    }
    return valid
  } catch {
    return []
  }
}

export function saveAnimationsToStorage(clips: readonly AvatarAnimationClip[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clips))
  } catch {
    // Fallback sem miniaturas caso localStorage atinja limite de cota
    try {
      const compact = clips.map((c) => ({ ...c, thumbnailDataUrl: null }))
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact))
    } catch {
      // Ignora silenciosamente
    }
  }
}
