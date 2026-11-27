import { useMemo, useState } from 'react'
import { ArrowLeftRight, Columns2, Copy, X } from 'lucide-react'
import type { AvatarAnimationClip, AvatarPose } from '@/avatar/types'
import { interpolatePose } from '@/avatar/poses'
import { computePoseDiff, copyPoseSection, type CopySection } from '@/avatar/poseDiff'

interface PoseComparePanelProps {
  clip: AvatarAnimationClip
  onPreviewPose: (pose: AvatarPose) => void
  onApplyCopiedPose: (targetKeyframeId: string, updatedPose: AvatarPose) => void
  onClose: () => void
}

const SECTION_LABELS: Record<CopySection, string> = {
  all: 'Pose completa',
  arms: 'Braços e mãos',
  fingers: 'Dedos',
  face: 'Expressão facial',
  head: 'Cabeça',
}

export function PoseComparePanel({
  clip,
  onPreviewPose,
  onApplyCopiedPose,
  onClose,
}: PoseComparePanelProps) {
  const kfs = clip.keyframes
  const [idA, setIdA] = useState<string>(kfs[0]?.id ?? '')
  const [idB, setIdB] = useState<string>(kfs[kfs.length - 1]?.id ?? kfs[0]?.id ?? '')
  const [activePreview, setActivePreview] = useState<'A' | 'B' | 'blend'>('A')
  const [blendRatio, setBlendRatio] = useState(0.5)
  const [copySection, setCopySection] = useState<CopySection>('all')

  const kfA = kfs.find((k) => k.id === idA) ?? kfs[0]
  const kfB = kfs.find((k) => k.id === idB) ?? kfs[kfs.length - 1] ?? kfs[0]

  const diffs = useMemo(() => {
    if (!kfA || !kfB) return []
    return computePoseDiff(kfA.pose, kfB.pose)
  }, [kfA, kfB])

  if (!kfA || !kfB) return null

  const selectPreview = (mode: 'A' | 'B' | 'blend', ratio = blendRatio) => {
    setActivePreview(mode)
    if (mode === 'A') onPreviewPose(kfA.pose)
    else if (mode === 'B') onPreviewPose(kfB.pose)
    else onPreviewPose(interpolatePose(kfA.pose, kfB.pose, ratio, 'smootherStep'))
  }

  return (
    <section className="rounded-2xl border border-cyan-400/35 bg-slate-900/90 p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Columns2 className="h-4 w-4 text-cyan-300" />
          Comparação de Poses (Lado a Lado)
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-white/10 p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          title="Fechar comparação"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Seletores Pose A vs Pose B */}
      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-cyan-200">
              Pose A (Inicial / Referência)
            </span>
            <select
              value={kfA.id}
              onChange={(e) => {
                setIdA(e.target.value)
                const found = kfs.find((k) => k.id === e.target.value)
                if (found) {
                  setActivePreview('A')
                  onPreviewPose(found.pose)
                }
              }}
              className="w-full rounded-lg border border-white/15 bg-slate-950 px-2 py-1.5 text-xs text-white"
            >
              {kfs.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.timeSeconds.toFixed(2)}s — {k.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => selectPreview('A')}
            className={`mt-2 w-full rounded-lg border py-1.5 text-xs font-medium transition ${
              activePreview === 'A'
                ? 'border-cyan-400 bg-cyan-500/25 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Visualizar Pose A no Avatar
          </button>
        </div>

        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-amber-200">
              Pose B (Final / Destino)
            </span>
            <select
              value={kfB.id}
              onChange={(e) => {
                setIdB(e.target.value)
                const found = kfs.find((k) => k.id === e.target.value)
                if (found) {
                  setActivePreview('B')
                  onPreviewPose(found.pose)
                }
              }}
              className="w-full rounded-lg border border-white/15 bg-slate-950 px-2 py-1.5 text-xs text-white"
            >
              {kfs.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.timeSeconds.toFixed(2)}s — {k.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => selectPreview('B')}
            className={`mt-2 w-full rounded-lg border py-1.5 text-xs font-medium transition ${
              activePreview === 'B'
                ? 'border-amber-400 bg-amber-500/25 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Visualizar Pose B no Avatar
          </button>
        </div>
      </div>

      {/* Slider de mistura A <-> B */}
      <div className="mb-3 rounded-xl border border-white/8 bg-slate-950/60 p-3">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="text-slate-300">Alternar / misturar transição A ↔ B</span>
          <span className="font-mono text-cyan-200">{Math.round(blendRatio * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={blendRatio}
          onChange={(e) => {
            const r = parseFloat(e.target.value)
            setBlendRatio(r)
            selectPreview('blend', r)
          }}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-cyan-400"
        />
      </div>

      {/* Cópia seletiva entre poses */}
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-white/8 bg-white/[0.02] p-2.5 text-xs">
        <select
          aria-label="Seção a copiar entre poses"
          value={copySection}
          onChange={(e) => setCopySection(e.target.value as CopySection)}
          className="rounded-lg border border-white/15 bg-slate-950 px-2 py-1 text-xs text-slate-200"
        >
          {(Object.keys(SECTION_LABELS) as CopySection[]).map((sec) => (
            <option key={sec} value={sec}>
              {SECTION_LABELS[sec]}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() =>
            onApplyCopiedPose(kfB.id, copyPoseSection(kfA.pose, kfB.pose, copySection))
          }
          className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-100 hover:bg-cyan-500/25"
        >
          <Copy className="h-3 w-3" /> Copiar A → B
        </button>

        <button
          type="button"
          onClick={() =>
            onApplyCopiedPose(kfA.id, copyPoseSection(kfB.pose, kfA.pose, copySection))
          }
          className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-100 hover:bg-amber-500/25"
        >
          <ArrowLeftRight className="h-3 w-3" /> Copiar B → A
        </button>
      </div>

      {/* Tabela de diferenças detectadas */}
      <div>
        <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          Diferenças de articulação detectadas ({diffs.length})
        </p>
        {diffs.length === 0 ? (
          <p className="rounded-lg border border-dashed border-white/10 p-3 text-center text-xs text-slate-400">
            As duas poses são equivalentes (nenhuma diferença significativa).
          </p>
        ) : (
          <div className="max-h-[170px] overflow-y-auto rounded-lg border border-white/8">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-950/80 text-slate-400">
                <tr>
                  <th className="px-2.5 py-1.5">Articulação / Expressão</th>
                  <th className="px-2.5 py-1.5 text-cyan-300">Pose A</th>
                  <th className="px-2.5 py-1.5 text-amber-300">Pose B</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {diffs.map((d) => (
                  <tr key={`${d.category}-${d.label}`}>
                    <td className="px-2.5 py-1.5 font-medium">{d.label}</td>
                    <td className="px-2.5 py-1.5 font-mono text-cyan-200">{d.summaryA}</td>
                    <td className="px-2.5 py-1.5 font-mono text-amber-200">{d.summaryB}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
