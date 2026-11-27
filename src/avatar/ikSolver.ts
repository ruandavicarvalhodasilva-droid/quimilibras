import * as THREE from 'three'
import type { HandSide, SpatialTarget } from './types'

const _pArm = new THREE.Vector3()
const _pFore = new THREE.Vector3()
const _pHand = new THREE.Vector3()
const _target = new THREE.Vector3()
const _dir = new THREE.Vector3()
const _pole = new THREE.Vector3()
const _bendAxis = new THREE.Vector3()
const _elbowDir = new THREE.Vector3()
const _elbowWorld = new THREE.Vector3()
const _curUpper = new THREE.Vector3()
const _desUpper = new THREE.Vector3()
const _curLower = new THREE.Vector3()
const _desLower = new THREE.Vector3()
const _parentWorldQ = new THREE.Quaternion()
const _worldQ = new THREE.Quaternion()
const _deltaWorldQ = new THREE.Quaternion()
const _newWorldQ = new THREE.Quaternion()
const _lFore = new THREE.Vector3()
const _lHand = new THREE.Vector3()
const _rArm = new THREE.Vector3()

/**
 * Volume elíptico simplificado do tronco do avatar VALID (y em [1.02, 1.50])
 * usado na prevenção leve O(1) de penetração do bíceps/cotovelo no tórax,
 * ajustado ao contorno real sem deslocar excessivamente os braços.
 */
const TORSO_MIN_Y = 1.02
const TORSO_MAX_Y = 1.5
const TORSO_CENTER_Z = 0.01
const TORSO_RX = 0.155
const TORSO_RZ = 0.125

/**
 * Empurra continuamente um ponto 3D para a superfície do elipsoide do tronco
 * apenas quando há penetração real, sem degraus ou saltos descontínuos entre frames.
 */
function pushOutsideTorso(point: THREE.Vector3, side: HandSide, margin = 0.015): boolean {
  if (point.y < TORSO_MIN_Y || point.y > TORSO_MAX_Y) return false
  const rx = TORSO_RX + margin
  const rz = TORSO_RZ + margin
  const sideSign = side === 'left' ? 1 : -1
  const dx = Math.abs(point.x) < 1e-4 ? sideSign * 1e-4 : point.x
  const dz = point.z - TORSO_CENTER_Z
  const normSq = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz)
  if (normSq >= 1) return false

  const scale = 1 / Math.sqrt(Math.max(1e-6, normSq))
  point.x = dx * scale
  point.z = TORSO_CENTER_Z + dz * scale
  return true
}

/**
 * Distância mínima entre dois segmentos 3D (A0-A1 e B0-B1) — usada para evitar
 * que o antebraço direito atravesse o antebraço esquerdo em movimentos bimanuais.
 */
function segmentToSegmentDist(
  a0: THREE.Vector3,
  a1: THREE.Vector3,
  b0: THREE.Vector3,
  b1: THREE.Vector3,
): number {
  let minD = Infinity
  // Amostragem determinística leve (5 pontos por segmento = 25 comparações, < 0.005 ms)
  const pA = new THREE.Vector3()
  const pB = new THREE.Vector3()
  for (let i = 0; i <= 4; i++) {
    pA.lerpVectors(a0, a1, i / 4)
    for (let j = 0; j <= 4; j++) {
      pB.lerpVectors(b0, b1, j / 4)
      const d = pA.distanceTo(pB)
      if (d < minD) minD = d
    }
  }
  return minD
}

/**
 * Ajusta suavemente a profundidade frontal (+Z) do alvo IK da mão direita
 * caso o segmento previsto do braço direito se aproxime demais do antebraço esquerdo.
 */
export function enforceRightHandClearance(
  leftForeArmBone: THREE.Bone | undefined,
  leftHandBone: THREE.Bone | undefined,
  rightArmBone: THREE.Bone | undefined,
  rightTarget: SpatialTarget | undefined,
  minClearanceMeters = 0.095,
): SpatialTarget | undefined {
  if (!rightTarget?.enabled || !leftForeArmBone || !leftHandBone || !rightArmBone) {
    return rightTarget
  }

  leftForeArmBone.updateWorldMatrix(true, false)
  leftHandBone.updateWorldMatrix(true, false)
  rightArmBone.updateWorldMatrix(true, false)
  leftForeArmBone.getWorldPosition(_lFore)
  leftHandBone.getWorldPosition(_lHand)
  rightArmBone.getWorldPosition(_rArm)

  // Estende suavemente o segmento da mão esquerda até os dedos (+4.5 cm)
  const leftTip = _lHand
    .clone()
    .add(_lHand.clone().sub(_lFore).normalize().multiplyScalar(0.045))

  const candidate = new THREE.Vector3(rightTarget.x, rightTarget.y, rightTarget.z)
  const estElbow = new THREE.Vector3().lerpVectors(_rArm, candidate, 0.5)
  estElbow.x -= 0.08
  estElbow.y -= 0.08

  const dist = segmentToSegmentDist(_lFore, leftTip, estElbow, candidate)
  if (dist >= minClearanceMeters) return rightTarget

  const pushZ = Math.min(0.06, (minClearanceMeters - dist) * 0.9)
  return {
    ...rightTarget,
    z: THREE.MathUtils.clamp(rightTarget.z + pushZ, 0.08, 0.48),
  }
}

