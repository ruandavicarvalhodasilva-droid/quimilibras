import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, TransformControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type {
  AvatarAnimationClip,
  AvatarPose,
  AvatarRigSummary,
  EulerPose,
  GizmoMode,
  HandSide,
  SelectablePartId,
  SpatialTarget,
} from '@/avatar/types'
import { createDefaultSpatialTarget, createNeutralPose } from '@/avatar/poses'
import { applyAvatarPoseToRig, indexAvatarRig } from '@/avatar/skeletonController'
import { sampleAnimationAtTime } from '@/avatar/timelineEngine'

export type AvatarCameraPreset = 'waist-up' | 'hands-closeup' | 'face-closeup'
export type AvatarBackgroundTone = 'light-neutral' | 'slate-neutral'

export type { AvatarRigSummary }

export interface LibrasAvatar3DProps {
  modelUrl?: string
  pose?: AvatarPose
  animationClip?: AvatarAnimationClip | null
  playbackTime?: number
  isPlaying?: boolean
  speed?: number
  smoothDamping?: boolean
  eyeTrackingEnabled?: boolean
  cameraPreset?: AvatarCameraPreset
  backgroundTone?: AvatarBackgroundTone
  resetSignal?: number
  badgeText?: string
  className?: string
  /** Seleção visual 3D e Gizmo de transformação */
  selectedPart?: SelectablePartId | null
  showJointSelectors?: boolean
  gizmoMode?: GizmoMode
  onSelectPart?: (part: SelectablePartId) => void
  onGizmoDragStart?: () => void
  onGizmoTransformIK?: (side: HandSide, target: SpatialTarget) => void
  onGizmoRotatePart?: (
    part: Exclude<SelectablePartId, 'leftFingers' | 'rightFingers'>,
    euler: EulerPose,
  ) => void
  onRigReady?: (summary: AvatarRigSummary) => void
  onRegisterCapture?: (captureFn: () => string | null) => void
}

const DEFAULT_MODEL_URL = '/models/quimilibras-avatar.glb'

const CAMERA_PRESETS: Record<
  AvatarCameraPreset,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  'waist-up': {
    position: [0, 1.48, 1.88],
    target: [0, 1.44, 0],
  },
  'hands-closeup': {
    position: [0, 1.24, 0.96],
    target: [0, 1.24, 0.28],
  },
  'face-closeup': {
    position: [0, 1.66, 0.68],
    target: [0, 1.64, 0.04],
  },
}

const BACKGROUND_HEX: Record<AvatarBackgroundTone, string> = {
  'light-neutral': '#e8edf3',
  'slate-neutral': '#1f2937',
}

const PART_TO_BONE: Record<SelectablePartId, string> = {
  head: 'Head',
  leftArm: 'LeftArm',
  rightArm: 'RightArm',
  leftForeArm: 'LeftForeArm',
  rightForeArm: 'RightForeArm',
  leftHand: 'LeftHand',
  rightHand: 'RightHand',
  leftFingers: 'LeftHandMiddle2',
  rightFingers: 'RightHandMiddle2',
}

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

