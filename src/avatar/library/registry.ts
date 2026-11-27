export type LibrasSignId =
  | 'atomo'
  | 'molecula'
  | 'elemento-quimico'
  | 'ligacao-quimica'
  | 'substancia-pura'
  | 'agua'
  | 'tabela-periodica'
  | 'reacao-quimica'

export type SignAvailability = 'ready_experimental' | 'research_pending'

export type SignValidationLevel =
  | 'pending_linguistic_validation'
  | 'linguistically_validated'

export interface LibrasSignCatalogEntry {
  id: LibrasSignId
  clipId: string
  concept: string
  category: string
  availability: SignAvailability
  validationStatus: SignValidationLevel
  revision: string | null
  references: readonly string[]
  limitations: string
}

export const LIBRAS_SIGN_REGISTRY: readonly LibrasSignCatalogEntry[] = [
  {
    id: 'atomo',
    clipId: 'quimilibras-experimental-atomo-01',
    concept: 'Átomo',
    category: 'Estrutura da Matéria',
    availability: 'ready_experimental',
    validationStatus: 'pending_linguistic_validation',
    revision: 'rev7-smooth',
    references: [
      'Sousa & Silveira (2011), Química Nova na Escola, v. 33, n. 1, p. 44',
      'SinQui / TV INES (https://youtu.be/uW3w7jOu4zU, 00:11–00:13.2)',
      'Sinalário de Química — NTE Tube / UFSM (https://ntetube.nte.ufsm.br/v/1726584577, 02:27–02:30.5)',
    ],
    limitations:
      'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada na variante icônica orbital (Sousa & Silveira, 2011); aguarda validação humana por pessoa surda fluente e TILS.',
  },
  {
    id: 'molecula',
    clipId: 'quimilibras-experimental-molecula-01',
    concept: 'Molécula',
    category: 'Estrutura da Matéria',
    availability: 'ready_experimental',
    validationStatus: 'pending_linguistic_validation',
    revision: 'rev1-molecula',
    references: [
      'Sinalário de Química — NTE Tube / UFSM (https://ntetube.nte.ufsm.br/v/1726584577, trecho 02:21.8–02:24.8, CC BY-NC-SA 4.0)',
      'SinQui / INES — DEBASI / DIDAPS (https://debasi.ines.gov.br/sinqui-sinal%C3%A1rio-de-qu%C3%ADmica)',
      'Glossário Acadêmico de Química — IFSC Palhoça Bilíngue (Karina Raizer)',
      'Curadoria e Ficha Técnica B: docs/CURADORIA_MOLECULA.md',
    ],
    limitations:
      'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada em observação direta do vídeo da UFSM / NTE Tube (02:21.8–02:24.8, CC BY-NC-SA 4.0) registrada em docs/CURADORIA_MOLECULA.md; aguarda validação humana por pessoa surda fluente e TILS.',
  },
  {
    id: 'elemento-quimico',
    clipId: 'quimilibras-experimental-elemento-quimico-01',
    concept: 'Elemento químico',
    category: 'Classificação Periódica',
    availability: 'ready_experimental',
    validationStatus: 'pending_linguistic_validation',
    revision: 'rev1-elemento-quimico',
    references: [
      'SinQui / TV INES — Elemento Químico em Libras (https://youtu.be/xkwbcSiLyC0, trecho 00:17.0–00:18.6)',
      'SinQui / INES — Catálogo Oficial (https://debasi.ines.gov.br/sinqui-sinal%C3%A1rio-de-qu%C3%ADmica)',
      'Glossário Acadêmico de Química — IFSC Palhoça Bilíngue',
      'Curadoria e Ficha Técnica B: docs/CURADORIA_ELEMENTO_QUIMICO.md',
    ],
    limitations:
      'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada em observação direta do vídeo institucional SinQui / TV INES (00:17.0–00:18.6) registrada em docs/CURADORIA_ELEMENTO_QUIMICO.md; aguarda validação humana por pessoa surda fluente, TILS e especialista em Química.',
  },
  {
    id: 'ligacao-quimica',
    clipId: 'quimilibras-experimental-ligacao-quimica-01',
    concept: 'Ligação química',
    category: 'Ligações e Interações',
    availability: 'ready_experimental',
    validationStatus: 'pending_linguistic_validation',
    revision: 'rev1-ligacao-quimica',
    references: [
      'SinQui / TV INES — Ligação Covalente em Libras (https://youtu.be/cNsdfCymE2Q, trecho 00:18.7–00:20.2)',
      'SinQui / TV INES — Ligação Iônica em Libras (https://youtu.be/islHpEil2kc, trecho 00:16.3–00:17.5)',
      'SinQui / INES — Catálogo Oficial (https://debasi.ines.gov.br/sinqui-sinal%C3%A1rio-de-qu%C3%ADmica)',
      'Curadoria e Ficha Técnica B: docs/CURADORIA_LIGACAO_QUIMICA.md',
    ],
    limitations:
      'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada em observação direta do SinQui / TV INES (Ligação Covalente, 00:18.7–00:20.2, sem inicialização alfabética) registrada em docs/CURADORIA_LIGACAO_QUIMICA.md; aguarda validação humana por pessoa surda fluente, TILS e especialista em Química.',
  },
  {
    id: 'substancia-pura',
    clipId: 'quimilibras-experimental-substancia-pura-01',
    concept: 'Substância pura',
    category: 'Substâncias e Misturas',
    availability: 'ready_experimental',
    validationStatus: 'pending_linguistic_validation',
    revision: 'rev1-substancia-pura',
    references: [
      'Projeto Surdos — UFRJ / IBqM, [Glossário] - Substância (https://youtu.be/IOv8IGPIhrQ, trecho 00:05.90–00:07.55)',
      'SinQui / TV INES — Substância Simples em Libras (https://youtu.be/Vbjc9YA1wZw, trecho 00:16.95–00:18.15)',
      'Glossário Acadêmico de Química — IFSC Palhoça Bilíngue (Karina Raizer)',
      'Curadoria e Ficha Técnica B: docs/CURADORIA_SUBSTANCIA_PURA.md',
    ],
    limitations:
      'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada em observação direta do vídeo institucional Projeto Surdos — UFRJ (Substância, 00:05.90–00:07.55) registrada em docs/CURADORIA_SUBSTANCIA_PURA.md; aguarda validação humana por pessoa surda fluente, TILS e especialista em Química.',
  },
  {
    id: 'agua',
    clipId: 'quimilibras-experimental-agua-01',
    concept: 'Água',
    category: 'Substâncias e Misturas',
    availability: 'ready_experimental',
    validationStatus: 'pending_linguistic_validation',
    revision: 'rev2-agua',
    references: [
      'Dicionário Digital da Língua Brasileira de Sinais — INES (https://www.gov.br/ines)',
      'Capovilla, Raphael & Mauricio — Novo Deit-Libras (EDUSP, ISBN 978-85-314-1178-6)',
      'Glossário Letras-Libras — UFSC (https://www.glossario.libras.ufsc.br/)',
      'Sousa & Silveira (2011), Química Nova na Escola, v. 33, n. 1, p. 37–46',
    ],
    limitations:
      'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada na Ficha Técnica B (docs/CURADORIA_AGUA.md): unimanual, configuração em "L", polegar apoiado no queixo e oscilação do indicador (3x). Aguarda validação humana por pessoa surda fluente e TILS.',
  },
  {
    id: 'tabela-periodica',
    clipId: 'quimilibras-experimental-tabela-periodica-01',
    concept: 'Tabela periódica',
    category: 'Classificação Periódica',
    availability: 'ready_experimental',
    validationStatus: 'pending_linguistic_validation',
    revision: 'rev2-tabela-periodica',
    references: [
      'NEAPIE Linhares / SRE Linhares — SEDU-ES, Tabela Periódica - Glossário em Libras (https://youtu.be/_6KXg2RuFb8, trecho 00:00.70–00:04.20)',
      'QUÍMICA EM LIBRAS — #TabelaPeriódica (https://youtu.be/3GyARi-Mb0s)',
      'Glossário Acadêmico de Química — IFSC Palhoça Bilíngue',
      'Curadoria e Ficha Técnica B: docs/CURADORIA_TABELA_PERIODICA.md',
    ],
    limitations:
      'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada em observação direta do vídeo institucional NEAPIE / SRE Linhares (SEDU-ES, 00:00.70–00:04.20) registrada em docs/CURADORIA_TABELA_PERIODICA.md (composto TABELA + QUÍMICA); aguarda validação humana por pessoa surda fluente, TILS e especialista em Química.',
  },
  {
    id: 'reacao-quimica',
    clipId: 'quimilibras-experimental-reacao-quimica-01',
    concept: 'Reação química',
    category: 'Transformações Químicas',
    availability: 'ready_experimental',
    validationStatus: 'pending_linguistic_validation',
    revision: 'rev1-reacao-quimica',
    references: [
      'SinQui / TV INES — Reação química em Libras (https://youtu.be/ETtyAPtwfCA, trecho 00:18.5–00:20.5)',
      'SinQui / INES — Catálogo Oficial (https://debasi.ines.gov.br/sinqui-sinal%C3%A1rio-de-qu%C3%ADmica)',
      'Glossário Acadêmico de Química — IFSC Palhoça Bilíngue',
      'Curadoria e Ficha Técnica B: docs/CURADORIA_REACAO_QUIMICA.md',
    ],
    limitations:
      'REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE. Baseada em observação direta do vídeo institucional SinQui / TV INES (00:18.5–00:20.5, com espelhamento de dominância para avatar destro) registrada em docs/CURADORIA_REACAO_QUIMICA.md; aguarda validação humana por pessoa surda fluente, TILS e especialista em Química.',
  },
] as const

export function getSignCatalogEntry(signId: string): LibrasSignCatalogEntry | undefined {
  return LIBRAS_SIGN_REGISTRY.find((entry) => entry.id === signId)
}

export function getSignCatalogEntryByClipId(clipId: string): LibrasSignCatalogEntry | undefined {
  return LIBRAS_SIGN_REGISTRY.find((entry) => entry.clipId === clipId)
}
