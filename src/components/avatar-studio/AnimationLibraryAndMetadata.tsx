import { useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  FilePlus2,
  FolderOpen,
  Pencil,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'
import type {
  AvatarAnimationClip,
  LibrasAnimationMetadata,
  LibrasValidationStatus,
} from '@/avatar/types'

interface AnimationLibraryAndMetadataProps {
  clip: AvatarAnimationClip
  savedClips: AvatarAnimationClip[]
  feedbackMessage: string | null
  onChangeName: (name: string) => void
  onChangeDescription: (description: string) => void
  onChangeCategory: (category: string) => void
  onChangeCollection: (collection: string) => void
  onChangeMetadata: (patch: Partial<LibrasAnimationMetadata>) => void
  onNewClip: () => void
  onSaveClip: () => void
  onLoadClip: (id: string) => void
  onRenameSavedClip: (id: string, newName: string) => void
  onDuplicateClip: (id: string) => void
  onDeleteClip: (id: string) => void
  onExportJson: (targetClip?: AvatarAnimationClip) => void
  onImportBatchFiles: (files: FileList) => void
}

const STATUS_LABELS: Record<LibrasValidationStatus, string> = {
  technical_draft: 'Rascunho técnico',
  pending_linguistic_validation: 'Aguardando validação',
  validated: 'Validado em Libras',
  rejected: 'Em revisão',
}

const STATUS_BADGE_CLASS: Record<LibrasValidationStatus, string> = {
  technical_draft: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  pending_linguistic_validation: 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200',
  validated: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  rejected: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
}

function formatDatePt(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    })
  } catch {
    return ''
  }
}

