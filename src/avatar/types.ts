export type FingerName = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky'
export type HandSide = 'left' | 'right'
export type KeyframeEasing = 'linear' | 'easeInOut' | 'smootherStep' | 'anticipateSettle'
export type HandPresetId = 'open' | 'closed' | 'relaxed'
export type GizmoMode = 'off' | 'translate' | 'rotate'

export type TimelineTrackId = 'arms' | 'fingers' | 'face' | 'head'

export type SelectablePartId =
  | 'head'
  | 'leftArm'
  | 'rightArm'
  | 'leftForeArm'
  | 'rightForeArm'
  | 'leftHand'
  | 'rightHand'
  | 'leftFingers'
  | 'rightFingers'

export type LibrasValidationStatus =
  | 'technical_draft'
  | 'pending_linguistic_validation'
  | 'validated'
  | 'rejected'

export interface EulerPose {
  x: number
  y: number
  z: number
}

export interface SpatialTarget {
  enabled: boolean
  x: number
  y: number
  z: number
}

export interface FingerJointPose {
  proximal: number
  middle: number
  distal: number
  spread: number
}

export type HandFingersPose = Record<FingerName, FingerJointPose>

export interface FacialExpressionPose {
  browsUp: number
  browsDown: number
  eyesClose: number
  eyesWide: number
  squint: number
  smileClose: number
  smileOpen: number
  mouthOpen: number
  cheeksPuff: number
  lipsPucker: number
  mouthSad: number
}

export interface EyeGazePose {
  /** Inclinação vertical do olhar (negativo = cima, positivo = baixo) */
  x: number
  /** Direção horizontal do olhar (negativo = direita do avatar, positivo = esquerda do avatar) */
  y: number
}

export interface AvatarPose {
  head: EulerPose
  neck: EulerPose
  leftArm: EulerPose
  rightArm: EulerPose
  leftForeArm: EulerPose
  rightForeArm: EulerPose
  leftHand: EulerPose
  rightHand: EulerPose
  leftFingers: HandFingersPose
  rightFingers: HandFingersPose
  face: FacialExpressionPose
  /** Controle independente dos olhos (opcional para compatibilidade com schemas 1.0–1.2) */
  eyes?: EyeGazePose
  leftHandIK?: SpatialTarget
  rightHandIK?: SpatialTarget
}

export interface AnimationKeyframe {
  id: string
  label: string
  timeSeconds: number
  easing: KeyframeEasing
  anticipation?: number
  settle?: number
  pose: AvatarPose
}

export interface FacialTrackSegment {
  id: string
  label: string
  startTime: number
  endTime: number
  blendSeconds: number
  expression: FacialExpressionPose
  linguisticRoleNote: string
}

export interface LibrasAnimationMetadata {
  chemicalConcept: string
  signDescription: string
  movementSequence: string
  facialExpressionsNote: string
  handOrientation: string
  fingerConfiguration: string
  referenceSource: string
  linguisticValidator: string
  validationStatus: LibrasValidationStatus
}

export interface AvatarAnimationClip {
  schemaVersion: '1.0' | '1.1' | '1.2'
  id: string
  name: string
  description: string
  category?: string
  collection?: string
  isTechnicalDraft: boolean
  durationSeconds: number
  loop: boolean
  keyframes: AnimationKeyframe[]
  facialTracks: FacialTrackSegment[]
  metadata: LibrasAnimationMetadata
  thumbnailDataUrl?: string | null
  createdAt: string
  updatedAt: string
}

export interface AvatarRigSummary {
  totalBones: number
  fingerBones: number
  morphTargetCount: number
  modelUrl: string
}
