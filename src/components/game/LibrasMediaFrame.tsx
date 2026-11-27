import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  BookMarked,
  Captions,
  ExternalLink,
  Gauge,
  Hand,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react'
import {
  isLibrasMediaApproved,
  isLibrasMediaConsultableOnly,
  type LibrasCurationStatus,
  type LibrasMediaAsset,
} from '@/types/game'
import type { AvatarAnimationClip } from '@/avatar/types'
import { LIBRAS_SIGN_REGISTRY, type LibrasSignId } from '@/avatar/library/registry'
import { loadLibrasSign } from '@/avatar/library/signLoader'
import { Badge } from '@/components/ui/badge'

const LibrasAvatar3D = lazy(() => import('@/components/game/LibrasAvatar3D'))
const EXPERIMENTAL_NOTICE = 'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE.'

function slugifyConcept(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function resolveExperimentalSignId(
  media: LibrasMediaAsset,
  conceptHint?: string,
): LibrasSignId | null {
  const candidates = [media.curation?.concept, conceptHint].filter(
    (v): v is string => Boolean(v && v.trim()),
  )

  for (const raw of candidates) {
    const slug = slugifyConcept(raw)
    if (!slug) continue

    const exact = LIBRAS_SIGN_REGISTRY.find(
      (entry) =>
        entry.availability === 'ready_experimental' &&
        (entry.id === slug || slugifyConcept(entry.concept) === slug),
    )
    if (exact) return exact.id

    // Match parcial controlado (ex.: "Átomos" -> "atomo", "Água (H2O)" -> "agua")
    const fuzzy = LIBRAS_SIGN_REGISTRY.find((entry) => {
      if (entry.availability !== 'ready_experimental') return false
      const entrySlug = slugifyConcept(entry.concept)
      return slug.startsWith(entrySlug) || entrySlug.startsWith(slug)
    })
    if (fuzzy) return fuzzy.id
  }

  return null
}

interface LibrasMediaFrameProps {
  media: LibrasMediaAsset
  conceptHint?: string
  defaultShowCaptions?: boolean
  compact?: boolean
}

const SPEED_OPTIONS = [0.75, 1, 1.25] as const

function isEmbedIframeUrl(url: string): boolean {
  return (
    url.includes('youtube-nocookie.com/embed/') ||
    url.includes('youtube.com/embed/') ||
    url.includes('player.vimeo.com/video/')
  )
}

function getCurationStatusBadge(status?: LibrasCurationStatus): string {
  switch (status) {
    case 'approved':
      return 'Sinal validado'
    case 'pending_linguistic_validation':
      return 'Consulta • Aguardando validação linguística'
    case 'pending_permission':
      return 'Demonstração em processo de curadoria • Aguardando autorização'
    case 'pending_research':
      return 'Demonstração em processo de curadoria • Em levantamento'
    case 'rejected':
      return 'Demonstração em processo de curadoria'
    default:
      return 'Demonstração em processo de curadoria'
  }
}

export function LibrasMediaFrame({
  media,
  conceptHint,
  defaultShowCaptions = true,
  compact = false,
}: LibrasMediaFrameProps) {
  const [showCaptions, setShowCaptions] = useState(defaultShowCaptions)
  const [speedIndex, setSpeedIndex] = useState<number>(1) // 1.0x
  const [isPlaying, setIsPlaying] = useState(false)
  const [avatarPlaying, setAvatarPlaying] = useState(true)
  const [avatarClip, setAvatarClip] = useState<AvatarAnimationClip | null>(null)
  const [avatarLoading, setAvatarLoading] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const approved = isLibrasMediaApproved(media)
  const consultableOnly = !approved && isLibrasMediaConsultableOnly(media)
  const activeUrl = media.curation?.videoUrl ?? media.url
  const canRenderVideo = (approved || consultableOnly) && Boolean(activeUrl)
  const isIframe = Boolean(activeUrl && isEmbedIframeUrl(activeUrl))
  const currentSpeed = SPEED_OPTIONS[speedIndex]

  const matchedSignId = useMemo(
    () => (canRenderVideo ? null : resolveExperimentalSignId(media, conceptHint)),
    [canRenderVideo, conceptHint, media],
  )
  const useExperimentalAvatar = !canRenderVideo && matchedSignId !== null

  useEffect(() => {
    if (!matchedSignId) {
      setAvatarClip(null)
      setAvatarLoading(false)
      return
    }
    let cancelled = false
    setAvatarLoading(true)
    loadLibrasSign(matchedSignId).then((res) => {
      if (cancelled) return
      if (res.ok) {
        setAvatarClip(res.clip)
        setAvatarPlaying(true)
      }
      setAvatarLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [matchedSignId])

  const curation = media.curation
  const institutionLabel = curation?.sourceInstitution ?? media.sourceReference
  const variationText = curation?.regionalVariation ?? media.regionalVariationNote

  const handleTogglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      void video.play()
    } else {
      video.pause()
    }
  }

  const handleReplay = () => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = 0
    void video.play()
  }

  const handleCycleSpeed = () => {
    const nextIdx = (speedIndex + 1) % SPEED_OPTIONS.length
    setSpeedIndex(nextIdx)
    if (videoRef.current) {
      videoRef.current.playbackRate = SPEED_OPTIONS[nextIdx]
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-violet-400/25 bg-[#071124]/90">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-violet-950/25 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Hand className="h-4 w-4 text-violet-300" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-violet-200">
            Demonstração em Libras
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {approved ? (
            <Badge variant="success" className="text-[11px]">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Sinal validado
            </Badge>
          ) : useExperimentalAvatar ? (
            <Badge variant="warning" className="text-[11px]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Avatar 3D • Estudo experimental
            </Badge>
          ) : (
            <Badge variant="warning" className="text-[11px]">
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              {getCurationStatusBadge(curation?.status)}
            </Badge>
          )}

          {useExperimentalAvatar && (
            <>
              <button
                type="button"
                onClick={() => setAvatarPlaying((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10 cursor-pointer"
                aria-label={avatarPlaying ? 'Pausar avatar 3D' : 'Reproduzir avatar 3D'}
              >
                {avatarPlaying ? (
                  <Pause className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                )}
                {avatarPlaying ? 'Pausar' : 'Reproduzir'}
              </button>

              <button
                type="button"
                onClick={handleCycleSpeed}
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 font-[var(--font-mono)] text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10 cursor-pointer"
                aria-label={`Velocidade do avatar ${currentSpeed}x. Clique para alternar.`}
              >
                <Gauge className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                {currentSpeed}x
              </button>
            </>
          )}

          {canRenderVideo && !isIframe && media.type === 'video' && (
            <>
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10 cursor-pointer"
                aria-label={isPlaying ? 'Pausar vídeo em Libras' : 'Reproduzir vídeo em Libras'}
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                )}
                {isPlaying ? 'Pausar' : 'Reproduzir'}
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10 cursor-pointer"
                aria-label="Repetir demonstração do sinal em Libras"
              >
                <RotateCcw className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                Repetir
              </button>

              <button
                type="button"
                onClick={handleCycleSpeed}
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 font-[var(--font-mono)] text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10 cursor-pointer"
                aria-label={`Velocidade de reprodução atual ${currentSpeed}x. Clique para alternar.`}
              >
                <Gauge className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                {currentSpeed}x
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowCaptions((prev) => !prev)}
            aria-pressed={showCaptions}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10 cursor-pointer"
          >
            <Captions className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            CC {showCaptions ? 'Ligada' : 'Oculta'}
          </button>
        </div>
      </div>

      {/* Aviso explícito quando o material é apenas de consulta (autorizado, mas ainda não validado linguisticamente) */}
      {consultableOnly && (
        <div
          role="note"
          className="flex items-start gap-2 border-b border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>
            <strong>Área de consulta (não validada linguisticamente):</strong> este vídeo
            possui autorização de exibição, mas ainda aguarda validação por especialista em
            Libras antes de ser utilizado como gabarito oficial do jogo.
          </span>
        </div>
      )}

      {/* Área principal de exibição */}
      <div
        className={
          useExperimentalAvatar
            ? compact
              ? 'relative h-[260px] w-full p-2 sm:h-[300px]'
              : 'relative h-[320px] w-full p-3 sm:h-[360px]'
            : compact
              ? 'relative flex min-h-[168px] flex-col items-center justify-center p-4'
              : 'relative flex aspect-video max-h-[360px] w-full flex-col items-center justify-center p-6'
        }
      >
        {canRenderVideo && activeUrl ? (
          isIframe ? (
            <iframe
              src={activeUrl}
              title={`Demonstração em Libras — ${curation?.concept ?? conceptHint ?? 'Química'}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full min-h-[240px] w-full rounded-xl border border-white/10 bg-black"
            />
          ) : media.type === 'video' ? (
            <video
              ref={videoRef}
              src={activeUrl}
              controls
              playsInline
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onLoadedMetadata={(e) => {
                e.currentTarget.playbackRate = currentSpeed
              }}
              className="h-full w-full rounded-xl bg-black object-contain"
              aria-label={`Demonstração em vídeo de sinal em Libras: ${media.caption}`}
            />
          ) : (
            <img
              src={activeUrl}
              alt={`Registro visual validado de sinal em Libras: ${media.caption}`}
              loading="lazy"
              className="h-full w-full rounded-xl object-contain"
            />
          )
        ) : useExperimentalAvatar ? (
          <div className="relative h-full w-full overflow-hidden rounded-xl">
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[#071124] text-xs text-slate-400">
                  Carregando avatar 3D...
                </div>
              }
            >
              <LibrasAvatar3D
                animationClip={avatarClip}
                isPlaying={avatarPlaying}
                speed={currentSpeed}
                smoothDamping={true}
                eyeTrackingEnabled={false}
                cameraPreset="waist-up"
                backgroundTone="light-neutral"
                badgeText={EXPERIMENTAL_NOTICE}
                className="h-full w-full"
              />
            </Suspense>
            {avatarLoading && (
              <div className="pointer-events-none absolute right-3 top-3 rounded-lg bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-cyan-200">
                Carregando sinal...
              </div>
            )}
          </div>
        ) : (
          <div className="flex max-w-xl flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/12 text-violet-300">
              <Hand className="h-7 w-7" aria-hidden="true" />
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-100 sm:text-base">
              Demonstração em processo de curadoria
            </p>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Ainda não há um vídeo com autorização de uso e validação linguística
              concluídas para este conceito. Por respeito à Língua Brasileira de Sinais, o
              QUIMILIBRAS não inventa sinais nem exibe gestos improvisados.
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {conceptHint && (
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-[var(--font-mono)] text-xs text-cyan-200">
                  Eixo: {conceptHint}
                </span>
              )}
              {curation && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 py-1 text-xs text-violet-200">
                  <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
                  {curation.linguisticValidation}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Legenda explicativa (CC), autoria, licença, variações regionais e fonte */}
      {showCaptions && (
        <div className="space-y-2 border-t border-white/10 bg-[#0B1730]/95 px-4 py-3 text-xs sm:text-sm">
          <p className="leading-relaxed text-slate-200">
            <span className="mr-1.5 font-semibold text-cyan-300">Legenda (CC):</span>
            {media.caption}
          </p>

          {variationText && (
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-300">
              <MapPin
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-300"
                aria-hidden="true"
              />
              <span>
                <strong className="text-violet-200">Variações regionais:</strong>{' '}
                {variationText}
              </span>
            </p>
          )}

          {media.linguisticContext && (
            <p className="text-xs leading-relaxed text-slate-300">
              <strong className="text-slate-200">Contexto linguístico:</strong>{' '}
              {media.linguisticContext}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/8 pt-2 text-xs text-slate-400">
            <span>
              <strong className="text-slate-300">Instituição:</strong> {institutionLabel}
            </span>

            {curation?.creator && (
              <span>
                <strong className="text-slate-300">Autoria:</strong> {curation.creator}
              </span>
            )}

            {curation?.license && (
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                Licença: {curation.license}
              </span>
            )}

            {curation?.validatedBy && (
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Validado por: {curation.validatedBy}
              </span>
            )}

            {media.sourceUrl && (
              <a
                href={media.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-cyan-300 underline-offset-2 hover:underline"
              >
                Fonte original
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
