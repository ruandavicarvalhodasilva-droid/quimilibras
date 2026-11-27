import * as THREE from 'three'
import type {
  AvatarPose,
  EulerPose,
  EyeGazePose,
  FacialExpressionPose,
  FingerJointPose,
  FingerName,
  HandFingersPose,
  HandPresetId,
  HandSide,
  KeyframeEasing,
  LibrasAnimationMetadata,
  SpatialTarget,
} from './types'

export const FINGER_NAMES: readonly FingerName[] = [
  'thumb',
  'index',
  'middle',
  'ring',
  'pinky',
] as const

export const FINGER_LABELS_PT: Record<FingerName, string> = {
  thumb: 'Polegar',
  index: 'Indicador',
  middle: 'Médio',
  ring: 'Anelar',
  pinky: 'Mínimo',
}

export const HAND_PRESET_LABELS_PT: Record<HandPresetId, string> = {
  open: 'Mão aberta',
  relaxed: 'Mão relaxada',
  closed: 'Mão fechada',
}

const _qA = new THREE.Quaternion()
const _qB = new THREE.Quaternion()
const _qOut = new THREE.Quaternion()
const _eA = new THREE.Euler(0, 0, 0, 'XYZ')
const _eB = new THREE.Euler(0, 0, 0, 'XYZ')
const _eOut = new THREE.Euler(0, 0, 0, 'XYZ')

export function createNeutralFingerJoint(): FingerJointPose {
  return { proximal: 0.14, middle: 0.16, distal: 0.12, spread: 0 }
}

export function createHandPresetFingers(preset: HandPresetId): HandFingersPose {
  if (preset === 'open') {
    return {
      thumb: { proximal: 0.04, middle: 0.04, distal: 0.02, spread: 0.2 },
      index: { proximal: 0.03, middle: 0.03, distal: 0.02, spread: 0.12 },
      middle: { proximal: 0.02, middle: 0.02, distal: 0.02, spread: 0.02 },
      ring: { proximal: 0.03, middle: 0.03, distal: 0.02, spread: -0.06 },
      pinky: { proximal: 0.04, middle: 0.04, distal: 0.03, spread: -0.14 },
    }
  }
  if (preset === 'closed') {
    return {
      thumb: { proximal: 0.92, middle: 0.95, distal: 0.8, spread: -0.12 },
      index: { proximal: 1.18, middle: 1.25, distal: 0.95, spread: 0 },
      middle: { proximal: 1.22, middle: 1.28, distal: 0.98, spread: 0 },
      ring: { proximal: 1.2, middle: 1.26, distal: 0.96, spread: 0 },
      pinky: { proximal: 1.16, middle: 1.22, distal: 0.92, spread: 0 },
    }
  }
  return {
    thumb: { proximal: 0.18, middle: 0.16, distal: 0.12, spread: 0.06 },
    index: { proximal: 0.2, middle: 0.24, distal: 0.16, spread: 0.03 },
    middle: { proximal: 0.24, middle: 0.28, distal: 0.18, spread: 0 },
    ring: { proximal: 0.28, middle: 0.32, distal: 0.22, spread: -0.02 },
    pinky: { proximal: 0.32, middle: 0.36, distal: 0.24, spread: -0.04 },
  }
}

export function createNeutralHandFingers(): HandFingersPose {
  return createHandPresetFingers('relaxed')
}

export function createNeutralFace(): FacialExpressionPose {
  return {
    browsUp: 0,
    browsDown: 0,
    eyesClose: 0,
    eyesWide: 0,
    squint: 0,
    smileClose: 0,
    smileOpen: 0,
    mouthOpen: 0,
    cheeksPuff: 0,
    lipsPucker: 0,
    mouthSad: 0,
  }
}

export function createNeutralEyes(): EyeGazePose {
  return { x: 0, y: 0 }
}

export function createDefaultSpatialTarget(side: HandSide): SpatialTarget {
  return {
    enabled: false,
    x: side === 'left' ? 0.14 : -0.14,
    y: 1.2,
    z: 0.26,
  }
}

export function createNeutralPose(): AvatarPose {
  return {
    head: { x: 0, y: 0, z: 0 },
    neck: { x: 0, y: 0, z: 0 },
    leftArm: { x: 1.12, y: 0.18, z: 0.24 },
    rightArm: { x: 1.12, y: -0.18, z: -0.24 },
    leftForeArm: { x: -0.38, y: 0.38, z: 0.92 },
    rightForeArm: { x: -0.38, y: -0.38, z: -0.92 },
    leftHand: { x: 0.04, y: 0.08, z: 0 },
    rightHand: { x: 0.04, y: -0.08, z: 0 },
    leftFingers: createNeutralHandFingers(),
    rightFingers: createNeutralHandFingers(),
    face: createNeutralFace(),
    eyes: createNeutralEyes(),
    leftHandIK: createDefaultSpatialTarget('left'),
    rightHandIK: createDefaultSpatialTarget('right'),
  }
}

