import { useRef, useState } from 'react'
import {
  ClipboardCopy,
  ClipboardPaste,
  CopyPlus,
  Pause,
  Play,
  Plus,
  Repeat,
  Smile,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import type {
  AvatarAnimationClip,
  FacialTrackSegment,
  KeyframeEasing,
  TimelineTrackId,
} from '@/avatar/types'
import { roundTime, sortKeyframes } from '@/avatar/timelineEngine'

interface TimelinePanelProps {
  clip: AvatarAnimationClip
  currentTime: number
  isPlaying: boolean
  speed: number
  hasClipboardPose: boolean
  selectedTrack: TimelineTrackId
  onSelectTrack: (track: TimelineTrackId) => void
  onSeek: (timeSeconds: number) => void
  onTogglePlay: () => void
  onChangeSpeed: (speed: number) => void
  onToggleLoop: () => void
  onChangeDuration: (durationSeconds: number) => void
  onRecordKeyframe: () => void
  onCopyCurrentPose: () => void
  onPastePose: () => void
  onSelectKeyframe: (keyframeId: string) => void
  onMoveKeyframe: (keyframeId: string, newTimeSeconds: number) => void
  onDuplicateKeyframe: (keyframeId: string) => void
  onDeleteKeyframe: (keyframeId: string) => void
  onUpdateKeyframeEasing: (keyframeId: string, easing: KeyframeEasing) => void
  onUpdateKeyframeTransition: (keyframeId: string, transitionSeconds: number) => void
  onAddFacialSegment: (segment: Omit<FacialTrackSegment, 'id' | 'expression'>) => void
  onDeleteFacialSegment: (segmentId: string) => void
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5] as const

const EASING_LABELS: Record<KeyframeEasing, string> = {
  smootherStep: 'Natural',
  anticipateSettle: 'Antecipação',
  easeInOut: 'EaseInOut',
  linear: 'Linear',
}

const TRACK_SPECS: { id: TimelineTrackId; label: string; color: string; dot: string }[] = [
  { id: 'arms', label: 'Braços e mãos', color: 'bg-cyan-500/15', dot: 'bg-cyan-400' },
  { id: 'fingers', label: 'Dedos', color: 'bg-emerald-500/15', dot: 'bg-emerald-400' },
  { id: 'face', label: 'Expressões faciais', color: 'bg-violet-500/15', dot: 'bg-violet-400' },
  { id: 'head', label: 'Cabeça e corpo', color: 'bg-amber-500/15', dot: 'bg-amber-400' },
]

export function TimelinePanel({
  clip,
  currentTime,
  isPlaying,
  speed,
  hasClipboardPose,
  selectedTrack,
  onSelectTrack,
  onSeek,
  onTogglePlay,
  onChangeSpeed,
  onToggleLoop,
  onChangeDuration,
  onRecordKeyframe,
  onCopyCurrentPose,
  onPastePose,
  onSelectKeyframe,
  onMoveKeyframe,
  onDuplicateKeyframe,
  onDeleteKeyframe,
  onUpdateKeyframeEasing,
  onUpdateKeyframeTransition,
  onAddFacialSegment,
  onDeleteFacialSegment,
}: TimelinePanelProps) {
  const duration = Math.max(0.5, clip.durationSeconds)
  const sortedKfs = sortKeyframes(clip.keyframes)
  const facialTracks = clip.facialTracks || []

  const [zoom, setZoom] = useState(1)
  const [draggingKfId, setDraggingKfId] = useState<string | null>(null)
  const trackAreaRef = useRef<HTMLDivElement | null>(null)

  const [showFaceForm, setShowFaceForm] = useState(false)
  const [faceLabel, setFaceLabel] = useState('Expressão sincronizada')
  const [faceStart, setFaceStart] = useState(0.2)
  const [faceEnd, setFaceEnd] = useState(1.6)
  const [faceBlend, setFaceBlend] = useState(0.25)
  const [faceNote, setFaceNote] = useState('')

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingKfId || !trackAreaRef.current) return
    const rect = trackAreaRef.current.getBoundingClientRect()
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const newTime = roundTime(pct * duration)
    onMoveKeyframe(draggingKfId, newTime)
    onSeek(newTime)
  }

  const playheadPct = Math.min(100, Math.max(0, (currentTime / duration) * 100))

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/85 p-4">
      {/* Barra superior da Timeline */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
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
            onClick={onToggleLoop}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              clip.loop
                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100'
                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Repeat className="h-3.5 w-3.5" />
            {clip.loop ? 'Loop' : '1x'}
          </button>

          <div className="flex items-center gap-1">
            {SPEED_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeSpeed(s)}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                  speed === s
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1 text-[11px] text-slate-300">
            Duração:
            <input
              type="number"
              min={0.5}
              max={60}
              step={0.5}
              value={clip.durationSeconds}
              onChange={(e) => {
                const val = parseFloat(e.target.value)
                if (!Number.isNaN(val) && val >= 0.5 && val <= 60) {
                  onChangeDuration(roundTime(val))
                }
              }}
              className="w-14 rounded-md border border-white/15 bg-slate-950 px-1.5 py-1 text-xs text-white"
            />
            s
          </label>
        </div>

        {/* Ferramentas de pose e zoom horizontal */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onCopyCurrentPose}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-200 hover:bg-white/10"
            title="Copiar pose atual (Ctrl+C)"
          >
            <ClipboardCopy className="h-3.5 w-3.5" /> Copiar pose
          </button>
          <button
            type="button"
            onClick={onPastePose}
            disabled={!hasClipboardPose}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-200 hover:bg-white/10 disabled:opacity-35"
            title="Colar pose no tempo atual (Ctrl+V)"
          >
            <ClipboardPaste className="h-3.5 w-3.5" /> Colar pose
          </button>

          <button
            type="button"
            onClick={() => {
              setFaceStart(roundTime(currentTime))
              setFaceEnd(roundTime(Math.min(duration, currentTime + 1.2)))
              setShowFaceForm((v) => !v)
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-violet-400/40 bg-violet-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-violet-100 hover:bg-violet-500/25"
          >
            <Smile className="h-3.5 w-3.5" /> + Faixa facial
          </button>

          <button
            type="button"
            onClick={onRecordKeyframe}
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/30"
          >
            <Plus className="h-3.5 w-3.5" /> Gravar ({currentTime.toFixed(2)}s)
          </button>

          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-950/70 px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
              className="p-1 text-slate-300 hover:text-white"
              title="Diminuir zoom da linha do tempo"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-[10px] text-cyan-200">{zoom.toFixed(1)}x</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(4, z + 0.5))}
              className="p-1 text-slate-300 hover:text-white"
              title="Aumentar zoom da linha do tempo"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Formulário inline de faixa facial */}
      {showFaceForm && (
        <div className="mb-3 space-y-2 rounded-xl border border-violet-400/30 bg-violet-500/10 p-3 text-xs">
          <p className="font-semibold text-violet-100">
            Sincronizar expressão facial atual na faixa de Expressões
          </p>
          <div className="grid gap-2 sm:grid-cols-4">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[11px] text-slate-300">Rótulo técnico</span>
              <input
                type="text"
                value={faceLabel}
                onChange={(e) => setFaceLabel(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-slate-950/80 px-2 py-1 text-xs text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-300">Início (s)</span>
              <input
                type="number"
                min={0}
                max={60}
                step={0.1}
                value={faceStart}
                onChange={(e) => setFaceStart(parseFloat(e.target.value) || 0)}
                className="w-full rounded-md border border-white/15 bg-slate-950/80 px-2 py-1 text-xs text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-300">Fim (s)</span>
              <input
                type="number"
                min={0.2}
                max={60}
                step={0.1}
                value={faceEnd}
                onChange={(e) => setFaceEnd(parseFloat(e.target.value) || 0.5)}
                className="w-full rounded-md border border-white/15 bg-slate-950/80 px-2 py-1 text-xs text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-300">Suavização (s)</span>
              <input
                type="number"
                min={0.05}
                max={1.5}
                step={0.05}
                value={faceBlend}
                onChange={(e) => setFaceBlend(parseFloat(e.target.value) || 0.25)}
                className="w-full rounded-md border border-white/15 bg-slate-950/80 px-2 py-1 text-xs text-white"
              />
            </label>
            <label className="space-y-1 sm:col-span-3">
              <span className="text-[11px] text-slate-300">
                Nota ENM (validação linguística futura)
              </span>
              <input
                type="text"
                value={faceNote}
                onChange={(e) => setFaceNote(e.target.value)}
                placeholder="Opcional — não decorativo"
                className="w-full rounded-md border border-white/15 bg-slate-950/80 px-2 py-1 text-xs text-white placeholder:text-slate-500"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowFaceForm(false)}
              className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onAddFacialSegment({
                  label: faceLabel.trim() || 'Expressão sincronizada',
                  startTime: faceStart,
                  endTime: faceEnd,
                  blendSeconds: faceBlend,
                  linguisticRoleNote: faceNote.trim(),
                })
                setShowFaceForm(false)
              }}
              className="rounded-md bg-violet-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-violet-400"
            >
              Adicionar faixa facial
            </button>
          </div>
        </div>
      )}

      {/* Área rolável horizontal com Zoom + 4 Faixas Separadas + Keyframes arrastáveis */}
      <div className="mb-3 overflow-x-auto rounded-xl border border-white/10 bg-slate-950/75 p-3">
        <div style={{ width: `${Math.max(100, zoom * 100)}%`, minWidth: '100%' }}>
          {/* Régua + Scrubber */}
          <div className="mb-2 flex items-center gap-3">
            <span className="w-28 shrink-0 font-mono text-[11px] text-cyan-200">
              {currentTime.toFixed(2)}s / {duration.toFixed(2)}s
            </span>
            <div className="relative flex-1">
              <input
                type="range"
                aria-label="Tempo atual da animação"
                min={0}
                max={duration}
                step={0.02}
                value={Math.min(currentTime, duration)}
                onChange={(e) => onSeek(parseFloat(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-400"
              />
            </div>
          </div>

          {/* 4 Faixas separadas */}
          <div
            ref={trackAreaRef}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={() => setDraggingKfId(null)}
            onPointerLeave={() => setDraggingKfId(null)}
            className="space-y-1.5 select-none"
          >
            {TRACK_SPECS.map((track) => {
              const active = selectedTrack === track.id
              return (
                <div
                  key={track.id}
                  className={`flex items-center gap-3 rounded-lg border px-2 py-1.5 transition ${
                    active
                      ? 'border-cyan-400/45 bg-white/[0.04]'
                      : 'border-white/5 bg-white/[0.01]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className={`w-28 shrink-0 truncate text-left text-[11px] font-medium ${
                      active ? 'text-cyan-200' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {track.label}
                  </button>

                  <div className={`relative h-5 flex-1 rounded ${track.color}`}>
                    {/* Linha do cursor atual */}
                    <span
                      style={{ left: `${playheadPct}%` }}
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-cyan-300/80"
                    />

                    {/* Keyframes arrastáveis nas faixas corporais */}
                    {track.id !== 'face' &&
                      sortedKfs.map((kf) => {
                        const pct = Math.min(100, Math.max(0, (kf.timeSeconds / duration) * 100))
                        return (
                          <button
                            key={`${track.id}-${kf.id}`}
                            type="button"
                            onPointerDown={(e) => {
                              e.stopPropagation()
                              setDraggingKfId(kf.id)
                              onSelectKeyframe(kf.id)
                            }}
                            style={{ left: `${pct}%` }}
                            title={`${kf.label} (${kf.timeSeconds.toFixed(2)}s) — arraste para mover`}
                            className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 cursor-grab rounded-[2px] ${track.dot} shadow active:cursor-grabbing`}
                          />
                        )
                      })}

                    {/* Faixas de expressões faciais */}
                    {track.id === 'face' &&
                      facialTracks.map((seg) => {
                        const leftPct = Math.min(100, Math.max(0, (seg.startTime / duration) * 100))
                        const widthPct = Math.max(
                          3,
                          Math.min(100 - leftPct, ((seg.endTime - seg.startTime) / duration) * 100),
                        )
                        return (
                          <span
                            key={seg.id}
                            title={`${seg.label} (${seg.startTime}s–${seg.endTime}s)`}
                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                            className="absolute inset-y-0.5 rounded bg-violet-400/80 px-1 text-[9px] leading-4 text-slate-950 font-semibold truncate"
                          >
                            {seg.label}
                          </span>
                        )
                      })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Lista compacta de keyframes com duplicação, Δt e curva */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Keyframes ({sortedKfs.length}) — clique para ir ou arraste acima
          </p>
          <ul className="max-h-[155px] space-y-1 overflow-y-auto pr-1">
            {sortedKfs.map((kf, idx) => {
              const isNear = Math.abs(kf.timeSeconds - currentTime) < 0.05
              const segDuration =
                idx > 0 ? roundTime(kf.timeSeconds - sortedKfs[idx - 1].timeSeconds) : null
              return (
                <li
                  key={kf.id}
                  className={`flex flex-wrap items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
                    isNear
                      ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                      : 'border-white/8 bg-white/[0.02] text-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectKeyframe(kf.id)}
                    className="flex items-center gap-1.5 text-left hover:text-cyan-200"
                  >
                    <span className="rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                      {kf.timeSeconds.toFixed(2)}s
                    </span>
                    <span className="max-w-[120px] truncate font-medium">{kf.label}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {segDuration !== null && (
                      <input
                        type="number"
                        min={0.15}
                        max={20}
                        step={0.1}
                        value={segDuration}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value)
                          if (!Number.isNaN(v) && v >= 0.15) {
                            onUpdateKeyframeTransition(kf.id, v)
                          }
                        }}
                        title="Duração da transição (Δt em segundos)"
                        className="w-11 rounded border border-white/10 bg-slate-950 px-1 py-0.5 font-mono text-[10px] text-cyan-200"
                      />
                    )}
                    <select
                      aria-label={`Curva da pose ${kf.label}`}
                      value={kf.easing}
                      onChange={(e) =>
                        onUpdateKeyframeEasing(kf.id, e.target.value as KeyframeEasing)
                      }
                      className="rounded border border-white/10 bg-slate-950 px-1 py-0.5 text-[10px] text-slate-300"
                    >
                      {(Object.keys(EASING_LABELS) as KeyframeEasing[]).map((ez) => (
                        <option key={ez} value={ez}>
                          {EASING_LABELS[ez]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDuplicateKeyframe(kf.id)}
                      className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-cyan-200"
                      title="Duplicar keyframe (+0.5s)"
                    >
                      <CopyPlus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteKeyframe(kf.id)}
                      disabled={sortedKfs.length <= 1}
                      className="rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 disabled:opacity-30"
                      title="Excluir keyframe"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Faixas faciais */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-violet-300">
            Faixas Faciais Sincronizadas ({facialTracks.length})
          </p>
          {facialTracks.length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/10 p-3 text-xs text-slate-400">
              Nenhuma faixa facial. Ajuste o rosto e clique em &ldquo;+ Faixa facial&rdquo;.
            </p>
          ) : (
            <ul className="max-h-[155px] space-y-1 overflow-y-auto pr-1">
              {facialTracks.map((seg) => (
                <li
                  key={seg.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 py-1.5 text-xs text-violet-100"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-mono text-[10px] text-violet-300">
                      {seg.startTime.toFixed(1)}s–{seg.endTime.toFixed(1)}s
                    </span>{' '}
                    <span className="font-medium">{seg.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteFacialSegment(seg.id)}
                    className="rounded p-1 text-violet-300 hover:bg-rose-500/20 hover:text-rose-200"
                    title="Excluir faixa facial"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
