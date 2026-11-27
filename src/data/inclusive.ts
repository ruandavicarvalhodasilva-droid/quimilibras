import type { InclusiveRound } from '@/types/game'

/**
 * CONEXÃO INCLUSIVA (REVISÃO ETAPA 5):
 * - As ilustrações vetoriais em SVG representam exclusivamente estruturas químicas
 *   e diagramas científicos — nunca substituem nem simulam sinais em Libras.
 * - Cada associação mantém um campo `librasMedia` separado, com status transparente
 *   `pending_validation` e referência institucional para curadoria.
 */
export const INCLUSIVE_ROUNDS: InclusiveRound[] = [
  {
    id: 'inc-round-1',
    title: 'Rodada 1 — Fundamentos da Matéria',
    subtitle:
      'Associe cada conceito químico e sua representação científica à definição correspondente.',
    difficulty: 'facil',
    pairs: [
      {
        id: 'inc-1-atom',
        concept: 'Átomo',
        visualId: 'atom',
        formulaOrTag: 'Núcleo + Eletrosfera',
        matchLabel: 'Unidade básica dos elementos',
        matchDetail:
          'Composto por prótons e nêutrons no núcleo e elétrons na eletrosfera.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'documented_in_glossary',
          caption: 'Sinal-termo de Átomo — espaço reservado para vídeo validado.',
          sourceReference: 'INES — SinQui / IFPB — LibrasQuim (mídia pendente)',
          regionalVariationNote:
            'Sinal-termo presente em glossários acadêmicos; verificar variação regional com intérprete.',
          validationNote: 'Vincular /media/libras/atomo.mp4 quando validado.',
        },
        explanation:
          'O átomo é a unidade fundamental que identifica um elemento químico por meio de seu número de prótons (Z).',
      },
      {
        id: 'inc-1-water',
        concept: 'Água',
        visualId: 'water',
        formulaOrTag: 'H₂O',
        matchLabel: 'Molécula covalente polar (104,5°)',
        matchDetail:
          'Dois átomos de hidrogênio ligados a um átomo de oxigênio em geometria angular.',
        librasMedia: {
          status: 'pending_validation',
          type: 'image',
          url: null,
          signDocumentationStatus: 'documented_in_glossary',
          caption: 'Sinal de Água (H₂O) — espaço reservado para mídia validada.',
          sourceReference: 'Glossário Letras-Libras UFSC / INES (mídia pendente)',
          regionalVariationNote:
            'Sinal lexical consolidado na Libras com variações regionais; diferenciar uso cotidiano e contexto químico.',
          validationNote: 'Vincular /media/libras/agua.webp quando validado.',
        },
        explanation:
          'A geometria angular e a diferença de eletronegatividade tornam a molécula de H₂O fortemente polar.',
      },
      {
        id: 'inc-1-o2',
        concept: 'Gás Oxigênio',
        visualId: 'o2',
        formulaOrTag: 'O₂',
        matchLabel: 'Substância simples diatômica',
        matchDetail:
          'Formada exclusivamente por dois átomos do elemento oxigênio unidos por ligação dupla.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'regional_or_contextual',
          caption: 'Sinal-termo de Oxigênio (O₂) — espaço reservado para vídeo validado.',
          sourceReference: 'Sinalários de Química (INES / UFSC / IFPB — mídia pendente)',
          regionalVariationNote:
            'Elementos e gases podem apresentar sinal-termo próprio ou uso contextual com símbolo químico O₂.',
          validationNote: 'Vincular /media/libras/oxigenio.mp4 quando validado.',
        },
        explanation:
          'Como possui átomos de apenas um elemento químico, o O₂ é classificado como substância simples.',
      },
      {
        id: 'inc-1-h',
        concept: 'Hidrogênio',
        visualId: 'element-h',
        formulaOrTag: 'Z = 1 • H',
        matchLabel: 'Elemento de menor número atômico',
        matchDetail: 'Primeiro elemento da Tabela Periódica, com 1 próton no núcleo.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'regional_or_contextual',
          caption: 'Sinal-termo de Hidrogênio (H) — espaço reservado para vídeo validado.',
          sourceReference: 'Sinalários de Química (INES / IFPB — LibrasQuim, mídia pendente)',
          regionalVariationNote:
            'Não confundir a datilologia do símbolo "H" com um sinal-termo lexical validado.',
          validationNote: 'Vincular /media/libras/hidrogenio.mp4 quando validado.',
        },
        explanation:
          'O hidrogênio (H) tem número atômico Z = 1 e é o elemento químico mais abundante do universo.',
      },
    ],
  },
  {
    id: 'inc-round-2',
    title: 'Rodada 2 — Ligações e Moléculas',
    subtitle: 'Conecte as estruturas moleculares e iônicas às suas propriedades químicas.',
    difficulty: 'medio',
    pairs: [
      {
        id: 'inc-2-nacl',
        concept: 'Cloreto de Sódio',
        visualId: 'nacl',
        formulaOrTag: 'Na⁺ Cl⁻',
        matchLabel: 'Composto iônico cristalino',
        matchDetail: 'Atração eletrostática entre cátions sódio e ânions cloreto.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'regional_or_contextual',
          caption:
            'Sinal-termo de Cloreto de Sódio / Sal — espaço reservado para mídia validada.',
          sourceReference: 'Glossários de Química em Libras (INES / UFSC — mídia pendente)',
          regionalVariationNote:
            'Distinguir o sinal cotidiano de "sal" da denominação química "cloreto de sódio (NaCl)".',
          validationNote: 'Vincular /media/libras/nacl.mp4 quando validado.',
        },
        explanation:
          'No NaCl, os íons Na⁺ e Cl⁻ formam um retículo cristalino mantido por ligações iônicas.',
      },
      {
        id: 'inc-2-co2',
        concept: 'Dióxido de Carbono',
        visualId: 'co2',
        formulaOrTag: 'O=C=O',
        matchLabel: 'Molécula linear apolar',
        matchDetail:
          'Ligações duplas polares cujos dipolos se anulam pela simetria linear.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'regional_or_contextual',
          caption:
            'Sinal-termo de Dióxido de Carbono (CO₂) — espaço reservado para mídia validada.',
          sourceReference: 'Sinalários de Química (INES / IFPB — mídia pendente)',
          regionalVariationNote:
            'Pode variar entre sinal-termo específico e sinalização contextual associada à fórmula CO₂.',
          validationNote: 'Vincular /media/libras/co2.mp4 quando validado.',
        },
        explanation:
          'A geometria linear (180°) faz o momento dipolar resultante do CO₂ ser nulo.',
      },
      {
        id: 'inc-2-ch4',
        concept: 'Metano',
        visualId: 'methane',
        formulaOrTag: 'CH₄',
        matchLabel: 'Hidrocarboneto com 4 ligações covalentes',
        matchDetail:
          'Átomo de carbono central compartilhando elétrons com quatro átomos de hidrogênio.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'pending_research',
          caption: 'Sinal-termo de Metano (CH₄) — termo em levantamento lexicográfico.',
          sourceReference: 'Curadoria pendente — consultar glossários acadêmicos de Química Orgânica em Libras',
          regionalVariationNote:
            'Termos de Química Orgânica frequentemente requerem validação específica com intérpretes e professores surdos.',
          validationNote: 'Vincular /media/libras/metano.mp4 quando validado.',
        },
        explanation:
          'No metano (CH₄), o carbono realiza quatro ligações covalentes simples com geometria tetraédrica.',
      },
      {
        id: 'inc-2-metal',
        concept: 'Ligação Metálica',
        visualId: 'metallic',
        formulaOrTag: 'M⁺ + e⁻ livres',
        matchLabel: 'Cátions imersos em elétrons deslocalizados',
        matchDetail: 'Explica a alta condutividade elétrica e térmica dos metais.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'regional_or_contextual',
          caption:
            'Sinal-termo de Ligação Metálica — espaço reservado para vídeo validado.',
          sourceReference: 'Glossários universitários de Química (INES / UFSC / FURG — mídia pendente)',
          regionalVariationNote:
            'Apresenta variação regional entre sinalários escolares; validar antes da gravação.',
          validationNote: 'Vincular /media/libras/metal.mp4 quando validado.',
        },
        explanation:
          'A mobilidade dos elétrons de valência deslocalizados confere aos metais brilho, maleabilidade e condução elétrica.',
      },
    ],
  },
  {
    id: 'inc-round-3',
    title: 'Rodada 3 — Sistemas, Tabela e Transformações',
    subtitle:
      'Relacione conceitos avançados de organização periódica e transformações da matéria.',
    difficulty: 'dificil',
    pairs: [
      {
        id: 'inc-3-periodic',
        concept: 'Tabela Periódica',
        visualId: 'periodic',
        formulaOrTag: 'Grupos & Períodos',
        matchLabel: 'Ordem crescente de número atômico (Z)',
        matchDetail:
          'Organiza os elementos revelando regularidades nas propriedades químicas.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'documented_in_glossary',
          caption:
            'Sinal-termo de Tabela Periódica — espaço reservado para vídeo validado.',
          sourceReference: 'INES — SinQui / IFPB — LibrasQuim (mídia pendente)',
          regionalVariationNote:
            'Sinal-termo amplamente utilizado em ensino de Química, sujeito a variações regionais.',
          validationNote: 'Vincular /media/libras/tabela-periodica.mp4 quando validado.',
        },
        explanation:
          'Elementos do mesmo grupo apresentam configurações eletrônicas de valência semelhantes.',
      },
      {
        id: 'inc-3-reaction',
        concept: 'Reação Química',
        visualId: 'reaction',
        formulaOrTag: 'Reagentes → Produtos',
        matchLabel: 'Formação de novas substâncias',
        matchDetail:
          'Ocorre rearranjo de átomos com conservação da massa em sistema fechado.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'documented_in_glossary',
          caption: 'Sinal-termo de Reação Química — espaço reservado para vídeo validado.',
          sourceReference: 'INES — SinQui / IFPB — LibrasQuim (mídia pendente)',
          regionalVariationNote:
            'Sinal-termo documentado em glossários de Química; confirmar variantes locais.',
          validationNote: 'Vincular /media/libras/reacao-quimica.mp4 quando validado.',
        },
        explanation:
          'Durante uma reação química, ligações são rompidas e formadas, originando novas substâncias.',
      },
      {
        id: 'inc-3-substance',
        concept: 'Substância Composta',
        visualId: 'substance',
        formulaOrTag: '≥ 2 Elementos',
        matchLabel: 'Formada por dois ou mais elementos químicos',
        matchDetail: 'Exemplos: H₂O, CO₂ e NaCl possuem proporção definida de elementos.',
        librasMedia: {
          status: 'pending_validation',
          type: 'image',
          url: null,
          signDocumentationStatus: 'pending_research',
          caption:
            'Sinal-termo de Substância Composta — espaço reservado para mídia validada.',
          sourceReference: 'Curadoria pendente — consultar INES (SinQui) e glossários UFSC',
          regionalVariationNote:
            'A distinção entre substância simples e composta requer validação cuidadosa com intérprete.',
          validationNote: 'Vincular /media/libras/substancia.webp quando validado.',
        },
        explanation:
          'Substâncias compostas reúnem átomos de dois ou mais elementos químicos em proporções fixas.',
      },
      {
        id: 'inc-3-acid',
        concept: 'Escala de pH',
        visualId: 'acid-base',
        formulaOrTag: '0 • 7 • 14',
        matchLabel: 'Medida de acidez e basicidade em meio aquoso',
        matchDetail: 'A 25 °C: pH < 7 indica meio ácido, pH = 7 neutro e pH > 7 básico.',
        librasMedia: {
          status: 'pending_validation',
          type: 'video',
          url: null,
          signDocumentationStatus: 'regional_or_contextual',
          caption: 'Sinal-termo de Ácido / Base / pH — espaço reservado para vídeo validado.',
          sourceReference: 'Glossários de Química em Libras (INES / IFPB / UFSC — mídia pendente)',
          regionalVariationNote:
            'Ácido e base possuem sinais-termo documentados; "pH" costuma combinar notação científica e contexto.',
          validationNote: 'Vincular /media/libras/ph.mp4 quando validado.',
        },
        explanation:
          'A escala de pH expressa a concentração de íons H⁺ (ou H₃O⁺) em solução aquosa.',
      },
    ],
  },
]