export function createHandsInspectionPose(): AvatarPose {
  const pose = createNeutralPose()
  pose.leftArm = { x: 0.88, y: 0.35, z: 0.52 }
  pose.rightArm = { x: 0.88, y: -0.35, z: -0.52 }
  pose.leftForeArm = { x: -0.65, y: 0.95, z: 1.55 }
  pose.rightForeArm = { x: -0.65, y: -0.95, z: -1.55 }
  pose.leftHand = { x: -0.16, y: 0.08, z: 0 }
  pose.rightHand = { x: -0.16, y: -0.08, z: 0 }
  return pose
}

export function createDefaultMetadata(): LibrasAnimationMetadata {
  return {
    chemicalConcept: '',
    signDescription: '',
    movementSequence: '',
    facialExpressionsNote: '',
    handOrientation: '',
    fingerConfiguration: '',
    referenceSource: '',
    linguisticValidator: '',
    validationStatus: 'technical_draft',
  }
}

export function cloneFingers(fingers: HandFingersPose): HandFingersPose {
  return {
    thumb: { ...fingers.thumb },
    index: { ...fingers.index },
    middle: { ...fingers.middle },
    ring: { ...fingers.ring },
    pinky: { ...fingers.pinky },
  }
}

export function clonePose(pose: AvatarPose): AvatarPose {
  return {
    head: { ...pose.head },
    neck: { ...pose.neck },
    leftArm: { ...pose.leftArm },
    rightArm: { ...pose.rightArm },
    leftForeArm: { ...pose.leftForeArm },
    rightForeArm: { ...pose.rightForeArm },
    leftHand: { ...pose.leftHand },
    rightHand: { ...pose.rightHand },
    leftFingers: cloneFingers(pose.leftFingers),
    rightFingers: cloneFingers(pose.rightFingers),
    face: { ...pose.face },
    eyes: pose.eyes ? { ...pose.eyes } : createNeutralEyes(),
    leftHandIK: pose.leftHandIK
      ? { ...pose.leftHandIK }
      : createDefaultSpatialTarget('left'),
    rightHandIK: pose.rightHandIK
      ? { ...pose.rightHandIK }
      : createDefaultSpatialTarget('right'),
  }
}

/**
 * Espelha dedos e (opcionalmente) pulso/braço entre mão direita e esquerda
 * preservando a simetria anatômica nos eixos Y e Z.
 */