export function AnimationLibraryAndMetadata({
  clip,
  savedClips,
  feedbackMessage,
  onChangeName,
  onChangeDescription,
  onChangeCategory,
  onChangeCollection,
  onChangeMetadata,
  onNewClip,
  onSaveClip,
  onLoadClip,
  onRenameSavedClip,
  onDuplicateClip,
  onDeleteClip,
  onExportJson,
  onImportBatchFiles,
}: AnimationLibraryAndMetadataProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [showMetadata, setShowMetadata] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | LibrasValidationStatus>('all')
  const [collectionFilter, setCollectionFilter] = useState<string>('all')
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')

  const collections = useMemo(() => {
    const set = new Set<string>()
    for (const item of savedClips) {
      if (item.collection?.trim()) set.add(item.collection.trim())
    }
    return Array.from(set).sort()
  }, [savedClips])

  const filteredClips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return savedClips.filter((item) => {
      if (statusFilter !== 'all' && item.metadata.validationStatus !== statusFilter) {
        return false
      }
      if (
        collectionFilter !== 'all' &&
        (item.collection || 'Sem coleção') !== collectionFilter
      ) {
        return false
      }
      if (q) {
        const hay = `${item.name} ${item.description} ${item.category || ''} ${item.collection || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [savedClips, searchQuery, statusFilter, collectionFilter])

  const previewClip = savedClips.find((c) => c.id === previewId) ?? null

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <FolderOpen className="h-4 w-4 text-cyan-300" />
            Biblioteca de Animações
          </h2>
          <button
            type="button"
            onClick={onNewClip}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <FilePlus2 className="h-3.5 w-3.5" /> Nova
          </button>
        </div>

        {/* Campos do rascunho atual */}
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          <label className="space-y-1 sm:col-span-2">
            <span className="text-[11px] text-slate-400">Nome da animação</span>
            <input
              type="text"
              value={clip.name}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder="Ex.: Teste de articulação 1"
              className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="text-[11px] text-slate-400">Descrição técnica</span>
            <input
              type="text"
              value={clip.description}
              onChange={(e) => onChangeDescription(e.target.value)}
              placeholder="Observação técnica do movimento"
              className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-400">Categoria</span>
            <input
              type="text"
              value={clip.category || ''}
              onChange={(e) => onChangeCategory(e.target.value)}
              placeholder="Ex.: Testes de Mãos"
              className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-400">Coleção / Pasta</span>
            <input
              type="text"
              value={clip.collection || ''}
              onChange={(e) => onChangeCollection(e.target.value)}
              placeholder="Ex.: Laboratório"
              className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
        </div>

        {/* Salvar / Exportar / Importar em lote */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onSaveClip}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
          >
            <Save className="h-3.5 w-3.5" /> Salvar
          </button>
          <button
            type="button"
            onClick={() => onExportJson()}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
          >
            <Download className="h-3.5 w-3.5" /> Exportar
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            title="Importar um ou vários arquivos JSON em lote"
          >
            <Upload className="h-3.5 w-3.5" /> Importar
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="application/json,.json"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onImportBatchFiles(e.target.files)
              }
              e.target.value = ''
            }}
            className="hidden"
          />
        </div>

        {feedbackMessage && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100"
          >
            {feedbackMessage}
          </p>
        )}

        {/* Busca e filtros */}
        {savedClips.length > 0 && (
          <div className="mt-4 space-y-2.5">
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="relative sm:col-span-3">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  aria-label="Buscar animação por nome"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nome, categoria ou coleção..."
                  className="w-full rounded-lg border border-white/12 bg-slate-950/80 py-1.5 pl-8 pr-2.5 text-xs text-white placeholder:text-slate-500"
                />
              </div>

              <select
                aria-label="Filtrar por status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | LibrasValidationStatus)
                }
                className="rounded-lg border border-white/12 bg-slate-950/80 px-2 py-1 text-[11px] text-slate-200 sm:col-span-2"
              >
                <option value="all">Todos os status</option>
                {(Object.keys(STATUS_LABELS) as LibrasValidationStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por coleção"
                value={collectionFilter}
                onChange={(e) => setCollectionFilter(e.target.value)}
                className="rounded-lg border border-white/12 bg-slate-950/80 px-2 py-1 text-[11px] text-slate-200"
              >
                <option value="all">Todas coleções</option>
                {collections.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>

            {/* Pré-visualização antes de abrir */}
            {previewClip && (
              <div className="rounded-xl border border-cyan-400/40 bg-slate-950/90 p-3 text-xs">
                <div className="flex items-start gap-3">
                  {previewClip.thumbnailDataUrl ? (
                    <img
                      src={previewClip.thumbnailDataUrl}
                      alt={`Prévia de ${previewClip.name}`}
                      className="h-20 w-24 rounded-lg border border-white/10 object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-24 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-500">
                      Sem miniatura
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold text-white">{previewClip.name}</p>
                    {(previewClip.name.includes('ESTUDO EXPERIMENTAL') ||
                      previewClip.category === 'Estudos Experimentais') && (
                      <p className="inline-block rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                        REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE.
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400">
                      {previewClip.description || 'Sem descrição técnica.'}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {previewClip.category || 'Geral'} • {previewClip.collection || 'Sem coleção'} •{' '}
                      {previewClip.durationSeconds}s • {previewClip.keyframes.length} poses
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadClip(previewClip.id)
                          setPreviewId(null)
                        }}
                        className="rounded-md bg-cyan-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950"
                      >
                        Abrir no Estúdio
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewId(null)}
                        className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-slate-300"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Lista filtrada */}
            <ul className="max-h-[240px] space-y-2 overflow-y-auto pr-1">
              {filteredClips.map((item) => {
                const active = item.id === clip.id
                const st = item.metadata.validationStatus
                return (
                  <li
                    key={item.id}
                    className={`flex gap-2 rounded-xl border p-2 text-xs transition ${
                      active
                        ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                        : 'border-white/8 bg-white/[0.03] text-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewId(item.id)}
                      className="h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-slate-950"
                      title="Pré-visualizar antes de abrir"
                    >
                      {item.thumbnailDataUrl ? (
                        <img
                          src={item.thumbnailDataUrl}
                          alt={`Miniatura ${item.name}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[10px] text-slate-500">
                          3D
                        </span>
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      {renamingId === item.id ? (
                        <div className="flex gap-1">
                          <input
                            type="text"
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            className="w-full rounded border border-cyan-400/50 bg-slate-950 px-1.5 py-0.5 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (renameDraft.trim()) {
                                onRenameSavedClip(item.id, renameDraft.trim())
                              }
                              setRenamingId(null)
                            }}
                            className="rounded bg-cyan-500 px-2 py-0.5 text-[10px] font-semibold text-slate-950"
                          >
                            OK
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() => onLoadClip(item.id)}
                            className="truncate text-left font-semibold text-white hover:text-cyan-200"
                          >
                            {item.name}
                          </button>
                          <span
                            className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] ${STATUS_BADGE_CLASS[st]}`}
                          >
                            {item.name.includes('ESTUDO EXPERIMENTAL')
                              ? 'Experimental — Não validada'
                              : STATUS_LABELS[st]}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-400">
                        <span>
                          {item.durationSeconds.toFixed(1)}s • {formatDatePt(item.createdAt)}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => setPreviewId(item.id)}
                            className="rounded p-1 text-slate-300 hover:bg-white/10"
                            title="Pré-visualizar"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingId(item.id)
                              setRenameDraft(item.name)
                            }}
                            className="rounded p-1 text-slate-300 hover:bg-white/10"
                            title="Renomear"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateClip(item.id)}
                            className="rounded p-1 text-slate-300 hover:bg-white/10"
                            title="Duplicar animação"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onExportJson(item)}
                            className="rounded p-1 text-slate-300 hover:bg-white/10"
                            title="Exportar JSON"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteClip(item.id)
                                setConfirmDeleteId(null)
                              }}
                              className="rounded bg-rose-500/80 px-1.5 py-0.5 text-[10px] font-semibold text-white"
                            >
                              Confirmar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                              title="Excluir animação"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Metadados preparados para futura validação em Libras */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-4">
        <button
          type="button"
          onClick={() => setShowMetadata((v) => !v)}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-amber-300" />
            Metadados para Futura Validação em Libras
          </span>
          {showMetadata ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showMetadata && (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-[11px] text-slate-300">Conceito químico</span>
              <input
                type="text"
                value={clip.metadata.chemicalConcept}
                onChange={(e) => onChangeMetadata({ chemicalConcept: e.target.value })}
                placeholder="Vazio até validação"
                className="w-full rounded-lg border border-white/12 bg-slate-950/80 px-2 py-1.5 text-xs text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-300">Status de validação</span>
              <select
                value={clip.metadata.validationStatus}
                onChange={(e) =>
                  onChangeMetadata({
                    validationStatus: e.target.value as LibrasValidationStatus,
                  })
                }
                className="w-full rounded-lg border border-white/12 bg-slate-950/80 px-2 py-1.5 text-xs text-white"
              >
                {(Object.keys(STATUS_LABELS) as LibrasValidationStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[11px] text-slate-300">Descrição do sinal</span>
              <textarea
                rows={2}
                value={clip.metadata.signDescription}
                onChange={(e) => onChangeMetadata({ signDescription: e.target.value })}
                placeholder="Preencher apenas com validação de profissional de Libras"
                className="w-full rounded-lg border border-white/12 bg-slate-950/80 px-2 py-1.5 text-xs text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-300">Fonte de referência</span>
              <input
                type="text"
                value={clip.metadata.referenceSource}
                onChange={(e) => onChangeMetadata({ referenceSource: e.target.value })}
                placeholder="Ex.: INES SinQui / IFPB / UFSC"
                className="w-full rounded-lg border border-white/12 bg-slate-950/80 px-2 py-1.5 text-xs text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-300">Validador linguístico</span>
              <input
                type="text"
                value={clip.metadata.linguisticValidator}
                onChange={(e) => onChangeMetadata({ linguisticValidator: e.target.value })}
                placeholder="Nome do TILS ou pessoa surda"
                className="w-full rounded-lg border border-white/12 bg-slate-950/80 px-2 py-1.5 text-xs text-white"
              />
            </label>
          </div>
        )}
      </section>
    </div>
  )
}
