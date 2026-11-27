import type { AvatarAnimationClip, AvatarPose, HandFingersPose } from './types'
import { createNeutralFace, createNeutralPose } from './poses'

export const ATOMO_EXPERIMENTAL_ID = 'quimilibras-experimental-atomo-01'
export const ATOMO_EXPERIMENTAL_NAME = 'ÁTOMO — ESTUDO EXPERIMENTAL 01'
export const ATOMO_EXPERIMENTAL_STATUS_LABEL =
  'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE.'
export const ATOMO_EXPERIMENTAL_REVISION = 'rev7-smooth'

/**
 * Configuração arredondada/esférica anatômica para a mão esquerda (núcleo),
 * baseada em Sousa e Silveira (2011, QNEsc p. 44).
 * Cada dedo respeita limites articulares individuais (MCP/PIP/DIP) e cascata natural.
 */
function createLeftSphereFingers(): HandFingersPose {
  return {
    thumb: { proximal: 0.42, middle: 0.36, distal: 0.28, spread: 0.12 },
    index: { proximal: 0.56, middle: 0.64, distal: 0.46, spread: 0.05 },
    middle: { proximal: 0.6, middle: 0.68, distal: 0.5, spread: 0.01 },
    ring: { proximal: 0.64, middle: 0.7, distal: 0.52, spread: -0.02 },
    pinky: { proximal: 0.66, middle: 0.72, distal: 0.54, spread: -0.05 },
  }
}

/**
 * Aproximação anatômica da configuração "Y" horizontal para a mão direita (elétron):
 * polegar levemente mais aberto e mínimo estendido para leitura clara do Y;
 * indicador, médio e anelar flexionados respeitando limites articulares individuais.
 */
function createRightYHorizontalFingers(): HandFingersPose {
  return {
    thumb: { proximal: 0.03, middle: 0.02, distal: 0.02, spread: 0.28 },
    index: { proximal: 1.06, middle: 1.14, distal: 0.68, spread: 0.02 },
    middle: { proximal: 1.12, middle: 1.2, distal: 0.74, spread: 0 },
    ring: { proximal: 1.1, middle: 1.16, distal: 0.72, spread: -0.02 },
    pinky: { proximal: 0.04, middle: 0.05, distal: 0.04, spread: -0.1 },
  }
}

/**
 * Pose base bimanual diante do peito (y >= 1.20 m) para início (0.0s) e fechamento (4.3s),
 * evitando mergulho brusco até o quadril e mantendo cabeça/pescoço totalmente estáveis.
 */
function createAtomoChestReadyPose(): AvatarPose {
  return makeOrbitPose(-0.16, 1.22, 0.36, { x: 0.08, y: -0.2, z: 0.1 })
}

function makeOrbitPose(
  rx: number,
  ry: number,
  rz: number,
  rightWrist: { x: number; y: number; z: number },
): AvatarPose {
  const base = createNeutralPose()
  return {
    ...base,
    // Expressão facial estritamente neutra (decisão técnica provisória — não linguística)
    face: createNeutralFace(),
    // Cabeça e pescoço constantes durante todo o ciclo para eliminar saltos bruscos
    head: { x: 0.01, y: 0, z: 0 },
    neck: { x: 0.005, y: 0, z: 0 },
    // Mão esquerda esférica estável diante do peito (x = 0.08m para +4.5 cm de folga radial)
    leftHandIK: { enabled: true, x: 0.08, y: 1.23, z: 0.24 },
    leftHand: { x: -0.06, y: 0.18, z: -0.05 },
    leftFingers: createLeftSphereFingers(),
    // Mão direita em configuração Y horizontal com folga radial ampliada (y >= 1.18m)
    rightHandIK: { enabled: true, x: rx, y: ry, z: rz },
    rightHand: rightWrist,
    rightFingers: createRightYHorizontalFingers(),
  }
}

/**
 * Constrói a animação experimental editável "ÁTOMO — ESTUDO EXPERIMENTAL 01" (rev7-smooth).
 * Ciclo inteiro diante do peito (y >= 1.18m), sem queda ao quadril, sem salto de cabeça
 * e com folga radial ampliada (+4–5 cm) entre mão direita (Y) e mão esquerda (esfera).
 */
