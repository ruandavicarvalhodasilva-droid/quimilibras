# QUIMILIBRAS — Química, Libras e Inclusão

**QUIMILIBRAS** é uma plataforma educacional web interativa criada para conectar a linguagem científica da **Química** à **Língua Brasileira de Sinais (Libras)**, com foco em rigor científico, respeito linguístico, desempenho em hardware de entrada e apresentação universitária coletiva pelo **Google Meet**.

---

## Proposta Educacional

O ensino de Ciências frequentemente impõe barreiras terminológicas a estudantes surdos. O QUIMILIBRAS foi projetado para articular fundamentos da Química Geral a espaços estruturados para sinais-termo em Libras, promovendo tanto o estudo individual quanto a mediação coletiva em aulas, oficinas e seminários acadêmicos.

### Compromisso com a Libras e Status das Mídias
- **Nenhum sinal é inventado** ou substituído por gestos improvisados.
- **Datilologia não é confundida com sinal-termo lexical.**
- Todos os 8 desafios da modalidade *Reconhecendo Libras* e as 12 referências da *Conexão Inclusiva* encontram-se atualmente com status **`pending_validation` (pendente de validação)**, exibindo um espaço reservado claramente identificado com legendas (CC), notas sobre variação regional e referências institucionais consultadas (INES/SinQui, Glossário Letras-Libras UFSC, IFPB/LibrasQuim e FURG).
- Quando vídeos (`.mp4`/`.webm`) ou imagens (`.webp`/`.jpg`) gravados e validados por intérpretes ou professores surdos forem adicionados em `public/media/libras/`, basta atualizar o item correspondente em `src/data/libras.ts` ou `src/data/inclusive.ts` com `status: 'verified'` e `url: '/media/libras/arquivo.ext'`.
- **Acessibilidade**: a interface implementa contraste adequado, navegação por teclado, skip-link, atributos ARIA e textos alternativos, mas a certificação plena de acessibilidade requer testes contínuos com usuários surdos, intérpretes de Libras e leitores de tela.

---

## Funcionalidades

1. **Home (`/`)**: apresentação institucional do projeto, painel conceitual Química ↔ Libras, visão geral das modalidades e seção *Conhecer o Projeto*.
2. **Central de Desafios (`/modos`)**: seleção das 3 modalidades com filtro de dificuldade (`Todos os níveis`, `Iniciante`, `Intermediário`, `Avançado`), cronômetro configurável (`Sem limite`, `30s`, `60s`, `90s`) e melhores pontuações salvas no `localStorage`.
3. **Reconhecendo Libras (`/jogar/libras`)**: 8 desafios preparados para mídia validada (vídeo/imagem) com alternância de legendas (CC), notas de variação regional e explicação científica.
4. **Desafio Químico (`/jogar/quimica`)**: 16 questões científicas distribuídas entre os 7 eixos fundamentais (*Átomos*, *Elementos químicos*, *Moléculas*, *Substâncias*, *Ligações químicas*, *Transformações químicas* e *Tabela periódica*).
5. **Conexão Inclusiva (`/jogar/inclusiva`)**: 3 rodadas (12 associações) integrando conceitos químicos, representações moleculares vetoriais em SVG e espaços reservados de Libras.
6. **Resultados (`/resultados`)**: pontuação total, acertos, erros, aproveitamento percentual, tempo utilizado, revisão comentada e histórico persistido em `localStorage`.
7. **Modo Apresentação — Google Meet (`/apresentacao`)**:
   - Roteiros *Misto* (24 questões), *Desafio Químico* (16) ou *Reconhecendo Libras* (8).
   - **Modo Projetor** otimizado para compartilhamento de tela em `1920×1080` e telas menores.
   - Cadastro local de participantes, registro de respostas do chat (A–D ou acerto rápido) sem duplicação e placar em tempo real.
   - **Atalhos de teclado** (desativados automaticamente em campos de texto):
     - `→` / `←`: avançar ou voltar questão
     - `Espaço`: revelar ou ocultar resposta
     - `E`: mostrar ou ocultar explicação científica
     - `T`: pausar ou retomar cronômetro
     - `F` / `ESC`: ativar ou sair da tela cheia

---

## Stack Tecnológica

- **React 19** + **TypeScript 5.8**
- **Vite 6** (code splitting por rota e build otimizado)
- **Tailwind CSS v4**
- **React Router v7**
- **Motion** (animações pontuais) e **Lucide React** (ícones vetoriais)
- **LocalStorage** para persistência local sem backend
- **Vercel** (`vercel.json` configurado para SPA)

---

## Como Executar Localmente

### Pré-requisitos
- Node.js `>= 20` e `npm`

### 1. Instalar dependências
```bash
npm install
```

### 2. Iniciar ambiente de desenvolvimento
```bash
npm run dev
```

### 3. Verificar tipagem TypeScript
```bash
npm run typecheck
```

### 4. Gerar build de produção e pré-visualizar
```bash
npm run build
npm run preview
```

---

## Publicação na Vercel

O arquivo `vercel.json` já está configurado com rewrites de SPA (`/(.*) -> /index.html`) para suportar acesso direto e recarregamento em qualquer rota interna (`/modos`, `/apresentacao`, `/jogar/*`, `/resultados`).

- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Framework Preset**: `Vite`
