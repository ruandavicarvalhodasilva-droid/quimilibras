import * as THREE from 'three'
import type { AvatarPose, AvatarRigSummary, FingerName } from './types'
import { applyFacialExpressionToMeshes } from './facialController'
import { enforceRightHandClearance, solveArmTwoBoneIK } from './ikSolver'

export interface IndexedAvatarRig {
  boneMap: Map<string, THREE.Bone>
  restQuats: Map<string, THREE.Quaternion>
  morphMeshes: THREE.SkinnedMesh[]
  summary: AvatarRigSummary
}

const BONE_FINGER_PREFIX: Record<FingerName, string> = {
  thumb: 'Thumb',
  index: 'Index',
  middle: 'Middle',
  ring: 'Ring',
  pinky: 'Pinky',
}

export function indexAvatarRig(
  scene: THREE.Object3D,
  modelUrl: string,
): IndexedAvatarRig {
  const boneMap = new Map<string, THREE.Bone>()
  const restQuats = new Map<string, THREE.Quaternion>()
  const morphMeshes: THREE.SkinnedMesh[] = []
  let fingerBones = 0
  let maxMorphs = 0

  scene.traverse((obj) => {
    if ((obj as THREE.Bone).isBone) {
      const bone = obj as THREE.Bone
      boneMap.set(bone.name, bone)
      restQuats.set(bone.name, bone.quaternion.clone())
      if (/Hand(Thumb|Index|Middle|Ring|Pinky)[1-3]$/.test(bone.name)) {
        fingerBones += 1
      }
    }

    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      const mesh = obj as THREE.SkinnedMesh
      mesh.frustumCulled = false
      mesh.castShadow = true
      mesh.receiveShadow = true
      if (mesh.morphTargetInfluences && mesh.morphTargetInfluences.length > 0) {
        morphMeshes.push(mesh)
        maxMorphs = Math.max(maxMorphs, mesh.morphTargetInfluences.length)
      }
    }
  })

  return {
    boneMap,
    restQuats,
    morphMeshes,
    summary: {
      totalBones: boneMap.size,
      fingerBones,
      morphTargetCount: maxMorphs,
      modelUrl,
    },
  }
}

function setBoneOffset(
  rig: IndexedAvatarRig,
  boneName: string,
  x: number,
  y: number,
  z: number,
  tmpEuler: THREE.Euler,
  tmpQuat: THREE.Quaternion,
  dampingAlpha: number,
): void {
  const bone = rig.boneMap.get(boneName)
  const rest = rig.restQuats.get(boneName)
  if (!bone || !rest) return
  tmpEuler.set(x, y, z, 'XYZ')
  tmpQuat.setFromEuler(tmpEuler)
  const targetQuat = rest.clone().multiply(tmpQuat)
  if (dampingAlpha >= 0.999) {
    bone.quaternion.copy(targetQuat)
  } else {
    bone.quaternion.slerp(targetQuat, dampingAlpha)
  }
}

const _headPos = new THREE.Vector3()
const _leftHandPos = new THREE.Vector3()
const _rightHandPos = new THREE.Vector3()
const _gazeTarget = new THREE.Vector3()

