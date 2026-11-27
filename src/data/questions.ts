import type { ChemistryQuestion } from '@/types/game'

export const CHEMISTRY_QUESTIONS: ChemistryQuestion[] = [
  // ÁTOMOS (3)
  {
    id: 'chem-atom-1',
    topic: 'Átomos',
    difficulty: 'facil',
    prompt:
      'Na estrutura básica do átomo, quais partículas subatômicas estão localizadas no núcleo atômico?',
    options: [
      'Prótons e nêutrons',
      'Prótons e elétrons',
      'Nêutrons e elétrons',
      'Apenas elétrons',
    ],
    correctIndex: 0,
    explanation:
      'O núcleo atômico concentra praticamente toda a massa do átomo e é composto por prótons (carga positiva) e nêutrons (sem carga elétrica). Os elétrons (carga negativa) ocupam a eletrosfera ao redor do núcleo.',
  },
  {
    id: 'chem-atom-2',
    topic: 'Átomos',
    difficulty: 'medio',
    prompt:
      'Um átomo neutro de sódio apresenta número atômico Z = 11 e número de massa A = 23. Quantos prótons, elétrons e nêutrons ele possui, respectivamente?',
    options: [
      '11 prótons, 11 elétrons e 12 nêutrons',
      '11 prótons, 12 elétrons e 11 nêutrons',
      '12 prótons, 11 elétrons e 11 nêutrons',
      '23 prótons, 11 elétrons e 12 nêutrons',
    ],
    correctIndex: 0,
    explanation:
      'O número atômico (Z = 11) indica a quantidade de prótons. Por ser um átomo neutro, o número de elétrons também é 11. O número de nêutrons é dado por N = A - Z = 23 - 11 = 12.',
  },
  {
    id: 'chem-atom-3',
    topic: 'Átomos',
    difficulty: 'dificil',
    prompt:
      'O carbono-12 (¹²C) e o carbono-14 (¹⁴C) são exemplos de isótopos. O que define dois átomos como isótopos?',
    options: [
      'Mesmo número de prótons e diferentes números de nêutrons',
      'Mesmo número de massa e diferentes números atômicos',
      'Mesmo número de nêutrons e diferentes números de prótons',
      'Mesmo número de elétrons e diferentes elementos químicos',
    ],
    correctIndex: 0,
    explanation:
      'Isótopos são átomos de um mesmo elemento químico — portanto possuem o mesmo número de prótons (Z) —, mas diferem na quantidade de nêutrons, resultando em diferentes números de massa (A).',
  },

  // ELEMENTOS QUÍMICOS (2)
  {
    id: 'chem-elem-1',
    topic: 'Elementos químicos',
    difficulty: 'facil',
    prompt:
      'Qual característica fundamental identifica todos os átomos pertencentes a um mesmo elemento químico?',
    options: [
      'Possuir o mesmo número atômico (quantidade de prótons)',
      'Possuir exatamente a mesma massa atômica',
      'Encontrar-se sempre no mesmo estado físico à temperatura ambiente',
      'Apresentar o mesmo número de nêutrons no núcleo',
    ],
    correctIndex: 0,
    explanation:
      'Um elemento químico é definido pelo conjunto de átomos que possuem o mesmo número atômico (Z), isto é, o mesmo número de prótons no núcleo. Alterar o número de prótons muda o elemento químico.',
  },
  {
    id: 'chem-elem-2',
    topic: 'Elementos químicos',
    difficulty: 'medio',
    prompt:
      'Na simbologia oficial da IUPAC, os símbolos Na e K representam respectivamente quais elementos químicos?',
    options: [
      'Sódio e Potássio',
      'Nitrogênio e Cálcio',
      'Neônio e Criptônio',
      'Níquel e Potássio',
    ],
    correctIndex: 0,
    explanation:
      'Os símbolos químicos da IUPAC frequentemente derivam dos nomes em latim: Na vem de Natrium (Sódio) e K vem de Kalium (Potássio). Essa padronização permite comunicação científica universal.',
  },

  // MOLÉCULAS (2)
  {
    id: 'chem-mol-1',
    topic: 'Moléculas',
    difficulty: 'facil',
    prompt:
      'A fórmula molecular da água é H₂O. O que essa representação química informa corretamente sobre cada molécula de água?',
    options: [
      'É formada por 2 átomos de hidrogênio e 1 átomo de oxigênio ligados entre si',
      'É formada por 1 átomo de hidrogênio e 2 átomos de oxigênio',
      'Representa uma mistura de gás hidrogênio com gás oxigênio sem ligação química',
      'Indica que o oxigênio possui carga elétrica +2',
    ],
    correctIndex: 0,
    explanation:
      'Na fórmula molecular H₂O, o índice subscrito "2" após o H indica dois átomos de hidrogênio, enquanto a ausência de índice após o O indica um átomo de oxigênio, unidos por ligações covalentes.',
  },
  {
    id: 'chem-mol-2',
    topic: 'Moléculas',
    difficulty: 'medio',
    prompt:
      'Qual das opções abaixo descreve corretamente uma molécula do ponto de vista químico?',
    options: [
      'Um agrupamento eletricamente neutro de dois ou mais átomos unidos por ligações covalentes',
      'Qualquer partícula carregada eletricamente, como o íon Na⁺',
      'Um único próton isolado no núcleo atômico',
      'Qualquer mistura homogênea de líquidos em um recipiente',
    ],
    correctIndex: 0,
    explanation:
      'Uma molécula é uma unidade discreta e eletricamente neutra constituída por dois ou mais átomos unidos por ligações covalentes — como O₂, CO₂, H₂O e CH₄.',
  },

  // SUBSTÂNCIAS (2)
  {
    id: 'chem-sub-1',
    topic: 'Substâncias',
    difficulty: 'facil',
    prompt:
      'Qual das alternativas apresenta apenas substâncias simples (formadas por átomos de um único elemento químico)?',
    options: [
      'Gás oxigênio (O₂) e gás ozônio (O₃)',
      'Água (H₂O) e dióxido de carbono (CO₂)',
      'Cloreto de sódio (NaCl) e gás nitrogênio (N₂)',
      'Água (H₂O) e gás hidrogênio (H₂)',
    ],
    correctIndex: 0,
    explanation:
      'Substâncias simples são constituídas por átomos de apenas um elemento químico. Tanto O₂ quanto O₃ contêm exclusivamente átomos do elemento oxigênio, enquanto H₂O, CO₂ e NaCl são substâncias compostas.',
  },
  {
    id: 'chem-sub-2',
    topic: 'Substâncias',
    difficulty: 'dificil',
    prompt:
      'O grafite e o diamante são formados exclusivamente por átomos de carbono, mas possuem propriedades físicas muito diferentes. Como a Química classifica essa relação?',
    options: [
      'Alotropia — substâncias simples diferentes do mesmo elemento químico',
      'Isotopia — átomos com massas diferentes no mesmo sólido',
      'Mistura heterogênea de carbono com outros metais',
      'Substâncias compostas com fórmulas químicas distintas',
    ],
    correctIndex: 0,
    explanation:
      'Alotropia é o fenômeno pelo qual um mesmo elemento químico forma duas ou mais substâncias simples distintas devido a diferentes arranjos espaciais entre os átomos, como ocorre no grafite e no diamante.',
  },

  // LIGAÇÕES QUÍMICAS (3)
  {
    id: 'chem-bond-1',
    topic: 'Ligações químicas',
    difficulty: 'facil',
    prompt:
      'No cloreto de sódio (NaCl), conhecido como sal de cozinha, qual tipo de ligação química mantém unidos os íons Na⁺ e Cl⁻ no retículo cristalino?',
    options: [
      'Ligação iônica',
      'Ligação covalente apolar',
      'Ligação metálica',
      'Ligação de hidrogênio',
    ],
    correctIndex: 0,
    explanation:
      'A ligação iônica resulta da atração eletrostática entre cátions (Na⁺, que perdeu um elétron) e ânions (Cl⁻, que recebeu um elétron), formando compostos iônicos organizados em retículos cristalinos.',
  },
  {
    id: 'chem-bond-2',
    topic: 'Ligações químicas',
    difficulty: 'medio',
    prompt:
      'Qual característica define a ligação covalente, presente em moléculas como o metano (CH₄) e o gás oxigênio (O₂)?',
    options: [
      'Compartilhamento de pares de elétrons entre átomos',
      'Transferência definitiva de elétrons formando apenas íons livres',
      'Fusão nuclear entre os núcleos dos átomos envolvidos',
      'Atração exclusiva entre átomos de gases nobres',
    ],
    correctIndex: 0,
    explanation:
      'Na ligação covalente, os átomos (geralmente ametais ou hidrogênio) compartilham um ou mais pares de elétrons para alcançar maior estabilidade eletrônica.',
  },
  {
    id: 'chem-bond-3',
    topic: 'Ligações químicas',
    difficulty: 'dificil',
    prompt:
      'Embora as ligações entre carbono e oxigênio no CO₂ sejam polares, a molécula de CO₂ é classificada como apolar. Qual é a razão científica para isso?',
    options: [
      'Sua geometria linear faz com que os vetores de dipolo se cancelem (momento dipolar resultante nulo)',
      'O carbono e o oxigênio possuem exatamente a mesma eletronegatividade',
      'A molécula de CO₂ é formada por ligação iônica',
      'Os elétrons não são compartilhados entre o carbono e o oxigênio',
    ],
    correctIndex: 0,
    explanation:
      'A molécula de CO₂ tem geometria linear (O=C=O) e simétrica. Os dois dipolos de ligação têm mesma intensidade e sentidos opostos, resultando em momento dipolar total igual a zero.',
  },

  // TRANSFORMAÇÕES QUÍMICAS (2)
  {
    id: 'chem-trans-1',
    topic: 'Transformações químicas',
    difficulty: 'facil',
    prompt:
      'Qual dos fenômenos abaixo corresponde a uma transformação química (e não apenas física)?',
    options: [
      'Formação de ferrugem em um prego de ferro exposto ao ar úmido',
      'Derretimento de um cubo de gelo em temperatura ambiente',
      'Evaporação da água de uma poça ao sol',
      'Quebra de uma placa de vidro em pedaços menores',
    ],
    correctIndex: 0,
    explanation:
      'Na formação da ferrugem ocorre reação de oxidação do ferro com oxigênio na presença de umidade, gerando novas substâncias (óxidos de ferro hidratados). Fusão, evaporação e fragmentação são transformações físicas.',
  },
  {
    id: 'chem-trans-2',
    topic: 'Transformações químicas',
    difficulty: 'medio',
    prompt:
      'De acordo com a Lei da Conservação das Massas (Lavoisier), o que ocorre com a massa total durante uma reação química realizada em um recipiente fechado?',
    options: [
      'A massa total dos produtos é igual à massa total dos reagentes',
      'A massa total sempre diminui porque átomos desaparecem na reação',
      'A massa total sempre aumenta pela criação de novos prótons',
      'A massa só se conserva se todos os reagentes forem sólidos',
    ],
    correctIndex: 0,
    explanation:
      'Em um sistema fechado (sem troca de matéria com o ambiente), os átomos apenas se rearranjam para formar novas substâncias. Por isso, a massa total antes e depois da reação permanece constante.',
  },

  // TABELA PERIÓDICA (2)
  {
    id: 'chem-tab-1',
    topic: 'Tabela periódica',
    difficulty: 'facil',
    prompt:
      'Na Tabela Periódica moderna, qual critério determina a sequência em que os elementos químicos são organizados?',
    options: [
      'Ordem crescente de número atômico (Z)',
      'Ordem alfabética dos nomes em português',
      'Ordem decrescente de densidade',
      'Ordem histórica de descoberta científica',
    ],
    correctIndex: 0,
    explanation:
      'A Tabela Periódica moderna organiza os elementos em ordem crescente de número atômico (Z), agrupando nas mesmas colunas (grupos/famílias) elementos com configurações de valência semelhantes.',
  },
  {
    id: 'chem-tab-2',
    topic: 'Tabela periódica',
    difficulty: 'dificil',
    prompt:
      'Por que os gases nobres (Grupo 18 da Tabela Periódica, como He, Ne e Ar) apresentam baixíssima reatividade química em condições ambientes?',
    options: [
      'Possuem a camada de valência eletronicamente completa, conferindo alta estabilidade',
      'Não possuem elétrons em sua eletrosfera',
      'São todos metais sólidos com alto ponto de fusão',
      'Têm número atômico igual a zero',
    ],
    correctIndex: 0,
    explanation:
      'Os gases nobres possuem camada de valência completa (2 elétrons no Hélio e 8 nos demais), o que lhes confere grande estabilidade eletrônica e baixa tendência a ganhar, perder ou compartilhar elétrons.',
  },
]
