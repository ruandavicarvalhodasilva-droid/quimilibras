import type { LibrasQuestion } from '@/types/game'

/**
 * CURADORIA DE VÍDEOS EM LIBRAS — QUIMILIBRAS
 * - Nenhum sinal foi inventado; datilologia não é tratada como sinal-termo.
 * - Somente materiais com autorização/licença comprovada (`licenseEvidence`) E
 *   validação linguística documentada (`validatedBy`) podem receber `status: 'approved'`.
 * - Detalhamento completo das fontes pesquisadas em `docs/CURADORIA_LIBRAS.md`.
 */
export const LIBRAS_QUESTIONS: LibrasQuestion[] = [
  {
    id: 'libras-1',
    concept: 'Átomo',
    topic: 'Átomos',
    difficulty: 'facil',
    prompt:
      'Observe a demonstração do sinal em Libras acima e identifique o conceito químico correspondente.',
    curationPrompt:
      'Com base na legenda explicativa acima (enquanto o vídeo em Libras passa por curadoria), qual conceito químico corresponde à unidade básica da matéria?',
    media: {
      status: 'pending_validation',
      type: 'video',
      url: null,
      signDocumentationStatus: 'documented_in_glossary',
      caption:
        'Conceito em estudo: unidade fundamental que compõe os elementos químicos, constituída por núcleo (prótons e nêutrons) e eletrosfera.',
      sourceReference:
        'INES — SinQui; IFPB — LibrasQuim; IFSC — Glossário de Química em Libras; UFSM — NTE Tube',
      sourceUrl: 'https://www.gov.br/ines',
      licenseInfo: 'Pendente de autorização institucional ou gravação própria com licença aberta',
      regionalVariationNote:
        'Sinal-termo documentado em múltiplos sinalários acadêmicos brasileiros, com possíveis variações entre instituições; não confundir com datilologia.',
      linguisticContext:
        'No ensino bilíngue (Libras–Português), o termo científico pode ser acompanhado da grafia em português e da representação estrutural para consolidar o conceito.',
      validationNote:
        'Obter autorização formal ou gravar vídeo próprio validado para Átomo.',
      curation: {
        concept: 'Átomo',
        videoUrl: null,
        sourceInstitution: 'INES (SinQui) / IFPB (LibrasQuim) / IFSC (Palhoça Bilíngue) / UFSM (NTE Tube)',
        creator: 'Equipes institucionais (ex.: DEBASI/INES; Karina Zaia Machado Raizer/IFSC)',
        license: null,
        licenseEvidence: null,
        linguisticValidation: 'Pendente de validação por profissional qualificado de Libras / pessoa surda',
        validatedBy: null,
        regionalVariation:
          'Sinal-termo presente em sinalários de RJ, PB, SC e RS, com variações regionais documentadas.',
        mediaType: 'sinal-termo',
        attribution: 'Fontes institucionais de referência: INES (SinQui), IFPB (LibrasQuim), IFSC e UFSM.',
        status: 'pending_permission',
      },
    },
    options: ['Átomo', 'Mistura heterogênea', 'Combustão', 'Tabela Periódica'],
    correctIndex: 0,
    explanation:
      'O conceito correspondente é Átomo — a menor unidade de um elemento químico que conserva suas propriedades químicas. Em Libras, termos científicos devem ser apresentados a partir de sinais-termo validados pela comunidade surda e por glossários especializados.',
  },
  {
    id: 'libras-2',
    concept: 'Molécula',
    topic: 'Moléculas',
    difficulty: 'facil',
    prompt:
      'Observe a demonstração do sinal em Libras acima e identifique o conceito químico correspondente.',
    curationPrompt:
      'Com base na legenda explicativa acima (enquanto o vídeo em Libras passa por curadoria), qual conceito descreve o agrupamento eletricamente neutro de átomos ligados covalentemente?',
    media: {
      status: 'pending_validation',
      type: 'video',
      url: null,
      signDocumentationStatus: 'documented_in_glossary',
      caption:
        'Conceito em estudo: conjunto definido de dois ou mais átomos unidos por ligações covalentes, como H₂O e O₂.',
      sourceReference:
        'INES — SinQui; IFPB — LibrasQuim; IFSC — Glossário de Química em Libras; UFSM — NTE Tube',
      sourceUrl: 'https://www.gov.br/ines',
      licenseInfo: 'Pendente de autorização institucional ou gravação própria com licença aberta',
      regionalVariationNote:
        'Sinal-termo documentado em sinalários de Química, podendo variar conforme a região ou o contexto escolar; validar com tradutor-intérprete local.',
      linguisticContext:
        'A distinção visual em Libras entre átomo isolado e molécula auxilia na compreensão de fórmulas e ligações covalentes.',
      validationNote:
        'Obter autorização formal ou gravar vídeo próprio validado para Molécula.',
      curation: {
        concept: 'Molécula',
        videoUrl: null,
        sourceInstitution: 'INES (SinQui) / IFPB (LibrasQuim) / IFSC (Palhoça Bilíngue) / UFSM (NTE Tube)',
        creator: 'Equipes institucionais de Química em Libras',
        license: null,
        licenseEvidence: null,
        linguisticValidation: 'Pendente de validação por profissional qualificado de Libras / pessoa surda',
        validatedBy: null,
        regionalVariation:
          'Variações registradas entre glossários universitários e institutos federais.',
        mediaType: 'sinal-termo',
        attribution: 'Fontes institucionais de referência: INES (SinQui), IFPB (LibrasQuim), IFSC e UFSM.',
        status: 'pending_permission',
      },
    },
    options: ['Próton', 'Molécula', 'Oxidação', 'Metal alcalino'],
    correctIndex: 1,
    explanation:
      'Molécula é o agrupamento estável e neutro de dois ou mais átomos ligados por ligações covalentes. A apresentação visual em Libras auxilia a diferenciar claramente átomo, molécula e substância.',
  },
  {
    id: 'libras-3',
    concept: 'Água (H₂O)',
    topic: 'Substâncias',
    difficulty: 'facil',
    prompt:
      'Observe a demonstração do sinal em Libras acima e identifique a substância química correspondente.',
    curationPrompt:
      'Com base na legenda explicativa acima (enquanto a mídia em Libras passa por curadoria), qual substância composta tem fórmula H₂O e papel essencial nas reações químicas biológicas?',
    media: {
      status: 'pending_validation',
      type: 'video',
      url: null,
      signDocumentationStatus: 'documented_in_glossary',
      caption:
        'Conceito em estudo: substância composta polar de fórmula H₂O, solvente amplamente presente em sistemas naturais e laboratoriais.',
      sourceReference: 'Glossário Letras-Libras UFSC e INES',
      sourceUrl: 'https://glossario.libras.ufsc.br',
      licenseInfo: 'Consulta institucional — sem permissão de incorporação externa verificada',
      regionalVariationNote:
        'O sinal lexical de "Água" possui uso consolidado na Libras, podendo apresentar variações regionais; no contexto químico, costuma ser associado à fórmula H₂O.',
      linguisticContext:
        'Conectar o sinal cotidiano de água ao conceito científico de substância composta polar (H₂O) evita confusão entre uso comum e linguagem química.',
      validationNote:
        'Obter autorização ou gravar vídeo próprio validado para Água (H₂O).',
      curation: {
        concept: 'Água',
        videoUrl: null,
        sourceInstitution: 'UFSC (Glossário Letras-Libras) / INES',
        creator: 'Equipe Letras-Libras UFSC / INES',
        license: null,
        licenseEvidence: null,
        linguisticValidation: 'Pendente de validação contextual para uso científico em Química',
        validatedBy: null,
        regionalVariation:
          'Sinal lexical amplamente difundido no Brasil, com variantes regionais reconhecidas.',
        mediaType: 'sinal-termo',
        attribution: 'Fontes institucionais de referência: Glossário Letras-Libras UFSC e INES.',
        status: 'pending_permission',
      },
    },
    options: ['Gás carbônico (CO₂)', 'Cloreto de sódio (NaCl)', 'Água (H₂O)', 'Metano (CH₄)'],
    correctIndex: 2,
    explanation:
      'A água (H₂O) é uma substância composta polar de geometria angular. No ensino bilíngue (Libras–Português), conectar o sinal cotidiano ao conceito químico e à fórmula fortalece a compreensão científica.',
  },
  {
    id: 'libras-4',
    concept: 'Elemento Químico',
    topic: 'Elementos químicos',
    difficulty: 'medio',
    prompt:
      'Observe a demonstração do sinal em Libras acima e identifique o conceito químico correspondente.',
    curationPrompt:
      'Com base na legenda explicativa acima (enquanto o vídeo em Libras passa por curadoria), qual conceito científico designa o conjunto de átomos que possuem o mesmo número atômico (Z)?',
    media: {
      status: 'pending_validation',
      type: 'video',
      url: null,
      signDocumentationStatus: 'regional_or_contextual',
      caption:
        'Conceito em estudo: classificação que reúne todos os átomos com o mesmo número de prótons no núcleo, representados por símbolos como H, C, O e Fe.',
      sourceReference: 'IFPB — LibrasQuim; INES — SinQui; IFSC — Glossário de Química em Libras',
      sourceUrl: 'https://www.gov.br/ines',
      licenseInfo: 'Acervo institucional (LibrasQuim possui registro de propriedade intelectual)',
      regionalVariationNote:
        'Termo composto que pode apresentar variação entre sinal-termo específico e construções contextuais em Libras; não substituir arbitrariamente por datilologia sem contexto.',
      linguisticContext:
        'Os símbolos químicos (H, C, O, Na) seguem padrão internacional IUPAC e complementam visualmente a explicação em Libras.',
      validationNote:
        'Obter autorização institucional ou gravar vídeo próprio validado para Elemento Químico.',
      curation: {
        concept: 'Elemento químico',
        videoUrl: null,
        sourceInstitution: 'IFPB (LibrasQuim) / INES (SinQui) / IFSC (Palhoça Bilíngue)',
        creator: 'Equipes institucionais IFPB / INES / IFSC',
        license: null,
        licenseEvidence: null,
        linguisticValidation: 'Pendente de validação por profissional qualificado de Libras / pessoa surda',
        validatedBy: null,
        regionalVariation:
          'Variações contextuais entre sinal-termo composto e combinação com símbolo químico IUPAC.',
        mediaType: 'sinal-termo',
        attribution: 'Fontes institucionais de referência: IFPB (LibrasQuim), INES (SinQui) e IFSC.',
        status: 'pending_permission',
      },
    },
    options: ['Elemento Químico', 'Transformação Física', 'Solução Saturada', 'Íon Negativo'],
    correctIndex: 0,
    explanation:
      'Elemento químico é o conjunto de átomos com o mesmo número atômico (Z). Cada elemento recebe um nome e um símbolo padronizado internacionalmente pela IUPAC.',
  },
  {
    id: 'libras-5',
    concept: 'Tabela Periódica',
    topic: 'Tabela periódica',
    difficulty: 'medio',
    prompt:
      'Observe a demonstração do sinal em Libras acima e identifique o conceito científico correspondente.',
    curationPrompt:
      'Com base na legenda explicativa acima (enquanto o vídeo em Libras passa por curadoria), qual recurso científico organiza os elementos químicos em ordem crescente de número atômico?',
    media: {
      status: 'pending_validation',
      type: 'video',
      url: null,
      signDocumentationStatus: 'documented_in_glossary',
      caption:
        'Conceito em estudo: representação sistemática dos elementos químicos em períodos (linhas horizontais) e grupos (colunas verticais).',
      sourceReference: 'INES — SinQui; IFPB — LibrasQuim; IFSC — Glossário de Química em Libras',
      sourceUrl: 'https://www.gov.br/ines',
      licenseInfo: 'Pendente de autorização institucional ou gravação própria com licença aberta',
      regionalVariationNote:
        'Embora amplamente trabalhada em glossários escolares de Química, a sinalização de "Tabela Periódica" pode variar entre regiões; confirmar com a comunidade surda local.',
      linguisticContext:
        'A organização espacial da Tabela Periódica dialoga fortemente com a natureza espaço-visual da Libras.',
      validationNote:
        'Obter autorização institucional ou gravar vídeo próprio validado para Tabela Periódica.',
      curation: {
        concept: 'Tabela periódica',
        videoUrl: null,
        sourceInstitution: 'INES (SinQui) / IFPB (LibrasQuim) / IFSC (Palhoça Bilíngue)',
        creator: 'Equipes institucionais INES / IFPB / IFSC',
        license: null,
        licenseEvidence: null,
        linguisticValidation: 'Pendente de validação por profissional qualificado de Libras / pessoa surda',
        validatedBy: null,
        regionalVariation:
          'Sinal-termo amplamente documentado em instituições federais, sujeito a variações locais.',
        mediaType: 'sinal-termo',
        attribution: 'Fontes institucionais de referência: INES (SinQui), IFPB (LibrasQuim) e IFSC.',
        status: 'pending_permission',
      },
    },
    options: ['Ligação Iônica', 'Tabela Periódica', 'Massa Molar', 'Fusão Nuclear'],
    correctIndex: 1,
    explanation:
      'A Tabela Periódica permite prever comportamentos químicos e propriedades periódicas dos elementos a partir de sua posição em períodos e grupos.',
  },
  {
    id: 'libras-6',
    concept: 'Ligação Química',
    topic: 'Ligações químicas',
    difficulty: 'medio',
    prompt:
      'Observe a demonstração do sinal em Libras acima e identifique o conceito químico correspondente.',
    curationPrompt:
      'Com base na legenda explicativa acima (enquanto o vídeo em Libras passa por curadoria), qual conceito refere-se às interações que mantêm átomos ou íons unidos em moléculas e cristais?',
    media: {
      status: 'pending_validation',
      type: 'video',
      url: null,
      signDocumentationStatus: 'regional_or_contextual',
      caption:
        'Conceito em estudo: interação que une átomos para formar substâncias mais estáveis, podendo ser iônica, covalente ou metálica.',
      sourceReference: 'IFPB — LibrasQuim; UFSM — NTE Tube; IFSC; UFSC',
      sourceUrl: 'https://www.gov.br/ines',
      licenseInfo: 'Acervo institucional (requer autorização formal ou gravação própria validada)',
      regionalVariationNote:
        'Sinais-termo para ligações químicas (iônica, covalente e metálica) apresentam variações entre glossários regionais e requerem validação por intérprete especialista.',
      linguisticContext:
        'Diagramas visuais de transferência e compartilhamento de elétrons apoiam a mediação em Libras sem recorrer a analogias imprecisas.',
      validationNote:
        'Obter autorização institucional ou gravar vídeo próprio validado para Ligação Química.',
      curation: {
        concept: 'Ligação química',
        videoUrl: null,
        sourceInstitution: 'IFPB (LibrasQuim) / UFSM (NTE Tube) / IFSC / UFSC',
        creator: 'Equipes institucionais (ex.: setor de Libras UFSM; IFPB)',
        license: null,
        licenseEvidence: null,
        linguisticValidation: 'Pendente de validação por profissional qualificado de Libras / pessoa surda',
        validatedBy: null,
        regionalVariation:
          'Alta variação entre sinal-termo geral e sinais específicos (iônica, covalente, metálica).',
        mediaType: 'sinal-termo',
        attribution: 'Fontes institucionais de referência: IFPB (LibrasQuim), UFSM (NTE Tube), IFSC e UFSC.',
        status: 'pending_permission',
      },
    },
    options: ['Evaporação', 'Ligação Química', 'Decantação', 'Sublimação'],
    correctIndex: 1,
    explanation:
      'As ligações químicas explicam como átomos se unem por transferência, compartilhamento ou deslocalização de elétrons, originando a diversidade de substâncias na natureza.',
  },
  {
    id: 'libras-7',
    concept: 'Reação Química',
    topic: 'Transformações químicas',
    difficulty: 'dificil',
    prompt:
      'Observe a demonstração do sinal em Libras acima e identifique o fenômeno químico correspondente.',
    curationPrompt:
      'Com base na legenda explicativa acima (enquanto o vídeo em Libras passa por curadoria), qual fenômeno corresponde à transformação de reagentes em novas substâncias com rearranjo de átomos?',
    media: {
      status: 'pending_validation',
      type: 'video',
      url: null,
      signDocumentationStatus: 'documented_in_glossary',
      caption:
        'Conceito em estudo: processo de transformação química com quebra e formação de ligações, conservando a massa total em sistema fechado.',
      sourceReference: 'INES — SinQui; IFPB — LibrasQuim; UFSM — NTE Tube',
      sourceUrl: 'https://www.gov.br/ines',
      licenseInfo: 'Pendente de autorização institucional ou gravação própria com licença aberta',
      regionalVariationNote:
        'Termo presente em sinalários de Química, sujeito a variações regionais e contextuais conforme o tipo de reação estudado.',
      linguisticContext:
        'Diferenciar visualmente transformação física de reação química é essencial para evitar ambiguidades conceituais na interpretação.',
      validationNote:
        'Obter autorização institucional ou gravar vídeo próprio validado para Reação Química.',
      curation: {
        concept: 'Reação química',
        videoUrl: null,
        sourceInstitution: 'INES (SinQui) / IFPB (LibrasQuim) / UFSM (NTE Tube)',
        creator: 'Equipes institucionais INES / IFPB / UFSM',
        license: null,
        licenseEvidence: null,
        linguisticValidation: 'Pendente de validação por profissional qualificado de Libras / pessoa surda',
        validatedBy: null,
        regionalVariation:
          'Variações regionais registradas entre sinalários escolares e universitários.',
        mediaType: 'sinal-termo',
        attribution: 'Fontes institucionais de referência: INES (SinQui), IFPB (LibrasQuim) e UFSM.',
        status: 'pending_permission',
      },
    },
    options: ['Fusão do gelo', 'Destilação simples', 'Reação Química', 'Diluição'],
    correctIndex: 2,
    explanation:
      'Em uma reação química há formação de novas substâncias com propriedades distintas das iniciais. Já fusão, destilação e diluição são processos físicos.',
  },
  {
    id: 'libras-8',
    concept: 'Substância Pura',
    topic: 'Substâncias',
    difficulty: 'dificil',
    prompt:
      'Observe a demonstração do sinal em Libras acima e identifique o conceito químico correspondente.',
    curationPrompt:
      'Com base na legenda explicativa acima (enquanto a mídia em Libras passa por curadoria), qual conceito identifica um material com composição química definida e propriedades físicas constantes?',
    media: {
      status: 'pending_validation',
      type: 'video',
      url: null,
      signDocumentationStatus: 'pending_research',
      caption:
        'Conceito em estudo: material constituído por uma única espécie química (simples ou composta), diferenciando-se de misturas.',
      sourceReference:
        'Levantamento lexicográfico em andamento (INES / SinQui, IFSC e repositórios eduCAPES)',
      sourceUrl: 'https://educapes.capes.gov.br',
      licenseInfo: 'Sem vídeo específico identificado — pendente de levantamento e validação',
      regionalVariationNote:
        'Termo específico ("Substância Pura" vs. "Substância Simples/Composta") com alta variação terminológica; validar diretamente com professor surdo ou intérprete antes de gravar.',
      linguisticContext:
        'Manter a demonstração em curadoria assegura integridade linguística até que um vídeo validado seja incorporado.',
      validationNote:
        'Realizar consulta a especialista em Libras e definir sinal-termo validado para Substância Pura.',
      curation: {
        concept: 'Substância pura',
        videoUrl: null,
        sourceInstitution: 'Pesquisa em andamento (INES / IFSC / eduCAPES)',
        creator: null,
        license: null,
        licenseEvidence: null,
        linguisticValidation: 'Levantamento lexicográfico em andamento — sem sinal validado incorporado',
        validatedBy: null,
        regionalVariation:
          'Alta variação terminológica entre "substância pura", "substância simples" e "substância composta".',
        mediaType: 'pendente',
        attribution: 'Referências consultadas: INES (SinQui), IFSC e eduCAPES.',
        status: 'pending_research',
      },
    },
    options: ['Mistura heterogênea', 'Substância Pura', 'Amostra impura', 'Suspensão'],
    correctIndex: 1,
    explanation:
      'Substâncias puras (simples ou compostas) apresentam composição química constante e temperaturas fixas de mudança de estado em pressão constante.',
  },
]
