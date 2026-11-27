import { useEffect, useState } from 'react'
import { ArrowLeftRight, Crosshair, Hand, RotateCcw, Smile, User } from 'lucide-react'
import type {
  AvatarPose,
  EulerPose,
  FacialExpressionPose,
  FingerJointPose,
  FingerName,
  HandPresetId,
  HandSide,
  SelectablePartId,
  SpatialTarget,
} from '@/avatar/types'
import {
  createDefaultSpatialTarget,
  createHandPresetFingers,
  createHandsInspectionPose,
  createNeutralEyes,
  createNeutralFace,
  createNeutralPose,
  FINGER_LABELS_PT,
  FINGER_NAMES,
  HAND_PRESET_LABELS_PT,
  mirrorHandPose,
} from '@/avatar/poses'
import { FACIAL_CONTROLS } from '@/avatar/facialController'

type ControlTab = 'limbs' | 'fingers' | 'face'
type LimbKey =
  | 'leftArm'
  | 'rightArm'
  | 'leftForeArm'
  | 'rightForeArm'
  | 'leftHand'
  | 'rightHand'

interface SkeletonControlsPanelProps {
  pose: AvatarPose
  selectedPart?: SelectablePartId | null
  eyeTrackingEnabled?: boolean
  onToggleEyeTracking?: (enabled: boolean) => void
  onChangePose: (updater: (prev: AvatarPose) => AvatarPose) => void
  onSelectCameraPreset?: (preset: 'waist-up' | 'hands-closeup' | 'face-closeup') => void
}

