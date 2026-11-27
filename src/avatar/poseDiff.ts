import type { AvatarPose, EulerPose, FingerName, TimelineTrackId } from './types'
import { cloneFingers, clonePose, FINGER_LABELS_PT, FINGER_NAMES } from './poses'
import { FACIAL_CONTROLS } from './facialController'

export interface PoseDiffEntry {
  category: TimelineTrackId
  label: string
  summaryA: string
  summaryB: string
  magnitude: number
}

function eulerDelta(a: EulerPose, b: EulerPose): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.z - b.z))
}

function fmtEuler(e: EulerPose): string {
  return `(${e.x.toFixed(2)}, ${e.y.toFixed(2)}, ${e.z.toFixed(2)})`
}

/**
 * Calcula diferenças relevantes entre duas poses (A e B) separadas por domínio
 * (braços/mãos, dedos, cabeça e expressões faciais).
 */
export function computePoseDiff(
  poseA: AvatarPose,
  poseB: AvatarPose,
  threshold = 0.03,
): PoseDiffEntry[] {
  const diffs: PoseDiffEntry[] = []

  const limbPairs: {
    key: 'leftArm' | 'rightArm' | 'leftForeArm' | 'rightForeArm' | 'leftHand' | 'rightHand'
    label: string
  }[] = [
    { key: 'leftArm', label: 'Braço Esquerdo' },
    { key: 'rightArm', label: 'Braço Direito' },
    { key: 'leftForeArm', label: 'Antebraço Esquerdo' },
    { key: 'rightForeArm', label: 'Antebraço Direito' },
    { key: 'leftHand', label: 'Pulso Esquerdo' },
    { key: 'rightHand', label: 'Pulso Direito' },
  ]

  for (const item of limbPairs) {
    const d = eulerDelta(poseA[item.key], poseB[item.key])
    if (d >= threshold) {
      diffs.push({
        category: 'arms',
        label: item.label,
        summaryA: fmtEuler(poseA[item.key]),
        summaryB: fmtEuler(poseB[item.key]),
        magnitude: d,
      })
    }
  }

  // Cabeça
  const headD = eulerDelta(poseA.head, poseB.head)
  if (headD >= threshold) {
    diffs.push({
      category: 'head',
      label: 'Cabeça',
      summaryA: fmtEuler(poseA.head),
      summaryB: fmtEuler(poseB.head),
      magnitude: headD,
    })
  }

  // Dedos (ambas as mãos)
  for (const side of [
    { key: 'leftFingers' as const, label: 'Esq.' },
    { key: 'rightFingers' as const, label: 'Dir.' },
  ]) {
    for (const f of FINGER_NAMES as readonly FingerName[]) {
      const a = poseA[side.key][f]
      const b = poseB[side.key][f]
      const d = Math.max(
        Math.abs(a.proximal - b.proximal),
        Math.abs(a.middle - b.middle),
        Math.abs(a.distal - b.distal),
        Math.abs(a.spread - b.spread),
      )
      if (d >= threshold) {
        diffs.push({
          category: 'fingers',
          label: `${FINGER_LABELS_PT[f]} (${side.label})`,
          summaryA: `P:${a.proximal.toFixed(2)} M:${a.middle.toFixed(2)}`,
          summaryB: `P:${b.proximal.toFixed(2)} M:${b.middle.toFixed(2)}`,
          magnitude: d,
        })
      }
    }
  }

  // Expressões faciais
  for (const ctrl of FACIAL_CONTROLS) {
    const va = poseA.face[ctrl.key]
    const vb = poseB.face[ctrl.key]
    const d = Math.abs(va - vb)
    if (d >= threshold) {
      diffs.push({
        category: 'face',
        label: ctrl.label,
        summaryA: va.toFixed(2),
        summaryB: vb.toFixed(2),
        magnitude: d,
      })
    }
  }

  return diffs.sort((x, y) => y.magnitude - x.magnitude)
}

export type CopySection = 'all' | 'arms' | 'fingers' | 'face' | 'head'

export function copyPoseSection(
  source: AvatarPose,
  target: AvatarPose,
  section: CopySection,
): AvatarPose {
  if (section === 'all') return clonePose(source)
  const next = clonePose(target)

  if (section === 'arms') {
    next.leftArm = { ...source.leftArm }
    next.rightArm = { ...source.rightArm }
    next.leftForeArm = { ...source.leftForeArm }
    next.rightForeArm = { ...source.rightForeArm }
    next.leftHand = { ...source.leftHand }
    next.rightHand = { ...source.rightHand }
    if (source.leftHandIK) next.leftHandIK = { ...source.leftHandIK }
    if (source.rightHandIK) next.rightHandIK = { ...source.rightHandIK }
  } else if (section === 'fingers') {
    next.leftFingers = cloneFingers(source.leftFingers)
    next.rightFingers = cloneFingers(source.rightFingers)
  } else if (section === 'face') {
    next.face = { ...source.face }
  } else if (section === 'head') {
    next.head = { ...source.head }
    next.neck = { ...source.neck }
  }

  return next
}