export function applyAvatarPoseToRig(
  rig: IndexedAvatarRig,
  pose: AvatarPose,
  elapsedSeconds: number,
  tmpEuler: THREE.Euler,
  tmpQuat: THREE.Quaternion,
  dampingAlpha = 1,
  eyeTrackingEnabled = true,
): void {
  // Respiração mínima contínua no tronco (sem inclinações excessivas)
  const breath = Math.sin(elapsedSeconds * 1.15) * 0.006
  setBoneOffset(rig, 'Spine1', breath, 0, 0, tmpEuler, tmpQuat, dampingAlpha)
  setBoneOffset(rig, 'Spine2', breath * 0.4, 0, 0, tmpEuler, tmpQuat, dampingAlpha)

  // Coordenação automática suave dos ombros (clavícula acompanha elevação, avanço FK e alcance IK)
  const leftIkActive = pose.leftHandIK?.enabled === true
  const rightIkActive = pose.rightHandIK?.enabled === true
  const leftElevation = leftIkActive
    ? THREE.MathUtils.clamp(((pose.leftHandIK?.y ?? 1.2) - 1.15) * 0.45, 0, 0.22)
    : Math.max(0, 1.12 - pose.leftArm.x)
  const rightElevation = rightIkActive
    ? THREE.MathUtils.clamp(((pose.rightHandIK?.y ?? 1.2) - 1.15) * 0.45, 0, 0.22)
    : Math.max(0, 1.12 - pose.rightArm.x)
  const leftProtraction = leftIkActive
    ? THREE.MathUtils.clamp(((pose.leftHandIK?.z ?? 0.2) - 0.15) * 0.35, 0, 0.14)
    : THREE.MathUtils.clamp(pose.leftArm.z * 0.14, -0.15, 0.18)
  const rightProtraction = rightIkActive
    ? -THREE.MathUtils.clamp(((pose.rightHandIK?.z ?? 0.2) - 0.15) * 0.35, 0, 0.14)
    : THREE.MathUtils.clamp(pose.rightArm.z * 0.14, -0.18, 0.15)

  setBoneOffset(
    rig,
    'LeftShoulder',
    0.06 - leftElevation * 0.18,
    0,
    leftProtraction,
    tmpEuler,
    tmpQuat,
    dampingAlpha,
  )
  setBoneOffset(
    rig,
    'RightShoulder',
    0.06 - rightElevation * 0.18,
    0,
    rightProtraction,
    tmpEuler,
    tmpQuat,
    dampingAlpha,
  )

  // Pescoço e cabeça
  setBoneOffset(rig, 'Neck', pose.neck.x, pose.neck.y, pose.neck.z, tmpEuler, tmpQuat, dampingAlpha)
  setBoneOffset(rig, 'Head', pose.head.x, pose.head.y, pose.head.z, tmpEuler, tmpQuat, dampingAlpha)

  // Braços e antebraços (base FK)
  setBoneOffset(
    rig,
    'LeftArm',
    pose.leftArm.x,
    pose.leftArm.y,
    pose.leftArm.z,
    tmpEuler,
    tmpQuat,
    pose.leftHandIK?.enabled ? 1 : dampingAlpha,
  )
  setBoneOffset(
    rig,
    'RightArm',
    pose.rightArm.x,
    pose.rightArm.y,
    pose.rightArm.z,
    tmpEuler,
    tmpQuat,
    pose.rightHandIK?.enabled ? 1 : dampingAlpha,
  )
  setBoneOffset(
    rig,
    'LeftForeArm',
    pose.leftForeArm.x,
    pose.leftForeArm.y,
    pose.leftForeArm.z,
    tmpEuler,
    tmpQuat,
    pose.leftHandIK?.enabled ? 1 : dampingAlpha,
  )
  setBoneOffset(
    rig,
    'RightForeArm',
    pose.rightForeArm.x,
    pose.rightForeArm.y,
    pose.rightForeArm.z,
    tmpEuler,
    tmpQuat,
    pose.rightHandIK?.enabled ? 1 : dampingAlpha,
  )

  // Cinemática Inversa leve de 2 ossos com prevenção de interseção entre antebraços
  if (pose.leftHandIK?.enabled) {
    solveArmTwoBoneIK(
      rig.boneMap.get('LeftArm'),
      rig.boneMap.get('LeftForeArm'),
      rig.boneMap.get('LeftHand'),
      pose.leftHandIK,
      'left',
    )
  }
  if (pose.rightHandIK?.enabled) {
    const safeRightTarget = pose.leftHandIK?.enabled
      ? enforceRightHandClearance(
          rig.boneMap.get('LeftForeArm'),
          rig.boneMap.get('LeftHand'),
          rig.boneMap.get('RightArm'),
          pose.rightHandIK,
          0.095,
        )
      : pose.rightHandIK

    solveArmTwoBoneIK(
      rig.boneMap.get('RightArm'),
      rig.boneMap.get('RightForeArm'),
      rig.boneMap.get('RightHand'),
      safeRightTarget,
      'right',
    )
  }

  // Pulsos (aplicados após IK para permitir orientar a palma independentemente)
  setBoneOffset(
    rig,
    'LeftHand',
    pose.leftHand.x,
    pose.leftHand.y,
    pose.leftHand.z,
    tmpEuler,
    tmpQuat,
    dampingAlpha,
  )
  setBoneOffset(
    rig,
    'RightHand',
    pose.rightHand.x,
    pose.rightHand.y,
    pose.rightHand.z,
    tmpEuler,
    tmpQuat,
    dampingAlpha,
  )

  // Articulação individual das 3 falanges + abertura lateral dos 5 dedos em cada mão
  const sides = [
    { prefix: 'Left', sign: 1, fingers: pose.leftFingers },
    { prefix: 'Right', sign: -1, fingers: pose.rightFingers },
  ] as const

  for (const side of sides) {
    for (const finger of Object.keys(BONE_FINGER_PREFIX) as FingerName[]) {
      const raw = side.fingers[finger]
      const bonePrefix = `${side.prefix}Hand${BONE_FINGER_PREFIX[finger]}`

      // Limites anatômicos individuais por falange para impedir colapso ou luxação da malha
      const prox = THREE.MathUtils.clamp(raw.proximal, -0.12, 1.18)
      const mid = THREE.MathUtils.clamp(raw.middle, -0.05, 1.24)
      const dist = THREE.MathUtils.clamp(raw.distal, -0.05, 0.92)
      const spread = THREE.MathUtils.clamp(raw.spread, -0.22, 0.28)

      if (finger === 'thumb') {
        setBoneOffset(
          rig,
          `${bonePrefix}1`,
          prox * 0.38,
          spread * side.sign * 0.85,
          side.sign * prox * 0.44,
          tmpEuler,
          tmpQuat,
          dampingAlpha,
        )
        setBoneOffset(
          rig,
          `${bonePrefix}2`,
          mid * 0.28,
          0,
          side.sign * mid * 0.48,
          tmpEuler,
          tmpQuat,
          dampingAlpha,
        )
        setBoneOffset(
          rig,
          `${bonePrefix}3`,
          dist * 0.22,
          0,
          side.sign * dist * 0.42,
          tmpEuler,
          tmpQuat,
          dampingAlpha,
        )
      } else {
        setBoneOffset(
          rig,
          `${bonePrefix}1`,
          prox,
          0,
          spread * side.sign * 0.8,
          tmpEuler,
          tmpQuat,
          dampingAlpha,
        )
        setBoneOffset(rig, `${bonePrefix}2`, mid, 0, 0, tmpEuler, tmpQuat, dampingAlpha)
        setBoneOffset(rig, `${bonePrefix}3`, dist, 0, 0, tmpEuler, tmpQuat, dampingAlpha)
      }
    }
  }

  // Controle independente dos olhos + acompanhamento sutil do olhar em direção às mãos
  let eyePitch = THREE.MathUtils.clamp(pose.eyes?.x ?? 0, -0.25, 0.25)
  let eyeYaw = THREE.MathUtils.clamp(pose.eyes?.y ?? 0, -0.3, 0.3)

  if (eyeTrackingEnabled) {
    const headBone = rig.boneMap.get('Head')
    const lHandBone = rig.boneMap.get('LeftHand')
    const rHandBone = rig.boneMap.get('RightHand')
    if (headBone && lHandBone && rHandBone) {
      headBone.getWorldPosition(_headPos)
      lHandBone.getWorldPosition(_leftHandPos)
      rHandBone.getWorldPosition(_rightHandPos)
      // Foco sutil ponderado entre mão esquerda (núcleo) e mão direita (ativa)
      _gazeTarget.copy(_leftHandPos).multiplyScalar(0.35).addScaledVector(_rightHandPos, 0.65)
      const dx = _gazeTarget.x - _headPos.x
      const dy = _gazeTarget.y - _headPos.y
      const dz = Math.max(0.25, _gazeTarget.z - _headPos.z)
      const autoYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz) * 0.24, -0.14, 0.14)
      const autoPitch = THREE.MathUtils.clamp(-Math.atan2(dy, dz) * 0.16, 0.0, 0.15)
      eyeYaw = THREE.MathUtils.clamp(eyeYaw + autoYaw, -0.32, 0.32)
      eyePitch = THREE.MathUtils.clamp(eyePitch + autoPitch, -0.25, 0.25)
    }
  }

  setBoneOffset(rig, 'LeftEye', eyePitch, eyeYaw, 0, tmpEuler, tmpQuat, dampingAlpha)
  setBoneOffset(rig, 'RightEye', eyePitch, eyeYaw, 0, tmpEuler, tmpQuat, dampingAlpha)

  // Piscar natural suave a cada ~4.2 segundos se os olhos não estiverem fechados manualmente
  const blinkCycle = elapsedSeconds % 4.2
  const autoBlink =
    blinkCycle > 4.02 ? Math.sin(((blinkCycle - 4.02) / 0.18) * Math.PI) * 0.85 : 0

  applyFacialExpressionToMeshes(rig.morphMeshes, pose.face, autoBlink)
}