class AvatarErrorBoundary extends Component<
  { children: ReactNode; onRetry?: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Erro ao inicializar a visualização 3D.',
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Fallback acessível exibido na interface.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex h-full min-h-[360px] flex-col items-center justify-center gap-3 rounded-2xl border border-rose-500/30 bg-slate-900/90 p-6 text-center text-slate-200"
        >
          <p className="text-base font-semibold text-rose-300">
            Não foi possível carregar o avatar 3D
          </p>
          <p className="max-w-md text-xs leading-relaxed text-slate-400">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' })
              this.props.onRetry?.()
            }}
            className="mt-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
          >
            Tentar novamente
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function recolorShirtToNavy(sourceTexture: THREE.Texture): THREE.CanvasTexture | null {
  const image = sourceTexture.image as
    | HTMLImageElement
    | ImageBitmap
    | HTMLCanvasElement
    | undefined

  if (!image || typeof document === 'undefined') return null

  const width = 'naturalWidth' in image ? image.naturalWidth : image.width
  const height = 'naturalHeight' in image ? image.naturalHeight : image.height
  if (!width || !height) return null

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  ctx.drawImage(image as CanvasImageSource, 0, 0, width, height)
  const imgData = ctx.getImageData(0, 0, width, height)
  const data = imgData.data

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const blueLeadR = b - r
    const blueLeadG = b - g
    if (blueLeadR > 20 && blueLeadG > 6 && b > 80) {
      const strength = Math.min(1, (blueLeadR - 20) / 42)
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
      const targetR = Math.round(14 + lum * 28)
      const targetG = Math.round(28 + lum * 48)
      const targetB = Math.round(62 + lum * 84)
      data[i] = Math.round(r * (1 - strength) + targetR * strength)
      data[i + 1] = Math.round(g * (1 - strength) + targetG * strength)
      data[i + 2] = Math.round(b * (1 - strength) + targetB * strength)
    }
  }

  ctx.putImageData(imgData, 0, 0)
  const navyTexture = new THREE.CanvasTexture(canvas)
  navyTexture.flipY = sourceTexture.flipY
  navyTexture.colorSpace = THREE.SRGBColorSpace
  navyTexture.wrapS = sourceTexture.wrapS
  navyTexture.wrapT = sourceTexture.wrapT
  navyTexture.anisotropy = 4
  navyTexture.needsUpdate = true
  return navyTexture
}

function CaptureBridge({
  onRegisterCapture,
}: {
  onRegisterCapture?: (captureFn: () => string | null) => void
}) {
  const { gl } = useThree()

  useEffect(() => {
    if (!onRegisterCapture) return
    onRegisterCapture(() => {
      try {
        const source = gl.domElement
        const thumb = document.createElement('canvas')
        thumb.width = 240
        thumb.height = 180
        const ctx = thumb.getContext('2d')
        if (!ctx) return null
        ctx.drawImage(source, 0, 0, thumb.width, thumb.height)
        return thumb.toDataURL('image/jpeg', 0.68)
      } catch {
        return null
      }
    })
  }, [gl, onRegisterCapture])

  return null
}

function WebGLContextGuard({
  onContextLost,
  onContextRestored,
}: {
  onContextLost: () => void
  onContextRestored: () => void
}) {
  const { gl } = useThree()

  useEffect(() => {
    const dom = gl.domElement
    const handleLost = (event: Event) => {
      event.preventDefault()
      onContextLost()
    }
    const handleRestored = () => {
      onContextRestored()
    }
    dom.addEventListener('webglcontextlost', handleLost, false)
    dom.addEventListener('webglcontextrestored', handleRestored, false)
    return () => {
      dom.removeEventListener('webglcontextlost', handleLost, false)
      dom.removeEventListener('webglcontextrestored', handleRestored, false)
    }
  }, [gl, onContextLost, onContextRestored])

  return null
}

interface AvatarSceneProps {
  modelUrl: string
  pose?: AvatarPose
  animationClip?: AvatarAnimationClip | null
  playbackTime?: number
  isPlaying: boolean
  speed: number
  smoothDamping: boolean
  eyeTrackingEnabled: boolean
  selectedPart: SelectablePartId | null
  showJointSelectors: boolean
  gizmoMode: GizmoMode
  onSelectPart?: (part: SelectablePartId) => void
  onGizmoDragStateChange: (dragging: boolean) => void
  onGizmoDragStart?: () => void
  onGizmoTransformIK?: (side: HandSide, target: SpatialTarget) => void
  onGizmoRotatePart?: (
    part: Exclude<SelectablePartId, 'leftFingers' | 'rightFingers'>,
    euler: EulerPose,
  ) => void
  onRigReady?: (summary: AvatarRigSummary) => void
}