/**
 * Solucionador analítico leve de Cinemática Inversa (IK de 2 ossos) com
 * prevenção leve de interseção braço-tronco (elipsoide do tórax).
 */
export function solveArmTwoBoneIK(
  armBone: THREE.Bone | undefined,
  foreArmBone: THREE.Bone | undefined,
  handBone: THREE.Bone | undefined,
  target: SpatialTarget | undefined,
  side: HandSide,
): void {
  if (!target?.enabled || !armBone || !foreArmBone || !handBone) return
  if (!armBone.parent || !foreArmBone.parent) return

  armBone.updateWorldMatrix(true, true)
  armBone.getWorldPosition(_pArm)
  foreArmBone.getWorldPosition(_pFore)
  handBone.getWorldPosition(_pHand)

  const upperLen = _pArm.distanceTo(_pFore)
  const lowerLen = _pFore.distanceTo(_pHand)
  if (upperLen < 0.01 || lowerLen < 0.01) return

  _target.set(target.x, target.y, target.z)
  // Garante que a própria mão não entre no tronco
  pushOutsideTorso(_target, side, 0.045)

  _dir.subVectors(_target, _pArm)
  const rawDist = _dir.length()
  if (rawDist < 0.001) return

  const minDist = Math.abs(upperLen - lowerLen) + 0.045
  const maxDist = (upperLen + lowerLen) * 0.97
  const dist = Math.max(minDist, Math.min(maxDist, rawDist))
  _dir.normalize()

  const cosShoulder = THREE.MathUtils.clamp(
    (upperLen * upperLen + dist * dist - lowerLen * lowerLen) / (2 * upperLen * dist),
    -1,
    1,
  )
  const shoulderAngle = Math.acos(cosShoulder)

  // Vetor de polo anatômico estável: mantém o cotovelo sempre em plano lateral-frontal
  // confortável (nunca puxando o braço para trás do tronco nem invertendo bruscamente).
  const sideSign = side === 'left' ? 1 : -1
  const crossBody = Math.max(0, side === 'left' ? -_target.x + 0.06 : _target.x + 0.06)
  const poleX = sideSign * (0.72 + crossBody * 0.35)
  const poleY = -0.72
  const poleZ = 0.04 + Math.min(0.24, crossBody * 0.85)

  _pole.set(poleX, poleY, poleZ).normalize()
  _bendAxis.crossVectors(_dir, _pole)
  if (_bendAxis.lengthSq() < 1e-5) {
    _bendAxis.set(0, 0, -sideSign)
  } else {
    _bendAxis.normalize()
  }

  _desUpper.copy(_dir).applyAxisAngle(_bendAxis, shoulderAngle).normalize()

  // Prevenção contínua e sem salto de penetração do cotovelo no tronco
  _elbowWorld.copy(_pArm).addScaledVector(_desUpper, upperLen)
  let elbowAdjusted = false
  if (_elbowWorld.z < -0.02) {
    _elbowWorld.z = -0.02
    elbowAdjusted = true
  }
  if (pushOutsideTorso(_elbowWorld, side, 0.016) || elbowAdjusted) {
    _desUpper.subVectors(_elbowWorld, _pArm).normalize()
  }

  _curUpper.subVectors(_pFore, _pArm).normalize()
  _deltaWorldQ.setFromUnitVectors(_curUpper, _desUpper)
  armBone.getWorldQuaternion(_worldQ)
  armBone.parent.getWorldQuaternion(_parentWorldQ)
  _newWorldQ.copy(_deltaWorldQ).multiply(_worldQ)
  armBone.quaternion.copy(_parentWorldQ).invert().multiply(_newWorldQ)
  armBone.updateWorldMatrix(true, true)

  foreArmBone.getWorldPosition(_elbowWorld)
  handBone.getWorldPosition(_pHand)

  _curLower.subVectors(_pHand, _elbowWorld).normalize()
  _elbowDir.subVectors(_target, _elbowWorld)
  if (_elbowDir.lengthSq() < 1e-6) return
  _desLower.copy(_elbowDir).normalize()

  _deltaWorldQ.setFromUnitVectors(_curLower, _desLower)
  foreArmBone.getWorldQuaternion(_worldQ)
  foreArmBone.parent.getWorldQuaternion(_parentWorldQ)
  _newWorldQ.copy(_deltaWorldQ).multiply(_worldQ)
  foreArmBone.quaternion.copy(_parentWorldQ).invert().multiply(_newWorldQ)
  foreArmBone.updateWorldMatrix(true, true)
}