export function mirrorHandPose(
  pose: AvatarPose,
  fromSide: HandSide,
  includeArmAndWrist = true,
): AvatarPose {
  const next = clonePose(pose)
  const srcFingers = fromSide === 'left' ? pose.leftFingers : pose.rightFingers
  const mirroredFingers = cloneFingers(srcFingers)

  if (fromSide === 'left') {
    next.rightFingers = mirroredFingers
    if (includeArmAndWrist) {
      next.rightHand = { x: pose.leftHand.x, y: -pose.leftHand.y, z: -pose.leftHand.z }
      next.rightForeArm = {
        x: pose.leftForeArm.x,
        y: -pose.leftForeArm.y,
        z: -pose.leftForeArm.z,
      }
      next.rightArm = { x: pose.leftArm.x, y: -pose.leftArm.y, z: -pose.leftArm.z }
      if (pose.leftHandIK) {
        next.rightHandIK = {
          enabled: pose.leftHandIK.enabled,
          x: -pose.leftHandIK.x,
          y: pose.leftHandIK.y,
          z: pose.leftHandIK.z,
        }
      }
    }
  } else {
    next.leftFingers = mirroredFingers
    if (includeArmAndWrist) {
      next.leftHand = { x: pose.rightHand.x, y: -pose.rightHand.y, z: -pose.rightHand.z }
      next.leftForeArm = {
        x: pose.rightForeArm.x,
        y: -pose.rightForeArm.y,
        z: -pose.rightForeArm.z,
      }
      next.leftArm = { x: pose.rightArm.x, y: -pose.rightArm.y, z: -pose.rightArm.z }
      if (pose.rightHandIK) {
        next.leftHandIK = {
          enabled: pose.rightHandIK.enabled,
          x: -pose.rightHandIK.x,
          y: pose.rightHandIK.y,
          z: pose.rightHandIK.z,
        }
      }
    }
  }

  return next
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function smootherStep(t: number): number {
  const c = Math.max(0, Math.min(1, t))
  return c * c * c * (c * (c * 6 - 15) + 10)
}

export function applyEasing(
  rawT: number,
  easing: KeyframeEasing,
  anticipation = 0.08,
  settle = 0.08,
): number {
  const t = Math.max(0, Math.min(1, rawT))
  if (easing === 'linear') return t
  if (easing === 'easeInOut') {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
  }
  if (easing === 'smootherStep') {
    return smootherStep(t)
  }
  // 'anticipateSettle': suave antecipação no início e acomodação orgânica no final
  const base = smootherStep(t)
  const ant = Math.max(0, Math.min(0.35, anticipation))
  const set = Math.max(0, Math.min(0.35, settle))
  const earlyPull = -ant * Math.sin(Math.PI * Math.min(1, t * 2.5)) * (1 - t) * 0.45
  const lateSettle = set * Math.sin(Math.PI * Math.max(0, (t - 0.6) / 0.4)) * t * 0.35
  return Math.max(-0.08, Math.min(1.06, base + earlyPull + lateSettle))
}

/**
 * Interpolação esférica (Quaternion Slerp) para evitar saltos bruscos de rotação
 * e travamento de eixo (gimbal wobble) em ombros, braços, pulsos e cabeça.
 */
function slerpEuler(a: EulerPose, b: EulerPose, t: number): EulerPose {
  const clamped = Math.max(0, Math.min(1, t))
  _eA.set(a.x, a.y, a.z, 'XYZ')
  _eB.set(b.x, b.y, b.z, 'XYZ')
  _qA.setFromEuler(_eA)
  _qB.setFromEuler(_eB)
  _qOut.copy(_qA).slerp(_qB, clamped)
  _eOut.setFromQuaternion(_qOut, 'XYZ')
  return { x: _eOut.x, y: _eOut.y, z: _eOut.z }
}

function lerpFinger(a: FingerJointPose, b: FingerJointPose, t: number): FingerJointPose {
  const c = Math.max(0, Math.min(1, t))
  return {
    proximal: lerp(a.proximal, b.proximal, c),
    middle: lerp(a.middle, b.middle, c),
    distal: lerp(a.distal, b.distal, c),
    spread: lerp(a.spread, b.spread, c),
  }
}

function lerpHandFingers(a: HandFingersPose, b: HandFingersPose, t: number): HandFingersPose {
  return {
    thumb: lerpFinger(a.thumb, b.thumb, t),
    index: lerpFinger(a.index, b.index, t),
    middle: lerpFinger(a.middle, b.middle, t),
    ring: lerpFinger(a.ring, b.ring, t),
    pinky: lerpFinger(a.pinky, b.pinky, t),
  }
}

export function blendFace(
  base: FacialExpressionPose,
  overlay: FacialExpressionPose,
  weight: number,
): FacialExpressionPose {
  const w = Math.max(0, Math.min(1, weight))
  return {
    browsUp: lerp(base.browsUp, overlay.browsUp, w),
    browsDown: lerp(base.browsDown, overlay.browsDown, w),
    eyesClose: lerp(base.eyesClose, overlay.eyesClose, w),
    eyesWide: lerp(base.eyesWide, overlay.eyesWide, w),
    squint: lerp(base.squint, overlay.squint, w),
    smileClose: lerp(base.smileClose, overlay.smileClose, w),
    smileOpen: lerp(base.smileOpen, overlay.smileOpen, w),
    mouthOpen: lerp(base.mouthOpen, overlay.mouthOpen, w),
    cheeksPuff: lerp(base.cheeksPuff, overlay.cheeksPuff, w),
    lipsPucker: lerp(base.lipsPucker, overlay.lipsPucker, w),
    mouthSad: lerp(base.mouthSad, overlay.mouthSad, w),
  }
}

function lerpSpatialTarget(
  a: SpatialTarget | undefined,
  b: SpatialTarget | undefined,
  side: HandSide,
  t: number,
): SpatialTarget {
  const fallback = createDefaultSpatialTarget(side)
  const sa = a ?? fallback
  const sb = b ?? fallback
  const c = Math.max(0, Math.min(1, t))
  return {
    enabled: c < 0.5 ? sa.enabled : sb.enabled,
    x: lerp(sa.x, sb.x, c),
    y: lerp(sa.y, sb.y, c),
    z: lerp(sa.z, sb.z, c),
  }
}

export function interpolatePose(
  from: AvatarPose,
  to: AvatarPose,
  rawT: number,
  easing: KeyframeEasing = 'smootherStep',
  anticipation = 0.08,
  settle = 0.08,
): AvatarPose {
  const t = applyEasing(rawT, easing, anticipation, settle)
  const clamped = Math.max(0, Math.min(1, t))
  return {
    head: slerpEuler(from.head, to.head, clamped),
    neck: slerpEuler(from.neck, to.neck, clamped),
    leftArm: slerpEuler(from.leftArm, to.leftArm, clamped),
    rightArm: slerpEuler(from.rightArm, to.rightArm, clamped),
    leftForeArm: slerpEuler(from.leftForeArm, to.leftForeArm, clamped),
    rightForeArm: slerpEuler(from.rightForeArm, to.rightForeArm, clamped),
    leftHand: slerpEuler(from.leftHand, to.leftHand, clamped),
    rightHand: slerpEuler(from.rightHand, to.rightHand, clamped),
    leftFingers: lerpHandFingers(from.leftFingers, to.leftFingers, clamped),
    rightFingers: lerpHandFingers(from.rightFingers, to.rightFingers, clamped),
    face: blendFace(from.face, to.face, clamped),
    eyes: {
      x: lerp(from.eyes?.x ?? 0, to.eyes?.x ?? 0, clamped),
      y: lerp(from.eyes?.y ?? 0, to.eyes?.y ?? 0, clamped),
    },
    leftHandIK: lerpSpatialTarget(from.leftHandIK, to.leftHandIK, 'left', clamped),
    rightHandIK: lerpSpatialTarget(from.rightHandIK, to.rightHandIK, 'right', clamped),
  }
}
