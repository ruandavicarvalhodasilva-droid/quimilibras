import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Camera,
  Columns2,
  Eye,
  FolderOpen,
  Hand,
  Info,
  MonitorPlay,
  MousePointer,
  Move3d,
  Pause,
  Play,
  Repeat,
  Rotate3d,
  RotateCcw,
  SlidersHorizontal,
  Smile,
  Undo2,
  User,
  Wrench,
} from 'lucide-react'
import type {
  AvatarBackgroundTone,
  AvatarCameraPreset,
  AvatarRigSummary,
} from '@/components/game/LibrasAvatar3D'
import type {
  AvatarAnimationClip,
  AvatarPose,
  EulerPose,
  FacialTrackSegment,
  GizmoMode,
  HandSide,
  KeyframeEasing,
  LibrasAnimationMetadata,
  SelectablePartId,
  SpatialTarget,
  TimelineTrackId,
} from '@/avatar/types'
import {
  clonePose,
  createHandsInspectionPose,
  createNeutralPose,
} from '@/avatar/poses'
import {
  addFacialTrackSegment,
  addOrUpdateKeyframe,
  createEmptyAnimationClip,
  duplicateAnimationClip,
  duplicateKeyframe,
  moveKeyframeTime,
  removeFacialTrackSegment,
  removeKeyframe,
  roundTime,
  sampleAnimationAtTime,
  updateKeyframeTransitionDuration,
} from '@/avatar/timelineEngine'
import {
  downloadAnimationJson,
  loadSavedAnimations,
  parseBatchAnimationJson,
  saveAnimationsToStorage,
} from '@/avatar/animationIO'
import {
  ATOMO_EXPERIMENTAL_ID,
  ATOMO_EXPERIMENTAL_REVISION,
  ATOMO_EXPERIMENTAL_STATUS_LABEL,
  createAtomoExperimentalStudy01,
} from '@/avatar/experimentalClips'
import {
  getSignCatalogEntry,
  LIBRAS_SIGN_REGISTRY,
  type LibrasSignCatalogEntry,
  type LibrasSignId,
} from '@/avatar/library/registry'
import { loadLibrasSign } from '@/avatar/library/signLoader'
import { stepClipPlayer } from '@/avatar/clipPlayer'
import { SkeletonControlsPanel } from '@/components/avatar-studio/SkeletonControlsPanel'
import { TimelinePanel } from '@/components/avatar-studio/TimelinePanel'
import { AnimationLibraryAndMetadata } from '@/components/avatar-studio/AnimationLibraryAndMetadata'
import { PoseComparePanel } from '@/components/avatar-studio/PoseComparePanel'

const LibrasAvatar3D = lazy(() => import('@/components/game/LibrasAvatar3D'))

const PART_LABELS_PT: Record<SelectablePartId, string> = {
  head: 'Cabeça',
  leftArm: 'Braço Esquerdo',
  rightArm: 'Braço Direito',
  leftForeArm: 'Antebraço Esquerdo',
  rightForeArm: 'Antebraço Direito',
  leftHand: 'Mão Esquerda',
  rightHand: 'Mão Direita',
  leftFingers: 'Dedos (Esq.)',
  rightFingers: 'Dedos (Dir.)',
}

