import { LIBRAS_SIGN_REGISTRY, type LibrasSignId } from './registry'

/**
 * Dicas acessíveis em linguagem cotidiana para públicos fora da Química
 * (ex.: estudantes de Letras/Português), sem revelar o nome do conceito.
 */
export const SIGN_HINTS: Record<LibrasSignId, string> = {
  atomo:
    "É o menor 'tijolinho' básico que forma toda a matéria ao nosso redor, com núcleo e elétrons girando em volta.",
  agua: 'Líquido essencial à vida (H₂O), presente na chuva, nos rios e no nosso corpo.',
  molecula:
    'Surge quando dois ou mais átomos se juntam e formam um grupo unido, como o oxigênio que respiramos.',
  'ligacao-quimica': "É a 'cola' ou força que mantém os átomos presos uns aos outros.",
  'tabela-periodica':
    'É o grande quadro organizado em linhas e colunas que reúne todos os elementos conhecidos.',
  'reacao-quimica':
    'Acontece quando substâncias se transformam em outras novas — como o ferro enferrujando ou um bolo assando.',
  'elemento-quimico':
    'É um tipo específico de átomo com identidade própria, como o Ouro, o Ferro ou o Oxigênio.',
  'substancia-pura':
    'É um material formado por um único tipo de componente, sem mistura com outras coisas.',
}

const SIGN_ALIASES: Record<string, LibrasSignId> = {
  atomo: 'atomo',
  atomos: 'atomo',
  molecula: 'molecula',
  moleculas: 'molecula',
  agua: 'agua',
  'agua-h2o': 'agua',
  'ligacao-quimica': 'ligacao-quimica',
  'ligacoes-quimicas': 'ligacao-quimica',
  ligacao: 'ligacao-quimica',
  ligacoes: 'ligacao-quimica',
  'tabela-periodica': 'tabela-periodica',
  'reacao-quimica': 'reacao-quimica',
  'reacoes-quimicas': 'reacao-quimica',
  reacao: 'reacao-quimica',
  reacoes: 'reacao-quimica',
  'elemento-quimico': 'elemento-quimico',
  'elementos-quimicos': 'elemento-quimico',
  elemento: 'elemento-quimico',
  elementos: 'elemento-quimico',
  'substancia-pura': 'substancia-pura',
  'substancias-puras': 'substancia-pura',
  substancia: 'substancia-pura',
  substancias: 'substancia-pura',
}

export function slugifyConceptText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Resolve o `signId` experimental disponível no catálogo 3D a partir de múltiplos textos
 * candidatos (conceito, curadoria, eixo/tópico no plural/singular ou alternativa correta).
 */
export function resolveExperimentalSignIdFromTexts(
  ...candidates: (string | null | undefined)[]
): LibrasSignId | null {
  const readyIds = new Set<LibrasSignId>(
    LIBRAS_SIGN_REGISTRY.filter((e) => e.availability === 'ready_experimental').map((e) => e.id),
  )

  for (const raw of candidates) {
    if (!raw || !raw.trim()) continue
    const slug = slugifyConceptText(raw)
    if (!slug) continue

    const directAlias = SIGN_ALIASES[slug]
    if (directAlias && readyIds.has(directAlias)) {
      return directAlias
    }

    const exact = LIBRAS_SIGN_REGISTRY.find(
      (entry) =>
        readyIds.has(entry.id) &&
        (entry.id === slug || slugifyConceptText(entry.concept) === slug),
    )
    if (exact) return exact.id

    // Match por prefixo/inclusão para variantes como "Água (H₂O)" ou "Tabela Periódica dos Elementos"
    for (const [alias, id] of Object.entries(SIGN_ALIASES)) {
      if (!readyIds.has(id)) continue
      if (alias.length >= 4 && (slug === alias || slug.startsWith(`${alias}-`) || slug.endsWith(`-${alias}`))) {
        return id
      }
    }
  }

  return null
}
