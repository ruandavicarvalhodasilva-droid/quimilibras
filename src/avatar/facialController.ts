import * as THREE from 'three'
import type { FacialExpressionPose } from './types'

export interface FacialControlSpec {
  key: keyof FacialExpressionPose
  label: string
  category: 'sobrancelhas' | 'olhos' | 'boca'
  morphTargets: readonly string[]
}

/**
 * Mapeamento verificado para os 65 morph targets reais presentes em
 * public/models/quimilibras-avatar.glb (malha H_DDS_HighRes).
 */
export const FACIAL_CONTROLS: readonly FacialControlSpec[] = [
  {
    key: 'browsUp',
    label: 'Sobrancelhas erguidas',
    category: 'sobrancelhas',
    morphTargets: [
      'h_expressions.RRbrowUp_h',
      'h_expressions.RbrowUp_h',
      'h_expressions.LbrowUp_h',
      'h_expressions.LLbrowUp_h',
    ],
  },
  {
    key: 'browsDown',
    label: 'Sobrancelhas franzidas',
    category: 'sobrancelhas',
    morphTargets: [
      'h_expressions.RRbrowDown_h',
      'h_expressions.RbrowDown_h',
      'h_expressions.LbrowDown_h',
      'h_expressions.LLbrowDown_h',
    ],
  },
  {
    key: 'eyesClose',
    label: 'Fechar olhos',
    category: 'olhos',
    morphTargets: ['h_expressions.ReyeClose_h', 'h_expressions.LeyeClose_h'],
  },
  {
    key: 'eyesWide',
    label: 'Olhos atentos / abertos',
    category: 'olhos',
    morphTargets: ['h_expressions.ReyeOpen_h', 'h_expressions.LeyeOpen_h'],
  },
  {
    key: 'squint',
    label: 'Olhos semicerrados',
    category: 'olhos',
    morphTargets: ['h_expressions.Rsquint_h', 'h_expressions.Lsquint_h'],
  },
  {
    key: 'smileClose',
    label: 'Sorriso fechado',
    category: 'boca',
    morphTargets: ['h_expressions.RsmileClose_h', 'h_expressions.LsmileClose_h'],
  },
  {
    key: 'smileOpen',
    label: 'Sorriso aberto',
    category: 'boca',
    morphTargets: ['h_expressions.RsmileOpen_h', 'h_expressions.LsmileOpen_h'],
  },
  {
    key: 'mouthOpen',
    label: 'Boca aberta',
    category: 'boca',
    morphTargets: ['h_expressions.MouthOpen_h'],
  },
  {
    key: 'cheeksPuff',
    label: 'Bochechas infladas',
    category: 'boca',
    morphTargets: ['h_expressions.Rblow_h', 'h_expressions.Lblow_h'],
  },
  {
    key: 'lipsPucker',
    label: 'Lábios projetados',
    category: 'boca',
    morphTargets: ['h_expressions.Kiss_h'],
  },
  {
    key: 'mouthSad',
    label: 'Cantos da boca para baixo',
    category: 'boca',
    morphTargets: ['h_expressions.RmouthSad_h', 'h_expressions.LmouthSad_h'],
  },
] as const

export function applyFacialExpressionToMeshes(
  morphMeshes: readonly THREE.SkinnedMesh[],
  face: FacialExpressionPose,
  autoBlinkAmount = 0,
): void {
  for (const mesh of morphMeshes) {
    const dict = mesh.morphTargetDictionary
    const influences = mesh.morphTargetInfluences
    if (!dict || !influences) continue

    for (const spec of FACIAL_CONTROLS) {
      let value = Math.max(0, Math.min(1, face[spec.key] ?? 0))
      if (spec.key === 'eyesClose' && value < autoBlinkAmount) {
        value = autoBlinkAmount
      }
      for (const targetName of spec.morphTargets) {
        const idx = dict[targetName]
        if (idx !== undefined && idx < influences.length) {
          influences[idx] = value
        }
      }
    }
  }
}