function AvatarScene({
  modelUrl,
  pose,
  animationClip,
  playbackTime,
  isPlaying,
  speed,
  smoothDamping,
  eyeTrackingEnabled,
  selectedPart,
  showJointSelectors,
  gizmoMode,
  onSelectPart,
  onGizmoDragStateChange,
  onGizmoDragStart,
  onGizmoTransformIK,
  onGizmoRotatePart,
  onRigReady,
}: AvatarSceneProps) {
  const gltf = useGLTF(modelUrl, false, true)
  const elapsedRef = useRef(0)
  const internalClipTimeRef = useRef(0)
  const initializedRef = useRef(false)
  const isDraggingRef = useRef(false)
  const gizmoProxyRef = useRef<THREE.Object3D | null>(null)
  const hotspotRefs = useRef<Partial<Record<SelectablePartId, THREE.Mesh | null>>>({})
  const fallbackNeutralPose = useMemo(() => createNeutralPose(), [])
  const tmpEuler = useMemo(() => new THREE.Euler(), [])
  const tmpQuat = useMemo(() => new THREE.Quaternion(), [])
  const tmpVec = useMemo(() => new THREE.Vector3(), [])

  const rig = useMemo(() => indexAvatarRig(gltf.scene, modelUrl), [gltf.scene, modelUrl])

  useEffect(() => {
    const createdTextures: THREE.CanvasTexture[] = []
    gltf.scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return
      const mesh = obj as THREE.Mesh
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const mat of mats) {
        if (mat instanceof THREE.MeshStandardMaterial && mat.map) {
          if (mat.userData.quimilibrasNavyApplied !== true) {
            const navyTex = recolorShirtToNavy(mat.map)
            if (navyTex) {
              mat.map = navyTex
              mat.roughness = 0.62
              mat.metalness = 0.02
              mat.userData.quimilibrasNavyApplied = true
              mat.needsUpdate = true
              createdTextures.push(navyTex)
            }
          }
        }
      }
    })
    return () => {
      createdTextures.forEach((tex) => tex.dispose())
    }
  }, [gltf.scene])

  useEffect(() => {
    onRigReady?.(rig.summary)
  }, [onRigReady, rig.summary])

  const effectiveGizmoMode: 'translate' | 'rotate' | null = useMemo(() => {
    if (gizmoMode === 'off' || !selectedPart) return null
    if (gizmoMode === 'translate') {
      if (
        selectedPart === 'leftHand' ||
        selectedPart === 'rightHand' ||
        selectedPart === 'leftFingers' ||
        selectedPart === 'rightFingers'
      ) {
        return 'translate'
      }
      return 'rotate'
    }
    if (selectedPart === 'leftFingers' || selectedPart === 'rightFingers') return null
    return 'rotate'
  }, [gizmoMode, selectedPart])

  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.05)
    elapsedRef.current += clampedDelta

    let activePose: AvatarPose
    if (pose) {
      activePose = pose
    } else if (animationClip) {
      if (typeof playbackTime === 'number') {
        activePose = sampleAnimationAtTime(animationClip, playbackTime)
      } else {
        if (isPlaying) {
          internalClipTimeRef.current += clampedDelta * speed
        }
        activePose = sampleAnimationAtTime(animationClip, internalClipTimeRef.current)
      }
    } else {
      activePose = fallbackNeutralPose
    }

    const alpha =
      !initializedRef.current || isDraggingRef.current
        ? 1
        : !smoothDamping
          ? 1 - Math.exp(-28 * clampedDelta)
          : 1 - Math.exp(-18 * clampedDelta)
    initializedRef.current = true

    applyAvatarPoseToRig(
      rig,
      activePose,
      elapsedRef.current,
      tmpEuler,
      tmpQuat,
      alpha,
      eyeTrackingEnabled,
    )

    // Atualiza posição dos marcadores interativos de seleção 3D
    if (showJointSelectors) {
      for (const part of Object.keys(PART_TO_BONE) as SelectablePartId[]) {
        const mesh = hotspotRefs.current[part]
        const bone = rig.boneMap.get(PART_TO_BONE[part])
        if (mesh && bone) {
          bone.getWorldPosition(tmpVec)
          mesh.position.copy(tmpVec)
        }
      }
    }

    // Sincroniza o proxy do Gizmo 3D quando o usuário NÃO está arrastando
    if (gizmoProxyRef.current && selectedPart && effectiveGizmoMode && !isDraggingRef.current) {
      const bone = rig.boneMap.get(PART_TO_BONE[selectedPart])
      if (effectiveGizmoMode === 'translate') {
        const side: HandSide =
          selectedPart === 'leftHand' || selectedPart === 'leftFingers' ? 'left' : 'right'
        const ik =
          (side === 'left' ? activePose.leftHandIK : activePose.rightHandIK) ??
          createDefaultSpatialTarget(side)
        if (ik.enabled) {
          gizmoProxyRef.current.position.set(ik.x, ik.y, ik.z)
        } else if (bone) {
          bone.getWorldPosition(gizmoProxyRef.current.position)
        }
        gizmoProxyRef.current.rotation.set(0, 0, 0)
      } else if (bone) {
        bone.getWorldPosition(gizmoProxyRef.current.position)
        if (selectedPart !== 'leftFingers' && selectedPart !== 'rightFingers') {
          const cur = activePose[selectedPart]
          gizmoProxyRef.current.rotation.set(cur.x, cur.y, cur.z, 'XYZ')
        }
      }
    }
  })

  const handleGizmoObjectChange = () => {
    if (!gizmoProxyRef.current || !selectedPart || !effectiveGizmoMode) return
    if (!isDraggingRef.current) return

    if (effectiveGizmoMode === 'translate') {
      const side: HandSide =
        selectedPart === 'leftHand' || selectedPart === 'leftFingers' ? 'left' : 'right'
      const p = gizmoProxyRef.current.position
      onGizmoTransformIK?.(side, {
        enabled: true,
        x: THREE.MathUtils.clamp(Math.round(p.x * 100) / 100, -0.45, 0.45),
        y: THREE.MathUtils.clamp(Math.round(p.y * 100) / 100, 0.95, 1.68),
        z: THREE.MathUtils.clamp(Math.round(p.z * 100) / 100, 0.08, 0.48),
      })
    } else if (selectedPart !== 'leftFingers' && selectedPart !== 'rightFingers') {
      const r = gizmoProxyRef.current.rotation
      onGizmoRotatePart?.(selectedPart, {
        x: THREE.MathUtils.clamp(Math.round(r.x * 100) / 100, -1.6, 1.6),
        y: THREE.MathUtils.clamp(Math.round(r.y * 100) / 100, -1.6, 1.6),
        z: THREE.MathUtils.clamp(Math.round(r.z * 100) / 100, -2.0, 2.0),
      })
    }
  }

  return (
    <group>
      <primitive object={gltf.scene} position={[0, 0, 0]} />

      {/* Hotspots clicáveis para seleção visual 3D das articulações */}
      {showJointSelectors &&
        (Object.keys(PART_TO_BONE) as SelectablePartId[]).map((part) => {
          const isSelected = selectedPart === part
          const isFinger = part === 'leftFingers' || part === 'rightFingers'
          return (
            <mesh
              key={part}
              ref={(el) => {
                hotspotRefs.current[part] = el
              }}
              onClick={(e) => {
                e.stopPropagation()
                onSelectPart?.(part)
              }}
            >
              <sphereGeometry args={[isSelected ? 0.03 : isFinger ? 0.018 : 0.022, 12, 12]} />
              <meshStandardMaterial
                color={isSelected ? '#f59e0b' : '#38bdf8'}
                emissive={isSelected ? '#f59e0b' : '#0284c7'}
                emissiveIntensity={isSelected ? 0.85 : 0.3}
                transparent
                opacity={isSelected ? 0.92 : 0.48}
                depthTest={false}
              />
            </mesh>
          )
        })}

      {/* Proxy + Gizmo de transformação 3D desacoplado do OrbitControls */}
      <object3D ref={gizmoProxyRef} />
      {effectiveGizmoMode && gizmoProxyRef.current && (
        <TransformControls
          object={gizmoProxyRef.current}
          mode={effectiveGizmoMode}
          size={0.55}
          onMouseDown={() => {
            isDraggingRef.current = true
            onGizmoDragStateChange(true)
            onGizmoDragStart?.()
          }}
          onMouseUp={() => {
            isDraggingRef.current = false
            onGizmoDragStateChange(false)
          }}
          onObjectChange={handleGizmoObjectChange}
        />
      )}
    </group>
  )
}