export default function AvatarPrototype() {
  const [searchParams] = useSearchParams()
  const initialCamParam = searchParams.get('cam') as AvatarCameraPreset | null
  const initialCam: AvatarCameraPreset =
    initialCamParam === 'hands-closeup' || initialCamParam === 'face-closeup'
      ? initialCamParam
      : 'waist-up'

  const [savedClips, setSavedClips] = useState<AvatarAnimationClip[]>(() => {
    const existing = loadSavedAnimations()
    const currentSeed = existing.find((c) => c.id === ATOMO_EXPERIMENTAL_ID)
    if (currentSeed && currentSeed.description.includes(ATOMO_EXPERIMENTAL_REVISION)) {
      return existing
    }
    const seed = createAtomoExperimentalStudy01()
    const merged = [seed, ...existing.filter((c) => c.id !== ATOMO_EXPERIMENTAL_ID)]
    saveAnimationsToStorage(merged)
    return merged
  })
  const openAtomoParam = searchParams.get('study') === 'atomo'
  const [clip, setClip] = useState<AvatarAnimationClip>(() => {
    if (openAtomoParam) {
      const existing = loadSavedAnimations().find((c) => c.id === ATOMO_EXPERIMENTAL_ID)
      if (existing && existing.description.includes(ATOMO_EXPERIMENTAL_REVISION)) {
        return existing
      }
      return createAtomoExperimentalStudy01()
    }
    return createEmptyAnimationClip('Rascunho técnico 1')
  })
  const [pose, setPose] = useState<AvatarPose>(() =>
    openAtomoParam
      ? sampleAnimationAtTime(createAtomoExperimentalStudy01(), 0)
      : initialCam === 'hands-closeup'
        ? createHandsInspectionPose()
        : createNeutralPose(),
  )
  const [poseHistory, setPoseHistory] = useState<AvatarPose[]>([])
  const [clipboardPose, setClipboardPose] = useState<AvatarPose | null>(null)

  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [cameraPreset, setCameraPreset] = useState<AvatarCameraPreset>(initialCam)
  const [backgroundTone, setBackgroundTone] =
    useState<AvatarBackgroundTone>('light-neutral')
  const [resetSignal, setResetSignal] = useState(0)
  const [rigSummary, setRigSummary] = useState<AvatarRigSummary | null>(null)
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  // Modo de apresentação (Visualização limpa vs Estúdio de edição) e acompanhamento do olhar
  const [viewMode, setViewMode] = useState<'studio' | 'presentation'>(() =>
    searchParams.get('mode') === 'view' ? 'presentation' : 'studio',
  )
  const [eyeTrackingEnabled, setEyeTrackingEnabled] = useState(true)
  const [selectedCatalogSignId, setSelectedCatalogSignId] = useState<LibrasSignId>(() => {
    const param = searchParams.get('study')
    const entry = param ? getSignCatalogEntry(param) : undefined
    return entry ? entry.id : 'atomo'
  })
  const [pendingCatalogEntry, setPendingCatalogEntry] =
    useState<LibrasSignCatalogEntry | null>(() => {
      const param = searchParams.get('study')
      const entry = param ? getSignCatalogEntry(param) : undefined
      return entry && entry.availability === 'research_pending' ? entry : null
    })
  const [isSignLoading, setIsSignLoading] = useState(false)

  // Ferramentas do Editor Visual 3D (v3)
  const [selectedPart, setSelectedPart] = useState<SelectablePartId | null>('rightHand')
  const [showJointSelectors, setShowJointSelectors] = useState(true)
  const [gizmoMode, setGizmoMode] = useState<GizmoMode>('off')
  const [selectedTrack, setSelectedTrack] = useState<TimelineTrackId>('arms')
  const [sidePanelTab, setSidePanelTab] = useState<'inspector' | 'library'>('inspector')
  const [showCompare, setShowCompare] = useState(false)

  const clipRef = useRef(clip)
  clipRef.current = clip
  const poseRef = useRef(pose)
  poseRef.current = pose
  const speedRef = useRef(speed)
  speedRef.current = speed
  const playheadRef = useRef(currentTime)
  playheadRef.current = currentTime
  const lastHistoryPushRef = useRef(0)
  const captureThumbRef = useRef<(() => string | null) | null>(null)

  const pushHistory = useCallback((snapshot: AvatarPose, force = false) => {
    const now = performance.now()
    if (!force && now - lastHistoryPushRef.current < 450) return
    lastHistoryPushRef.current = now
    setPoseHistory((prev) => [...prev.slice(-29), clonePose(snapshot)])
  }, [])

  // Reprodução contínua via stepClipPlayer (sem quantização por frame)
  useEffect(() => {
    if (!isPlaying) return
    let rafId = 0
    let lastTs = performance.now()
    let floatingTime = playheadRef.current

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05)
      lastTs = now

      const activeClip = clipRef.current
      const stepped = stepClipPlayer(
        {
          currentTime: floatingTime,
          isPlaying: true,
          speed: speedRef.current,
          pose: poseRef.current,
        },
        activeClip,
        dt,
      )
      floatingTime = stepped.currentTime
      playheadRef.current = stepped.currentTime
      setPose(stepped.pose)
      setCurrentTime(stepped.currentTime)

      if (!stepped.isPlaying) {
        setIsPlaying(false)
        return
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isPlaying])

  const showToast = useCallback((msg: string) => setFeedbackMessage(msg), [])

  const handleSelectCatalogSign = useCallback(
    async (signId: LibrasSignId) => {
      setSelectedCatalogSignId(signId)
      setIsPlaying(false)
      const entry = getSignCatalogEntry(signId)
      if (!entry) return

      if (entry.availability !== 'ready_experimental') {
        setPendingCatalogEntry(entry)
        showToast(
          `${entry.concept}: conceito registrado com curadoria/documentação pendente (nenhum sinal inventado).`,
        )
        return
      }

      setPendingCatalogEntry(null)
      setIsSignLoading(true)
      const res = await loadLibrasSign(signId)
      setIsSignLoading(false)

      if (!res.ok) {
        showToast(res.reason)
        return
      }

      setClip(res.clip)
      setCurrentTime(0)
      playheadRef.current = 0
      setPose(sampleAnimationAtTime(res.clip, 0))
      setSavedClips((prev) => {
        const exists = prev.some((c) => c.id === res.clip.id)
        const next = exists
          ? prev.map((c) => (c.id === res.clip.id ? res.clip : c))
          : [res.clip, ...prev]
        saveAnimationsToStorage(next)
        return next
      })
      showToast(
        `Sinal experimental "${res.entry.concept}" (${res.entry.revision ?? 'atual'}) carregado${
          res.fromCache ? ' do cache em memória' : ' sob demanda'
        }.`,
      )
    },
    [showToast],
  )

  // Carrega automaticamente via signLoader (chunk JSON sob demanda) quando ?study= está na URL
  useEffect(() => {
    const studyParam = searchParams.get('study')
    if (!studyParam) return
    const entry = getSignCatalogEntry(studyParam)
    if (entry) {
      void handleSelectCatalogSign(entry.id)
    }
  }, [handleSelectCatalogSign, searchParams])

  const handleRigReady = useCallback((summary: AvatarRigSummary) => {
    setRigSummary(summary)
  }, [])

  const handleRegisterCapture = useCallback((fn: () => string | null) => {
    captureThumbRef.current = fn
  }, [])

  const handleChangePose = useCallback(
    (updater: (prev: AvatarPose) => AvatarPose) => {
      setIsPlaying(false)
      setPose((prev) => {
        pushHistory(prev)
        return updater(prev)
      })
    },
    [pushHistory],
  )

  const handleUndoPose = useCallback(() => {
    setPoseHistory((prev) => {
      if (prev.length === 0) return prev
      const previous = prev[prev.length - 1]
      setIsPlaying(false)
      setPose(clonePose(previous))
      showToast('Pose anterior restaurada.')
      return prev.slice(0, -1)
    })
  }, [showToast])

  const handleRestoreNeutral = useCallback(() => {
    pushHistory(poseRef.current, true)
    setIsPlaying(false)
    setPose(createNeutralPose())
    showToast('Pose neutra restaurada.')
  }, [pushHistory, showToast])

  const handleSelectPart = useCallback((part: SelectablePartId) => {
    setSelectedPart(part)
    setSidePanelTab('inspector')
    if (part === 'leftFingers' || part === 'rightFingers') {
      setSelectedTrack('fingers')
    } else if (part === 'head') {
      setSelectedTrack('head')
    } else {
      setSelectedTrack('arms')
    }
  }, [])

  const handleGizmoTransformIK = useCallback((side: HandSide, target: SpatialTarget) => {
    const key = side === 'left' ? 'leftHandIK' : 'rightHandIK'
    setIsPlaying(false)
    setPose((prev) => ({ ...prev, [key]: target }))
  }, [])

  const handleGizmoRotatePart = useCallback(
    (part: Exclude<SelectablePartId, 'leftFingers' | 'rightFingers'>, euler: EulerPose) => {
      setIsPlaying(false)
      setPose((prev) => ({
        ...prev,
        [part]: euler,
        ...(part === 'head'
          ? { neck: { x: euler.x * 0.35, y: euler.y * 0.35, z: euler.z * 0.3 } }
          : {}),
      }))
    },
    [],
  )

  const handleSeek = (timeSeconds: number) => {
    setIsPlaying(false)
    const rounded = roundTime(timeSeconds)
    setCurrentTime(rounded)
    setPose(sampleAnimationAtTime(clip, rounded))
  }

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((playing) => {
      if (!playing) {
        const active = clipRef.current
        if (active.keyframes.length < 2 && (active.facialTracks || []).length === 0) {
          showToast(
            'Grave ao menos 2 poses em tempos diferentes ou uma faixa facial para reproduzir.',
          )
          return false
        }
      }
      return !playing
    })
  }, [showToast])

  const handleRecordKeyframe = useCallback(() => {
    setIsPlaying(false)
    setClip((prev) => addOrUpdateKeyframe(prev, currentTime, poseRef.current))
    showToast(`Pose gravada em ${currentTime.toFixed(2)}s.`)
  }, [currentTime, showToast])

  const handleCopyCurrentPose = useCallback(() => {
    setClipboardPose(clonePose(poseRef.current))
    showToast('Pose atual copiada para a área de transferência do Estúdio.')
  }, [showToast])

  const handlePastePose = useCallback(() => {
    if (!clipboardPose) return
    pushHistory(poseRef.current, true)
    setIsPlaying(false)
    const pasted = clonePose(clipboardPose)
    setPose(pasted)
    setClip((prev) => addOrUpdateKeyframe(prev, currentTime, pasted))
    showToast(`Pose colada e gravada em ${currentTime.toFixed(2)}s.`)
  }, [clipboardPose, currentTime, pushHistory, showToast])

  // Atalhos de teclado profissionais (ignorados quando foco está em inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }

      if (e.code === 'Space') {
        e.preventDefault()
        handleTogglePlay()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        handleUndoPose()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        e.preventDefault()
        handleCopyCurrentPose()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        e.preventDefault()
        handlePastePose()
      } else if (!e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'g') {
        setGizmoMode('translate')
      } else if (!e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'r') {
        setGizmoMode('rotate')
      } else if (e.key === 'Escape') {
        setGizmoMode('off')
      } else if (!e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'k') {
        handleRecordKeyframe()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    handleCopyCurrentPose,
    handlePastePose,
    handleRecordKeyframe,
    handleTogglePlay,
    handleUndoPose,
  ])

  const handleSaveClip = () => {
    const thumb = captureThumbRef.current?.() ?? clip.thumbnailDataUrl ?? null
    const updated: AvatarAnimationClip = {
      ...clip,
      thumbnailDataUrl: thumb,
      updatedAt: new Date().toISOString(),
    }
    setClip(updated)
    setSavedClips((prev) => {
      const exists = prev.some((c) => c.id === updated.id)
      const next = exists
        ? prev.map((c) => (c.id === updated.id ? updated : c))
        : [updated, ...prev]
      saveAnimationsToStorage(next)
      return next
    })
    showToast(`Animação "${updated.name}" salva na biblioteca.`)
  }

  const handleImportBatchFiles = async (files: FileList) => {
    const imported: AvatarAnimationClip[] = []
    let failedCount = 0
    for (const file of Array.from(files)) {
      const text = await file.text()
      const res = parseBatchAnimationJson(text)
      if (res.ok) imported.push(...res.clips)
      else failedCount += 1
    }
    if (imported.length === 0) {
      showToast('Nenhum arquivo JSON válido foi importado.')
      return
    }
    setSavedClips((prev) => {
      const next = [...imported, ...prev]
      saveAnimationsToStorage(next)
      return next
    })
    setIsPlaying(false)
    setClip(imported[0])
    setCurrentTime(0)
    setPose(sampleAnimationAtTime(imported[0], 0))
    showToast(
      `${imported.length} animação(ões) importada(s)${failedCount ? ` (${failedCount} ignorado(s))` : ''}.`,
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-4 sm:px-5 lg:px-6">
      {/* Barra superior profissional com ferramentas */}
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Início
          </Link>
          <div className="h-4 w-px bg-white/15" />
          <h1 className="text-sm font-bold text-white sm:text-base">
            {viewMode === 'presentation'
              ? 'Visualização do Avatar 3D'
              : 'Estúdio de Animação 3D'}
          </h1>
          {/* Seletor claro: Estúdio vs Visualização */}
          <div
            role="tablist"
            aria-label="Modo do avatar 3D"
            className="flex items-center rounded-lg border border-white/12 bg-slate-950/90 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'studio'}
              onClick={() => setViewMode('studio')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                viewMode === 'studio'
                  ? 'bg-cyan-500/25 text-cyan-100'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wrench className="h-3 w-3" /> Estúdio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'presentation'}
              onClick={() => {
                setGizmoMode('off')
                setViewMode('presentation')
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                viewMode === 'presentation'
                  ? 'bg-cyan-500/25 text-cyan-100'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MonitorPlay className="h-3 w-3" /> Visualização
            </button>
          </div>
          {rigSummary && viewMode === 'studio' && (
            <span className="hidden rounded-full border border-white/10 bg-slate-950/80 px-2.5 py-0.5 text-[10px] text-slate-300 xl:inline">
              {rigSummary.totalBones} ossos • {rigSummary.fingerBones} falanges •{' '}
              {rigSummary.morphTargetCount} morph targets
            </span>
          )}
        </div>

        {/* Ferramentas de manipulação 3D e poses (visíveis apenas no modo Estúdio) */}
        {viewMode === 'studio' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded-lg border border-white/10 bg-slate-950/80 p-0.5">
            <button
              type="button"
              onClick={() => setGizmoMode('off')}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                gizmoMode === 'off'
                  ? 'bg-cyan-500/25 text-cyan-100'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Modo Câmera (Esc)"
            >
              <MousePointer className="h-3.5 w-3.5" /> Câmera
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  !selectedPart ||
                  (selectedPart !== 'leftHand' &&
                    selectedPart !== 'rightHand' &&
                    selectedPart !== 'leftFingers' &&
                    selectedPart !== 'rightFingers')
                ) {
                  setSelectedPart('rightHand')
                }
                setGizmoMode('translate')
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                gizmoMode === 'translate'
                  ? 'bg-cyan-500/25 text-cyan-100'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Mover mão no espaço 3D via IK (G)"
            >
              <Move3d className="h-3.5 w-3.5" /> Mover IK
            </button>
            <button
              type="button"
              onClick={() => {
                if (!selectedPart) setSelectedPart('rightArm')
                setGizmoMode('rotate')
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                gizmoMode === 'rotate'
                  ? 'bg-cyan-500/25 text-cyan-100'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Rotacionar articulação selecionada (R)"
            >
              <Rotate3d className="h-3.5 w-3.5" /> Girar
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowJointSelectors((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
              showJointSelectors
                ? 'border-cyan-400/45 bg-cyan-500/15 text-cyan-100'
                : 'border-white/10 bg-white/5 text-slate-400'
            }`}
            title="Mostrar/ocultar pontos clicáveis de seleção 3D"
          >
            <Eye className="h-3.5 w-3.5" /> Pontos 3D
          </button>

          <button
            type="button"
            onClick={handleUndoPose}
            disabled={poseHistory.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10 disabled:opacity-35"
            title="Retornar à pose anterior (Ctrl+Z)"
          >
            <Undo2 className="h-3.5 w-3.5" /> Pose anterior
          </button>

          <button
            type="button"
            onClick={handleRestoreNeutral}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Neutra
          </button>

          <button
            type="button"
            onClick={() => setShowCompare((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
              showCompare
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                : 'border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" /> Comparar poses
          </button>
        </div>
        )}
      </header>

      {/* Aviso linguístico permanente */}
      <div
        role="note"
        className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-[11px] text-amber-100"
      >
        <span className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <strong className="text-amber-200">
            {clip.id === ATOMO_EXPERIMENTAL_ID || clip.name.includes('ESTUDO EXPERIMENTAL')
              ? `${clip.name} — ${ATOMO_EXPERIMENTAL_STATUS_LABEL}`
              : 'Animação técnica — não representa um sinal de Libras.'}
          </strong>{' '}
          Estrutura pronta para validação futura.
        </span>
        {viewMode === 'studio' && (
          <span className="hidden text-[10px] text-amber-200/80 xl:inline">
            Atalhos: Espaço (Play) • G (Mover IK) • R (Girar) • K (Gravar) • Ctrl+Z (Desfazer) • Ctrl+C/V (Copiar/Colar)
          </span>
        )}
      </div>

      {/* Catálogo da Biblioteca de Sinais Químicos (8 conceitos — carregamento sob demanda sem recarregar GLB) */}
      <div className="mb-3 rounded-xl border border-white/10 bg-slate-900/85 px-3.5 py-2.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-200">
            Biblioteca de Sinais Químicos ({LIBRAS_SIGN_REGISTRY.length} conceitos catalogados)
          </span>
          <span className="text-[11px] text-slate-400">
            {isSignLoading
              ? 'Carregando chunk de animação sob demanda...'
              : `${
                  LIBRAS_SIGN_REGISTRY.filter((e) => e.availability === 'ready_experimental').length
                } estudos experimentais disponíveis • ${
                  LIBRAS_SIGN_REGISTRY.filter((e) => e.availability === 'research_pending').length
                } pendentes de documentação/validação`}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LIBRAS_SIGN_REGISTRY.map((entry) => {
            const isSelected = selectedCatalogSignId === entry.id
            const isReady = entry.availability === 'ready_experimental'
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => void handleSelectCatalogSign(entry.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  isSelected
                    ? isReady
                      ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-100'
                      : 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                    : isReady
                      ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/15'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                <span>{entry.concept}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase ${
                    isReady
                      ? 'bg-cyan-400/20 text-cyan-200'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isReady ? 'Experimental' : 'Pendente'}
                </span>
              </button>
            )
          })}
        </div>

        {pendingCatalogEntry && (
          <div
            role="status"
            className="mt-2.5 rounded-lg border border-amber-400/35 bg-amber-500/10 p-2.5 text-[11px] text-amber-100"
          >
            <p className="font-semibold text-amber-200">
              {pendingCatalogEntry.concept} — Pendente de documentação fonológica e animação 3D
            </p>
            <p className="mt-0.5 text-amber-100/90">{pendingCatalogEntry.limitations}</p>
            <p className="mt-1 text-[10px] text-amber-200/80">
              Referências catalogadas: {pendingCatalogEntry.references.join(' • ')}
            </p>
          </div>
        )}
      </div>

      {viewMode === 'presentation' ? (
        /* MODO VISUALIZAÇÃO — limpo, sem marcadores, sem gizmos e sem controles de edição */
        <section className="mx-auto max-w-4xl space-y-3">
          <Suspense
            fallback={
              <div className="flex h-[420px] flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-slate-900/70 sm:h-[560px]">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300" />
                <p className="text-xs text-slate-300">
                  Carregando visualização limpa do avatar 3D...
                </p>
              </div>
            }
          >
            <LibrasAvatar3D
              pose={pose}
              smoothDamping={!isPlaying}
              eyeTrackingEnabled={eyeTrackingEnabled}
              cameraPreset={cameraPreset}
              backgroundTone="light-neutral"
              resetSignal={resetSignal}
              badgeText={
                clip.id === ATOMO_EXPERIMENTAL_ID || clip.name.includes('ESTUDO EXPERIMENTAL')
                  ? ATOMO_EXPERIMENTAL_STATUS_LABEL
                  : 'Animação técnica — não representa um sinal de Libras.'
              }
              selectedPart={null}
              showJointSelectors={false}
              gizmoMode="off"
              onRigReady={handleRigReady}
              className="h-[420px] w-full sm:h-[560px]"
            />
          </Suspense>

          {/* Barra de reprodução limpa do modo Visualização */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/85 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" /> Pausar
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" /> Reproduzir
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false)
                    handleSeek(0)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setClip((prev) => ({
                      ...prev,
                      loop: !prev.loop,
                      updatedAt: new Date().toISOString(),
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    clip.loop
                      ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100'
                      : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Repeat className="h-3.5 w-3.5" /> Repetir: {clip.loop ? 'Sim' : 'Não'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-slate-400">Velocidade:</span>
                {[0.5, 0.75, 1, 1.25, 1.5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                      speed === s
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-11 font-mono text-[11px] text-cyan-200">
                {currentTime.toFixed(1)}s
              </span>
              <input
                type="range"
                aria-label="Linha do tempo da animação"
                min={0}
                max={clip.durationSeconds}
                step={0.05}
                value={currentTime}
                onChange={(e) => {
                  setIsPlaying(false)
                  handleSeek(parseFloat(e.target.value))
                }}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-cyan-400"
              />
              <span className="w-11 text-right font-mono text-[11px] text-slate-400">
                {clip.durationSeconds.toFixed(1)}s
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <Camera className="h-3.5 w-3.5 text-cyan-300" />
                <button
                  type="button"
                  onClick={() => setCameraPreset('waist-up')}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium ${
                    cameraPreset === 'waist-up'
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  <User className="h-3 w-3" /> Frontal
                </button>
                <button
                  type="button"
                  onClick={() => setCameraPreset('hands-closeup')}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium ${
                    cameraPreset === 'hands-closeup'
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  <Hand className="h-3 w-3" /> Mãos
                </button>
                <button
                  type="button"
                  onClick={() => setCameraPreset('face-closeup')}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium ${
                    cameraPreset === 'face-closeup'
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  <Smile className="h-3 w-3" /> Rosto
                </button>
                <button
                  type="button"
                  onClick={() => setResetSignal((n) => n + 1)}
                  className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-slate-200 hover:bg-white/10"
                >
                  Reset câmera
                </button>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={eyeTrackingEnabled}
                  onChange={(e) => setEyeTrackingEnabled(e.target.checked)}
                  className="h-3.5 w-3.5 accent-cyan-400"
                />
                <span>Acompanhamento sutil do olhar</span>
              </label>
            </div>
          </div>
        </section>
      ) : (
        <>
      {/* Área principal: Viewport 3D amplo + Inspetor lateral */}
      <div className="mb-4 grid gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <Suspense
            fallback={
              <div className="flex h-[400px] flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-slate-900/70 sm:h-[520px]">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300" />
                <p className="text-xs text-slate-300">
                  Carregando visualizador 3D sob demanda...
                </p>
              </div>
            }
          >
            <LibrasAvatar3D
              pose={pose}
              smoothDamping={!isPlaying}
              eyeTrackingEnabled={eyeTrackingEnabled}
              cameraPreset={cameraPreset}
              backgroundTone={backgroundTone}
              resetSignal={resetSignal}
              badgeText={
                clip.id === ATOMO_EXPERIMENTAL_ID || clip.name.includes('ESTUDO EXPERIMENTAL')
                  ? ATOMO_EXPERIMENTAL_STATUS_LABEL
                  : 'Animação técnica — não representa um sinal de Libras.'
              }
              selectedPart={selectedPart}
              showJointSelectors={showJointSelectors}
              gizmoMode={gizmoMode}
              onSelectPart={handleSelectPart}
              onGizmoDragStart={() => pushHistory(poseRef.current, true)}
              onGizmoTransformIK={handleGizmoTransformIK}
              onGizmoRotatePart={handleGizmoRotatePart}
              onRigReady={handleRigReady}
              onRegisterCapture={handleRegisterCapture}
              className="h-[380px] w-full sm:h-[500px]"
            />
          </Suspense>

          {/* Barra inferior do viewport: câmera + parte selecionada */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Camera className="h-3.5 w-3.5 text-cyan-300" />
              <button
                type="button"
                onClick={() => setCameraPreset('waist-up')}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium ${
                  cameraPreset === 'waist-up'
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                <User className="h-3 w-3" /> Frontal
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset('hands-closeup')}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium ${
                  cameraPreset === 'hands-closeup'
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                <Hand className="h-3 w-3" /> Mãos
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset('face-closeup')}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium ${
                  cameraPreset === 'face-closeup'
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                <Smile className="h-3 w-3" /> Rosto
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              {selectedPart && (
                <span className="rounded-md border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-amber-200">
                  Selecionado: {PART_LABELS_PT[selectedPart]}
                </span>
              )}
              <button
                type="button"
                onClick={() =>
                  setBackgroundTone((b) =>
                    b === 'light-neutral' ? 'slate-neutral' : 'light-neutral',
                  )
                }
                className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-slate-300 hover:bg-white/10"
              >
                Fundo: {backgroundTone === 'light-neutral' ? 'Claro' : 'Escuro'}
              </button>
              <button
                type="button"
                onClick={() => setResetSignal((n) => n + 1)}
                className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-slate-200 hover:bg-white/10"
              >
                Reset câmera
              </button>
            </div>
          </div>

          {/* Modo Comparação de Poses (quando ativado) */}
          {showCompare && (
            <PoseComparePanel
              clip={clip}
              onPreviewPose={(p) => {
                setIsPlaying(false)
                setPose(clonePose(p))
              }}
              onApplyCopiedPose={(targetKeyframeId, updatedPose) => {
                setClip((prev) => ({
                  ...prev,
                  keyframes: prev.keyframes.map((k) =>
                    k.id === targetKeyframeId ? { ...k, pose: clonePose(updatedPose) } : k,
                  ),
                  updatedAt: new Date().toISOString(),
                }))
                setPose(clonePose(updatedPose))
                showToast('Configurações copiadas entre poses.')
              }}
              onClose={() => setShowCompare(false)}
            />
          )}
        </div>

        {/* Painel lateral de propriedades / biblioteca */}
        <aside className="space-y-3 lg:col-span-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-slate-900/90 p-1">
            <button
              type="button"
              onClick={() => setSidePanelTab('inspector')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                sidePanelTab === 'inspector'
                  ? 'bg-cyan-500/20 text-cyan-100'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Propriedades
            </button>
            <button
              type="button"
              onClick={() => setSidePanelTab('library')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                sidePanelTab === 'library'
                  ? 'bg-cyan-500/20 text-cyan-100'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FolderOpen className="h-3.5 w-3.5" /> Biblioteca ({savedClips.length})
            </button>
          </div>

          {sidePanelTab === 'inspector' ? (
            <SkeletonControlsPanel
              pose={pose}
              selectedPart={selectedPart}
              eyeTrackingEnabled={eyeTrackingEnabled}
              onToggleEyeTracking={setEyeTrackingEnabled}
              onChangePose={handleChangePose}
              onSelectCameraPreset={setCameraPreset}
            />
          ) : (
            <AnimationLibraryAndMetadata
              clip={clip}
              savedClips={savedClips}
              feedbackMessage={feedbackMessage}
              onChangeName={(name) =>
                setClip((prev) => ({ ...prev, name, updatedAt: new Date().toISOString() }))
              }
              onChangeDescription={(description) =>
                setClip((prev) => ({
                  ...prev,
                  description,
                  updatedAt: new Date().toISOString(),
                }))
              }
              onChangeCategory={(category) =>
                setClip((prev) => ({
                  ...prev,
                  category,
                  updatedAt: new Date().toISOString(),
                }))
              }
              onChangeCollection={(collection) =>
                setClip((prev) => ({
                  ...prev,
                  collection,
                  updatedAt: new Date().toISOString(),
                }))
              }
              onChangeMetadata={(patch: Partial<LibrasAnimationMetadata>) =>
                setClip((prev) => ({
                  ...prev,
                  metadata: { ...prev.metadata, ...patch },
                  updatedAt: new Date().toISOString(),
                }))
              }
              onNewClip={() => {
                setIsPlaying(false)
                const fresh = createEmptyAnimationClip(
                  `Rascunho técnico ${savedClips.length + 1}`,
                )
                setClip(fresh)
                setCurrentTime(0)
                setPose(createNeutralPose())
                showToast('Novo rascunho técnico criado.')
              }}
              onSaveClip={handleSaveClip}
              onLoadClip={(id) => {
                const found = savedClips.find((c) => c.id === id)
                if (!found) return
                setIsPlaying(false)
                setClip(found)
                setCurrentTime(0)
                setPose(sampleAnimationAtTime(found, 0))
                showToast(`Animação "${found.name}" aberta.`)
              }}
              onRenameSavedClip={(id, newName) => {
                setSavedClips((prev) => {
                  const next = prev.map((c) =>
                    c.id === id ? { ...c, name: newName, updatedAt: new Date().toISOString() } : c,
                  )
                  saveAnimationsToStorage(next)
                  return next
                })
                if (clip.id === id) setClip((prev) => ({ ...prev, name: newName }))
                showToast(`Animação renomeada para "${newName}".`)
              }}
              onDuplicateClip={(id) => {
                const found = savedClips.find((c) => c.id === id)
                if (!found) return
                const copy = duplicateAnimationClip(found)
                setSavedClips((prev) => {
                  const next = [copy, ...prev]
                  saveAnimationsToStorage(next)
                  return next
                })
                setClip(copy)
                setCurrentTime(0)
                setPose(sampleAnimationAtTime(copy, 0))
                showToast(`Cópia "${copy.name}" criada.`)
              }}
              onDeleteClip={(id) => {
                setSavedClips((prev) => {
                  const next = prev.filter((c) => c.id !== id)
                  saveAnimationsToStorage(next)
                  return next
                })
                showToast('Animação excluída da biblioteca.')
              }}
              onExportJson={(targetClip) => {
                const target = targetClip ?? clip
                downloadAnimationJson(target)
                showToast(`JSON de "${target.name}" exportado.`)
              }}
              onImportBatchFiles={handleImportBatchFiles}
            />
          )}
        </aside>
      </div>

      {/* Linha do Tempo Avançada em largura total na base */}
      <TimelinePanel
        clip={clip}
        currentTime={currentTime}
        isPlaying={isPlaying}
        speed={speed}
        hasClipboardPose={Boolean(clipboardPose)}
        selectedTrack={selectedTrack}
        onSelectTrack={(track) => {
          setSelectedTrack(track)
          setSidePanelTab('inspector')
          if (track === 'fingers') setSelectedPart('rightFingers')
          else if (track === 'head' || track === 'face') setSelectedPart('head')
          else setSelectedPart('rightArm')
        }}
        onSeek={handleSeek}
        onTogglePlay={handleTogglePlay}
        onChangeSpeed={setSpeed}
        onToggleLoop={() =>
          setClip((prev) => ({ ...prev, loop: !prev.loop, updatedAt: new Date().toISOString() }))
        }
        onChangeDuration={(durationSeconds) =>
          setClip((prev) => ({
            ...prev,
            durationSeconds,
            updatedAt: new Date().toISOString(),
          }))
        }
        onRecordKeyframe={handleRecordKeyframe}
        onCopyCurrentPose={handleCopyCurrentPose}
        onPastePose={handlePastePose}
        onSelectKeyframe={(kfId) => {
          const kf = clip.keyframes.find((k) => k.id === kfId)
          if (!kf) return
          setIsPlaying(false)
          setCurrentTime(kf.timeSeconds)
          setPose(clonePose(kf.pose))
        }}
        onMoveKeyframe={(kfId, newTime) =>
          setClip((prev) => moveKeyframeTime(prev, kfId, newTime))
        }
        onDuplicateKeyframe={(kfId) => {
          setClip((prev) => duplicateKeyframe(prev, kfId, 0.5))
          showToast('Keyframe duplicado (+0.5s).')
        }}
        onDeleteKeyframe={(kfId) => {
          setIsPlaying(false)
          setClip((prev) => removeKeyframe(prev, kfId))
          showToast('Keyframe excluído.')
        }}
        onUpdateKeyframeEasing={(kfId, easing: KeyframeEasing) =>
          setClip((prev) => ({
            ...prev,
            keyframes: prev.keyframes.map((k) => (k.id === kfId ? { ...k, easing } : k)),
            updatedAt: new Date().toISOString(),
          }))
        }
        onUpdateKeyframeTransition={(kfId, transitionSeconds) =>
          setClip((prev) => updateKeyframeTransitionDuration(prev, kfId, transitionSeconds))
        }
        onAddFacialSegment={(segment: Omit<FacialTrackSegment, 'id' | 'expression'>) => {
          setClip((prev) =>
            addFacialTrackSegment(prev, { ...segment, expression: { ...pose.face } }),
          )
          showToast(`Faixa facial "${segment.label}" adicionada.`)
        }}
        onDeleteFacialSegment={(segmentId) => {
          setClip((prev) => removeFacialTrackSegment(prev, segmentId))
          showToast('Faixa facial removida.')
        }}
      />
        </>
      )}
    </div>
  )
}