export function createAtomoExperimentalStudy01(): AvatarAnimationClip {
  const now = new Date().toISOString()
  const chestReady = createAtomoChestReadyPose()

  return {
    schemaVersion: '1.2',
    id: ATOMO_EXPERIMENTAL_ID,
    name: ATOMO_EXPERIMENTAL_NAME,
    description: `REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada em Sousa e Silveira (2011, p. 44) [${ATOMO_EXPERIMENTAL_REVISION}].`,
    category: 'Estudos Experimentais',
    collection: 'Química — Pré-Validação',
    isTechnicalDraft: true,
    durationSeconds: 4.3,
    loop: true,
    keyframes: [
      {
        id: 'atomo-exp-kf-0',
        label: 'Pose inicial (diante do peito)',
        timeSeconds: 0,
        easing: 'smootherStep',
        pose: chestReady,
      },
      {
        id: 'atomo-exp-kf-1',
        label: 'Início da órbita — Lado direito',
        timeSeconds: 0.55,
        easing: 'smootherStep',
        pose: makeOrbitPose(-0.17, 1.28, 0.38, { x: 0.08, y: -0.2, z: 0.1 }),
      },
      {
        id: 'atomo-exp-kf-2',
        label: 'Órbita — Quadrante superior',
        timeSeconds: 1.05,
        easing: 'smootherStep',
        pose: makeOrbitPose(-0.01, 1.39, 0.43, { x: 0.1, y: -0.16, z: 0.08 }),
      },
      {
        id: 'atomo-exp-kf-3',
        label: 'Órbita — Quadrante frontal/esq.',
        timeSeconds: 1.55,
        easing: 'smootherStep',
        pose: makeOrbitPose(0.11, 1.33, 0.46, { x: 0.1, y: -0.12, z: 0.05 }),
      },
      {
        id: 'atomo-exp-kf-4',
        label: 'Órbita — Quadrante inferior (peito)',
        timeSeconds: 2.05,
        easing: 'smootherStep',
        pose: makeOrbitPose(-0.02, 1.18, 0.44, { x: 0.06, y: -0.18, z: 0.08 }),
      },
      {
        id: 'atomo-exp-kf-5',
        label: 'Órbita — Quadrante direito',
        timeSeconds: 2.55,
        easing: 'smootherStep',
        pose: makeOrbitPose(-0.18, 1.26, 0.39, { x: 0.08, y: -0.2, z: 0.1 }),
      },
      {
        id: 'atomo-exp-kf-6',
        label: 'Órbita — Fechamento superior',
        timeSeconds: 3.05,
        easing: 'smootherStep',
        pose: makeOrbitPose(-0.01, 1.38, 0.43, { x: 0.1, y: -0.16, z: 0.08 }),
      },
      {
        id: 'atomo-exp-kf-7',
        label: 'Desaceleração orbital lateral',
        timeSeconds: 3.6,
        easing: 'smootherStep',
        pose: makeOrbitPose(-0.17, 1.26, 0.38, { x: 0.08, y: -0.18, z: 0.09 }),
      },
      {
        id: 'atomo-exp-kf-8',
        label: 'Fechamento contínuo diante do peito',
        timeSeconds: 4.3,
        easing: 'smootherStep',
        pose: createAtomoChestReadyPose(),
      },
    ],
    facialTracks: [],
    metadata: {
      chemicalConcept: 'Átomo',
      signDescription:
        'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada na descrição publicada em Sousa e Silveira (2011, p. 44).',
      movementSequence:
        'Preparação bimanual → trajetória circular frontal da mão direita em Y horizontal ao redor da mão esquerda esférica (sem interseção) → finalização → retorno neutro.',
      facialExpressionsNote:
        'Expressão neutra mantida provisoriamente por decisão técnica (não linguística); aguarda validação humana.',
      handOrientation:
        'Mão esquerda com palma voltada para dentro/cima (esfera); mão direita horizontal com palma para baixo/dentro.',
      fingerConfiguration:
        'Mão esquerda: 5 dedos curvados em esfera; Mão direita: aproximação de Y horizontal (polegar e mínimo estendidos; indicador, médio e anelar flexionados).',
      referenceSource:
        'Sousa e Silveira (2011), Química Nova na Escola, v. 33, n. 1, p. 44 (https://qnesc.sbq.org.br/online/qnesc33_1/06-PE6709.pdf).',
      linguisticValidator: '',
      validationStatus: 'pending_linguistic_validation',
    },
    thumbnailDataUrl: null,
    createdAt: now,
    updatedAt: now,
  }
}