function CameraController({
  preset,
  resetSignal,
  enabled,
}: {
  preset: AvatarCameraPreset
  resetSignal: number
  enabled: boolean
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const { camera } = useThree()

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset]
    camera.position.set(...cfg.position)
    if (controlsRef.current) {
      controlsRef.current.target.set(...cfg.target)
      controlsRef.current.update()
    } else {
      camera.lookAt(...cfg.target)
    }
  }, [camera, preset, resetSignal])

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={enabled}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={0.48}
      maxDistance={2.2}
      minAzimuthAngle={-Math.PI / 3}
      maxAzimuthAngle={Math.PI / 3}
      minPolarAngle={Math.PI * 0.32}
      maxPolarAngle={Math.PI * 0.64}
    />
  )
}

function LoadingOverlay() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/60 backdrop-blur-[2px]"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300" />
      <p className="text-xs font-medium text-slate-100">
        Carregando modelo 3D otimizado...
      </p>
    </div>
  )
}

export function LibrasAvatar3D({
  modelUrl = DEFAULT_MODEL_URL,
  pose,
  animationClip = null,
  playbackTime,
  isPlaying = true,
  speed = 1,
  smoothDamping = true,
  eyeTrackingEnabled = true,
  cameraPreset = 'waist-up',
  backgroundTone = 'light-neutral',
  resetSignal = 0,
  badgeText = 'Animação técnica — não representa um sinal de Libras.',
  className = '',
  selectedPart = null,
  showJointSelectors = false,
  gizmoMode = 'off',
  onSelectPart,
  onGizmoDragStart,
  onGizmoTransformIK,
  onGizmoRotatePart,
  onRigReady,
  onRegisterCapture,
}: LibrasAvatar3DProps) {
  const [loaded, setLoaded] = useState(false)
  const [contextLost, setContextLost] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const [gizmoDragging, setGizmoDragging] = useState(false)
  const [maxDpr] = useState(() =>
    typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1.5,
  )
  const [webglSupported] = useState(() => {
    if (typeof window === 'undefined') return true
    try {
      const canvas = document.createElement('canvas')
      return Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext('webgl2') || canvas.getContext('webgl')),
      )
    } catch {
      return false
    }
  })

  const bgColor = BACKGROUND_HEX[backgroundTone]

  const handleRigReady = (summary: AvatarRigSummary) => {
    setLoaded(true)
    onRigReady?.(summary)
  }

  if (!webglSupported) {
    return (
      <div
        role="alert"
        className={`flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-amber-500/30 bg-slate-900/90 p-6 text-center text-slate-200 ${className}`}
      >
        <p className="text-base font-semibold text-amber-300">
          WebGL indisponível neste dispositivo
        </p>
        <p className="mt-2 max-w-md text-xs text-slate-400">
          Seu navegador não conseguiu inicializar a aceleração 3D (WebGL). Os modos de
          vídeo e quizzes em Libras continuam funcionando normalmente.
        </p>
      </div>
    )
  }

  return (
    <div
      className={`relative isolate flex flex-col overflow-hidden rounded-2xl border border-white/12 shadow-xl ${className}`}
      style={{ backgroundColor: bgColor }}
    >
      <div className="relative min-h-0 flex-1">
        <AvatarErrorBoundary
          key={retryKey}
          onRetry={() => {
            setLoaded(false)
            setContextLost(false)
            setRetryKey((k) => k + 1)
          }}
        >
          <Canvas
            dpr={[1, maxDpr]}
            resize={{ scroll: false, debounce: { scroll: 150, resize: 150 } }}
            camera={{
              position: CAMERA_PRESETS['waist-up'].position,
              fov: 32,
              near: 0.1,
              far: 20,
            }}
            gl={{
              antialias: true,
              powerPreference: 'default',
              preserveDrawingBuffer: Boolean(onRegisterCapture),
            }}
          >
            <color attach="background" args={[bgColor]} />

            <hemisphereLight args={['#f8fafc', '#94a3b8', 1.15]} />
            <directionalLight position={[1.4, 2.4, 2.2]} intensity={1.65} color="#fffaf0" />
            <directionalLight position={[-1.6, 1.8, 1.4]} intensity={0.75} color="#dbeafe" />
            <directionalLight position={[0, 1.9, -1.8]} intensity={0.55} color="#e2e8f0" />

            <Suspense fallback={null}>
              <AvatarScene
                modelUrl={modelUrl}
                pose={pose}
                animationClip={animationClip}
                playbackTime={playbackTime}
                isPlaying={isPlaying}
                speed={speed}
                smoothDamping={smoothDamping}
                eyeTrackingEnabled={eyeTrackingEnabled}
                selectedPart={selectedPart}
                showJointSelectors={showJointSelectors}
                gizmoMode={gizmoMode}
                onSelectPart={onSelectPart}
                onGizmoDragStateChange={setGizmoDragging}
                onGizmoDragStart={onGizmoDragStart}
                onGizmoTransformIK={onGizmoTransformIK}
                onGizmoRotatePart={onGizmoRotatePart}
                onRigReady={handleRigReady}
              />
            </Suspense>

            <WebGLContextGuard
              onContextLost={() => setContextLost(true)}
              onContextRestored={() => setContextLost(false)}
            />
            <CaptureBridge onRegisterCapture={onRegisterCapture} />
            <CameraController
              preset={cameraPreset}
              resetSignal={resetSignal}
              enabled={!gizmoDragging}
            />
          </Canvas>
        </AvatarErrorBoundary>

        {!loaded && !contextLost && <LoadingOverlay />}

        {contextLost && (
          <div
            role="alert"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/90 p-5 text-center text-slate-100"
          >
            <p className="text-sm font-semibold text-amber-300">
              Contexto gráfico 3D pausado pelo navegador
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-300">
              Toque abaixo para restaurar o avatar 3D sem perder seu progresso.
            </p>
            <button
              type="button"
              onClick={() => {
                setContextLost(false)
                setLoaded(false)
                setRetryKey((k) => k + 1)
              }}
              className="mt-3 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500 cursor-pointer"
            >
              Restaurar Avatar 3D
            </button>
          </div>
        )}
      </div>

      {/* Barrinha discreta FORA do canvas 3D para nunca cobrir as mãos do avatar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-slate-950/95 px-3 py-1.5">
        <span className="text-[10px] font-medium leading-tight text-amber-200 sm:text-[11px]">
          {badgeText}
        </span>
        <span className="hidden text-[10px] text-slate-400 sm:inline">
          {gizmoMode !== 'off'
            ? 'Arraste o gizmo 3D • Clique nos pontos para selecionar'
            : 'Arraste para girar • Role para zoom'}
        </span>
      </div>
    </div>
  )
}

export default LibrasAvatar3D