function SliderRow({
  label,
  value,
  min,
  max,
  step = 0.02,
  unit = '',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (next: number) => void
}) {
  return (
    <label className="block space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono text-cyan-200">
          {value.toFixed(2)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-cyan-400"
      />
    </label>
  )
}

export function SkeletonControlsPanel({
  pose,
  selectedPart = null,
  eyeTrackingEnabled = true,
  onToggleEyeTracking,
  onChangePose,
  onSelectCameraPreset,
}: SkeletonControlsPanelProps) {
  const [tab, setTab] = useState<ControlTab>('limbs')
  const [activeSide, setActiveSide] = useState<HandSide>('right')
  const [activeFinger, setActiveFinger] = useState<FingerName>('index')
  const [mirrorIncludeArm, setMirrorIncludeArm] = useState(true)

  // Sincroniza aba e lado ao clicar em uma articulação 3D no avatar
  useEffect(() => {
    if (!selectedPart) return
    if (selectedPart === 'head') {
      setTab('face')
    } else if (selectedPart === 'leftFingers') {
      setActiveSide('left')
      setTab('fingers')
    } else if (selectedPart === 'rightFingers') {
      setActiveSide('right')
      setTab('fingers')
    } else if (selectedPart.startsWith('left')) {
      setActiveSide('left')
      setTab('limbs')
    } else if (selectedPart.startsWith('right')) {
      setActiveSide('right')
      setTab('limbs')
    }
  }, [selectedPart])

  const updateEuler = (
    key: LimbKey | 'head' | 'neck',
    axis: keyof EulerPose,
    value: number,
  ) => {
    onChangePose((prev) => ({
      ...prev,
      [key]: { ...prev[key], [axis]: value },
    }))
  }

  const updateSpatialIK = (side: HandSide, patch: Partial<SpatialTarget>) => {
    const key = side === 'left' ? 'leftHandIK' : 'rightHandIK'
    onChangePose((prev) => {
      const current = prev[key] ?? createDefaultSpatialTarget(side)
      return {
        ...prev,
        [key]: { ...current, ...patch },
      }
    })
  }

  const updateFingerJoint = (
    side: HandSide,
    finger: FingerName,
    joint: keyof FingerJointPose,
    value: number,
  ) => {
    const field = side === 'left' ? 'leftFingers' : 'rightFingers'
    onChangePose((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [finger]: {
          ...prev[field][finger],
          [joint]: value,
        },
      },
    }))
  }

  const applyHandPreset = (side: HandSide, preset: HandPresetId) => {
    const field = side === 'left' ? 'leftFingers' : 'rightFingers'
    onChangePose((prev) => ({
      ...prev,
      [field]: createHandPresetFingers(preset),
    }))
  }

  const applyPalmOrientation = (
    side: HandSide,
    orientation: 'front' | 'inward' | 'back',
  ) => {
    const foreArmKey: LimbKey = side === 'left' ? 'leftForeArm' : 'rightForeArm'
    const handKey: LimbKey = side === 'left' ? 'leftHand' : 'rightHand'
    const sign = side === 'left' ? 1 : -1

    onChangePose((prev) => {
      if (orientation === 'front') {
        return {
          ...prev,
          [foreArmKey]: { ...prev[foreArmKey], y: 1.15 * sign },
          [handKey]: { x: -0.18, y: 0.08 * sign, z: 0 },
        }
      }
      if (orientation === 'inward') {
        return {
          ...prev,
          [foreArmKey]: { ...prev[foreArmKey], y: 0.35 * sign },
          [handKey]: { x: 0.02, y: 0.05 * sign, z: 0 },
        }
      }
      return {
        ...prev,
        [foreArmKey]: { ...prev[foreArmKey], y: -0.55 * sign },
        [handKey]: { x: 0.14, y: -0.08 * sign, z: 0 },
      }
    })
  }

  const updateFace = (key: keyof FacialExpressionPose, value: number) => {
    onChangePose((prev) => ({
      ...prev,
      face: { ...prev.face, [key]: value },
    }))
  }

  const armKey: LimbKey = activeSide === 'left' ? 'leftArm' : 'rightArm'
  const foreArmKey: LimbKey = activeSide === 'left' ? 'leftForeArm' : 'rightForeArm'
  const handKey: LimbKey = activeSide === 'left' ? 'leftHand' : 'rightHand'
  const ikTarget =
    (activeSide === 'left' ? pose.leftHandIK : pose.rightHandIK) ??
    createDefaultSpatialTarget(activeSide)
  const fingersObj = activeSide === 'left' ? pose.leftFingers : pose.rightFingers
  const currentFingerJoint = fingersObj[activeFinger]

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">Controles do Esqueleto e Rosto</h2>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              onChangePose(() => createHandsInspectionPose())
              onSelectCameraPreset?.('hands-closeup')
            }}
            className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/20"
          >
            Preparar mãos
          </button>
          <button
            type="button"
            onClick={() => onChangePose(() => createNeutralPose())}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-white/10"
          >
            <RotateCcw className="h-3 w-3" />
            Posição neutra
          </button>
        </div>
      </div>

      {/* Abas principais */}
      <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-950/70 p-1">
        <button
          type="button"
          onClick={() => setTab('limbs')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition ${
            tab === 'limbs'
              ? 'bg-cyan-500/20 text-cyan-100'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <User className="h-3.5 w-3.5" />
          Braços / IK
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('fingers')
            onSelectCameraPreset?.('hands-closeup')
          }}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition ${
            tab === 'fingers'
              ? 'bg-cyan-500/20 text-cyan-100'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Hand className="h-3.5 w-3.5" />
          Mãos e Dedos
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('face')
            onSelectCameraPreset?.('face-closeup')
          }}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition ${
            tab === 'face'
              ? 'bg-cyan-500/20 text-cyan-100'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Smile className="h-3.5 w-3.5" />
          Rosto
        </button>
      </div>

      {/* Seletor de lado + Espelhamento */}
      {(tab === 'limbs' || tab === 'fingers') && (
        <div className="mb-3.5 space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            {(['left', 'right'] as const).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => setActiveSide(side)}
                className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                  activeSide === side
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                {side === 'left' ? 'Lado Esquerdo' : 'Lado Direito'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/8 bg-white/[0.02] px-2.5 py-1.5">
            <label className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <input
                type="checkbox"
                checked={mirrorIncludeArm}
                onChange={(e) => setMirrorIncludeArm(e.target.checked)}
                className="rounded accent-cyan-400"
              />
              Incluir braço/pulso
            </label>
            <button
              type="button"
              onClick={() =>
                onChangePose((prev) => mirrorHandPose(prev, activeSide, mirrorIncludeArm))
              }
              className="inline-flex items-center gap-1 rounded-md border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-100 transition hover:bg-cyan-500/25"
            >
              <ArrowLeftRight className="h-3 w-3" />
              {activeSide === 'right' ? 'Espelhar Dir → Esq' : 'Espelhar Esq → Dir'}
            </button>
          </div>
        </div>
      )}

      {/* ABA 1: BRAÇOS, IK ESPACIAL, ANTEBRAÇOS E PULSOS */}
      {tab === 'limbs' && (
        <div className="space-y-3.5">
          {/* Controle Espacial (IK de 2 ossos) */}
          <div className="space-y-2.5 rounded-xl border border-cyan-400/25 bg-cyan-500/[0.06] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-cyan-100">
                <Crosshair className="h-3.5 w-3.5 text-cyan-300" />
                Controle Espacial (IK 2 ossos)
              </span>
              <button
                type="button"
                onClick={() =>
                  updateSpatialIK(activeSide, { enabled: !ikTarget.enabled })
                }
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                  ikTarget.enabled
                    ? 'border-cyan-400 bg-cyan-500/30 text-white'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {ikTarget.enabled ? 'IK Ativo' : 'Ativar IK'}
              </button>
            </div>
            {ikTarget.enabled ? (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] text-cyan-200/80">
                  Posicione a mão no espaço 3D — ombro, braço e cotovelo acompanham
                  automaticamente.
                </p>
                <SliderRow
                  label="Posição Lateral (X)"
                  value={ikTarget.x}
                  min={-0.45}
                  max={0.45}
                  step={0.01}
                  unit="m"
                  onChange={(v) => updateSpatialIK(activeSide, { x: v })}
                />
                <SliderRow
                  label="Altura (Y)"
                  value={ikTarget.y}
                  min={0.95}
                  max={1.68}
                  step={0.01}
                  unit="m"
                  onChange={(v) => updateSpatialIK(activeSide, { y: v })}
                />
                <SliderRow
                  label="Profundidade Frontal (Z)"
                  value={ikTarget.z}
                  min={0.08}
                  max={0.48}
                  step={0.01}
                  unit="m"
                  onChange={(v) => updateSpatialIK(activeSide, { z: v })}
                />
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">
                Ative para posicionar a mão em X, Y, Z com acompanhamento automático do
                braço (ou use os controles angulares FK abaixo).
              </p>
            )}
          </div>

          {!ikTarget.enabled && (
            <>
              <div className="space-y-2 rounded-xl border border-white/8 bg-white/[0.02] p-3">
                <p className="text-xs font-semibold text-slate-200">
                  Braço ({activeSide === 'left' ? 'Esquerdo' : 'Direito'})
                </p>
                <SliderRow
                  label="Elevação / Abaixar (X)"
                  value={pose[armKey].x}
                  min={-0.6}
                  max={1.5}
                  onChange={(v) => updateEuler(armKey, 'x', v)}
                />
                <SliderRow
                  label="Rotação axial (Y)"
                  value={pose[armKey].y}
                  min={-1.2}
                  max={1.2}
                  onChange={(v) => updateEuler(armKey, 'y', v)}
                />
                <SliderRow
                  label="Avanço frontal (Z)"
                  value={pose[armKey].z}
                  min={-1.4}
                  max={1.4}
                  onChange={(v) => updateEuler(armKey, 'z', v)}
                />
              </div>

              <div className="space-y-2 rounded-xl border border-white/8 bg-white/[0.02] p-3">
                <p className="text-xs font-semibold text-slate-200">
                  Antebraço ({activeSide === 'left' ? 'Esquerdo' : 'Direito'})
                </p>
                <SliderRow
                  label="Flexão vertical (X)"
                  value={pose[foreArmKey].x}
                  min={-1.5}
                  max={1.0}
                  onChange={(v) => updateEuler(foreArmKey, 'x', v)}
                />
                <SliderRow
                  label="Pronação / Supinação (Y)"
                  value={pose[foreArmKey].y}
                  min={-1.6}
                  max={1.6}
                  onChange={(v) => updateEuler(foreArmKey, 'y', v)}
                />
                <SliderRow
                  label="Aproximação central (Z)"
                  value={pose[foreArmKey].z}
                  min={-2.0}
                  max={2.0}
                  onChange={(v) => updateEuler(foreArmKey, 'z', v)}
                />
              </div>
            </>
          )}

          <div className="space-y-2 rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <p className="text-xs font-semibold text-slate-200">
              Pulso ({activeSide === 'left' ? 'Esquerdo' : 'Direito'})
            </p>
            <SliderRow
              label="Flexão / Extensão (X)"
              value={pose[handKey].x}
              min={-1.1}
              max={1.1}
              onChange={(v) => updateEuler(handKey, 'x', v)}
            />
            <SliderRow
              label="Giro do pulso (Y)"
              value={pose[handKey].y}
              min={-0.9}
              max={0.9}
              onChange={(v) => updateEuler(handKey, 'y', v)}
            />
            <SliderRow
              label="Desvio lateral (Z)"
              value={pose[handKey].z}
              min={-0.7}
              max={0.7}
              onChange={(v) => updateEuler(handKey, 'z', v)}
            />
          </div>
        </div>
      )}

      {/* ABA 2: PRECISÃO DAS MÃOS E ARTICULAÇÃO INDIVIDUAL DOS 5 DEDOS */}
      {tab === 'fingers' && (
        <div className="space-y-3.5">
          {/* Presets técnicos da mão */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-slate-400">
              Presets técnicos da mão (não representam sinais):
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['open', 'relaxed', 'closed'] as const).map((presetId) => (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => applyHandPreset(activeSide, presetId)}
                  className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-500/15"
                >
                  {HAND_PRESET_LABELS_PT[presetId]}
                </button>
              ))}
            </div>
          </div>

          {/* Orientação rápida da palma */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-slate-400">Orientação da mão:</p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => applyPalmOrientation(activeSide, 'front')}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-[11px] text-slate-300 hover:bg-white/10"
              >
                Palma frente
              </button>
              <button
                type="button"
                onClick={() => applyPalmOrientation(activeSide, 'inward')}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-[11px] text-slate-300 hover:bg-white/10"
              >
                Palma dentro
              </button>
              <button
                type="button"
                onClick={() => applyPalmOrientation(activeSide, 'back')}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-[11px] text-slate-300 hover:bg-white/10"
              >
                Palma trás
              </button>
            </div>
          </div>

          {/* Mapa visual dos 5 dedos com barra de flexão */}
          <div className="grid grid-cols-5 gap-1">
            {FINGER_NAMES.map((finger) => {
              const f = fingersObj[finger]
              const avgPct = Math.min(
                100,
                Math.max(0, Math.round(((f.proximal + f.middle + f.distal) / 3.9) * 100)),
              )
              return (
                <button
                  key={finger}
                  type="button"
                  onClick={() => setActiveFinger(finger)}
                  className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[11px] font-medium transition ${
                    activeFinger === finger
                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                      : 'border-white/8 bg-white/[0.03] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{FINGER_LABELS_PT[finger]}</span>
                  <span className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
                    <span
                      className="block h-full bg-cyan-400"
                      style={{ width: `${avgPct}%` }}
                    />
                  </span>
                </button>
              )
            })}
          </div>

          {/* Controles das 3 falanges + abertura do dedo selecionado */}
          <div className="space-y-2.5 rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <p className="text-xs font-semibold text-slate-200">
              {FINGER_LABELS_PT[activeFinger]} — Mão{' '}
              {activeSide === 'left' ? 'Esquerda' : 'Direita'}
            </p>
            <SliderRow
              label="Falange Proximal (base)"
              value={currentFingerJoint.proximal}
              min={-0.3}
              max={1.55}
              onChange={(v) => updateFingerJoint(activeSide, activeFinger, 'proximal', v)}
            />
            <SliderRow
              label="Falange Média"
              value={currentFingerJoint.middle}
              min={-0.15}
              max={1.65}
              onChange={(v) => updateFingerJoint(activeSide, activeFinger, 'middle', v)}
            />
            <SliderRow
              label="Falange Distal (ponta)"
              value={currentFingerJoint.distal}
              min={-0.15}
              max={1.45}
              onChange={(v) => updateFingerJoint(activeSide, activeFinger, 'distal', v)}
            />
            <SliderRow
              label="Abertura lateral (spread)"
              value={currentFingerJoint.spread}
              min={-0.45}
              max={0.45}
              onChange={(v) => updateFingerJoint(activeSide, activeFinger, 'spread', v)}
            />
          </div>
        </div>
      )}

      {/* ABA 3: CABEÇA E EXPRESSÕES FACIAIS (MORPH TARGETS) */}
      {tab === 'face' && (
        <div className="space-y-4">
          <div className="space-y-2.5 rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <p className="text-xs font-semibold text-slate-200">Cabeça e Pescoço</p>
            <SliderRow
              label="Inclinação vertical (Sim)"
              value={pose.head.x}
              min={-0.45}
              max={0.45}
              onChange={(v) => {
                updateEuler('head', 'x', v)
                updateEuler('neck', 'x', v * 0.4)
              }}
            />
            <SliderRow
              label="Rotação horizontal (Não)"
              value={pose.head.y}
              min={-0.65}
              max={0.65}
              onChange={(v) => {
                updateEuler('head', 'y', v)
                updateEuler('neck', 'y', v * 0.35)
              }}
            />
            <SliderRow
              label="Inclinação lateral"
              value={pose.head.z}
              min={-0.35}
              max={0.35}
              onChange={(v) => {
                updateEuler('head', 'z', v)
                updateEuler('neck', 'z', v * 0.3)
              }}
            />
          </div>

          <div className="space-y-2.5 rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-200">Olhos e Direção do Olhar</p>
              <button
                type="button"
                onClick={() =>
                  onChangePose((prev) => ({ ...prev, eyes: createNeutralEyes() }))
                }
                className="text-[11px] text-cyan-300 hover:text-cyan-200"
              >
                Centralizar olhar
              </button>
            </div>
            {onToggleEyeTracking && (
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-slate-950/60 px-2.5 py-2 text-[11px] text-slate-200">
                <span>Acompanhar mãos automaticamente (sutil)</span>
                <input
                  type="checkbox"
                  checked={eyeTrackingEnabled}
                  onChange={(e) => onToggleEyeTracking(e.target.checked)}
                  className="h-3.5 w-3.5 accent-cyan-400"
                />
              </label>
            )}
            <SliderRow
              label="Olhar horizontal (Y)"
              value={pose.eyes?.y ?? 0}
              min={-0.3}
              max={0.3}
              step={0.02}
              onChange={(v) =>
                onChangePose((prev) => ({
                  ...prev,
                  eyes: { x: prev.eyes?.x ?? 0, y: v },
                }))
              }
            />
            <SliderRow
              label="Olhar vertical (X)"
              value={pose.eyes?.x ?? 0}
              min={-0.25}
              max={0.25}
              step={0.02}
              onChange={(v) =>
                onChangePose((prev) => ({
                  ...prev,
                  eyes: { x: v, y: prev.eyes?.y ?? 0 },
                }))
              }
            />
          </div>

          <div className="space-y-2.5 rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-200">
                Expressões Faciais (Morph Targets)
              </p>
              <button
                type="button"
                onClick={() =>
                  onChangePose((prev) => ({ ...prev, face: createNeutralFace() }))
                }
                className="text-[11px] text-cyan-300 hover:text-cyan-200"
              >
                Zerar rosto
              </button>
            </div>
            <div className="max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
              {FACIAL_CONTROLS.map((ctrl) => (
                <SliderRow
                  key={ctrl.key}
                  label={ctrl.label}
                  value={pose.face[ctrl.key]}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={(v) => updateFace(ctrl.key, v)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
