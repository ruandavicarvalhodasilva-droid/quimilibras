import type { AvatarAnimationClip } from '../types'
import { parseAndValidateAnimationJson } from '../animationIO'
import {
  getSignCatalogEntry,
  type LibrasSignCatalogEntry,
  type LibrasSignId,
} from './registry'

const signClipCache = new Map<string, AvatarAnimationClip>()

type SignJsonImporter = () => Promise<{ default: unknown }>

/**
 * Mapa de importadores dinâmicos sob demanda (code-splitting por sinal).
 * Apenas sinais com `availability === 'ready_experimental'` possuem arquivo JSON associado.
 */
const SIGN_JSON_IMPORTERS: Partial<Record<LibrasSignId, SignJsonImporter>> = {
  atomo: () => import('./signs/atomo.json'),
  molecula: () => import('./signs/molecula.json'),
  'elemento-quimico': () => import('./signs/elemento-quimico.json'),
  'ligacao-quimica': () => import('./signs/ligacao-quimica.json'),
  'substancia-pura': () => import('./signs/substancia-pura.json'),
  agua: () => import('./signs/agua.json'),
  'tabela-periodica': () => import('./signs/tabela-periodica.json'),
  'reacao-quimica': () => import('./signs/reacao-quimica.json'),
}

export type LoadLibrasSignResult =
  | {
      ok: true
      entry: LibrasSignCatalogEntry
      clip: AvatarAnimationClip
      fromCache: boolean
    }
  | {
      ok: false
      entry?: LibrasSignCatalogEntry
      reason: string
    }

/**
 * Carrega dinamicamente sob demanda o clipe de animação 3D de um sinal do catálogo,
 * validando/sanitizando via `parseAndValidateAnimationJson` e mantendo cache leve em memória.
 */
export async function loadLibrasSign(signId: string): Promise<LoadLibrasSignResult> {
  const entry = getSignCatalogEntry(signId)
  if (!entry) {
    return {
      ok: false,
      reason: `Conceito "${signId}" não encontrado no catálogo de sinais.`,
    }
  }

  if (entry.availability !== 'ready_experimental') {
    return {
      ok: false,
      entry,
      reason: `${entry.concept}: curadoria/documentação em andamento (${entry.limitations})`,
    }
  }

  const cached = signClipCache.get(entry.id)
  if (cached) {
    return {
      ok: true,
      entry,
      clip: cached,
      fromCache: true,
    }
  }

  const importer = SIGN_JSON_IMPORTERS[entry.id]
  if (!importer) {
    return {
      ok: false,
      entry,
      reason: `Arquivo de animação para "${entry.concept}" ainda não registrado no carregador.`,
    }
  }

  try {
    const mod = await importer()
    const rawPayload = mod.default ?? mod
    const parsed = parseAndValidateAnimationJson(JSON.stringify(rawPayload))
    if (!parsed.ok) {
      return {
        ok: false,
        entry,
        reason: parsed.error,
      }
    }

    const rawId =
      rawPayload &&
      typeof rawPayload === 'object' &&
      'id' in rawPayload &&
      typeof (rawPayload as { id?: unknown }).id === 'string'
        ? (rawPayload as { id: string }).id
        : entry.clipId

    const clip: AvatarAnimationClip = {
      ...parsed.clip,
      id: rawId,
    }

    signClipCache.set(entry.id, clip)
    return {
      ok: true,
      entry,
      clip,
      fromCache: false,
    }
  } catch {
    return {
      ok: false,
      entry,
      reason: `Falha ao carregar o chunk JSON do sinal "${entry.concept}".`,
    }
  }
}

export function getCachedLibrasSign(signId: string): AvatarAnimationClip | undefined {
  return signClipCache.get(signId)
}

export function clearLibrasSignCache(): void {
  signClipCache.clear()
}
