# Investigação Técnica e Jurídica — Avatar 3D do VLibras no QUIMILIBRAS

**Projeto:** QUIMILIBRAS (`https://quimilibras.vercel.app`)  
**Data da investigação:** Novembro de 2026  
**Escopo:** Avaliação técnica, linguística, jurídica e de desempenho para eventual incorporação do avatar 3D do VLibras (ex.: Ícaro) ou alternativas abertas compatíveis na apresentação de sinais-termo de Química em Libras.  
**Status de implementação:** **Nenhum ativo do VLibras foi baixado, reutilizado ou incorporado** e **nenhuma dependência 3D pesada foi instalada**, em respeito aos Termos de Uso do VLibras e às diretrizes de integridade do projeto.

---

## Sumário Executivo

1. **Arquitetura do VLibras:** O VLibras utiliza um player compilado em **Unity WebGL** (`vlibras-player`) integrado à web via JavaScript (`vlibras-widget` / `vlibras-web-browsers`). Os sinais são convertidos de Português para **Glosa** e reproduzidos sob demanda a partir de **Unity AssetBundles** (`.unity3d` / pacotes compilados da Unity), originalmente modelados/animados no **Blender** e exportados via FBX para a Unity — **não** em `.glb`/`.gltf` prontos para Three.js.
2. **Restrição Jurídica Crítica (Licença de Código ≠ Licença de Avatar/Ativos):** Embora o código-fonte de diversos repositórios do VLibras (Software Público Brasileiro / `spbgovbr` / LAVID-UFPB) seja publicado sob licenças de software livre (**LGPL-3.0 / GPL-3.0**), os **Termos de Uso oficiais do VLibras** restringem o uso da ferramenta e dos avatares (**Ícaro, Hosana e Guga**) à **finalidade exclusiva de acessibilidade digital (tradução de conteúdos)**, exigindo **autorização formal / parceria institucional** junto ao LAVID-UFPB / Ministério da Gestão e da Inovação em Serviços Públicos (MGI) para modificação, extração ou reutilização isolada dos avatares e animações.
3. **Validação Linguística dos 8 Conceitos Químicos:** O VLibras é uma ferramenta de tradução genérica Português→Libras. Quando um termo científico específico não existe na base de sinais compilada ou depende de contexto técnico, o sistema recorre automaticamente à **datilologia (soletração manual)** — o que é pedagogicamente inadequado para ensinar sinais-termo de Química e **não equivale à validação linguística**.
4. **Decisão da Etapa 3 (Protótipo Técnico):** Em conformidade com a regra do projeto (*"Se não houver autorização para reutilizar o avatar, não o incorpore"*), **não foi construído protótipo com o avatar do VLibras**. Além do impedimento jurídico, embutir um runtime Unity WebGL (20–50+ MB de download, 300–600 MB de RAM e alto uso de GPU WebGL) degradaria severamente o desempenho no hardware-alvo (**Lenovo IdeaPad 1 15AMN7** — Ryzen 5 7520U, ~5,7 GB de RAM utilizável, Radeon 610M), especialmente durante aulas no Google Meet.
5. **Recomendação Técnica Final:** Manter **vídeos curtos de intérpretes humanos reais (MP4/WebM)** como mídia principal do QUIMILIBRAS (máxima fidelidade linguística para expressões não manuais e menor custo computacional) e, caso se deseje um avatar 3D interativo em uma Fase 2 futura, adotar um **avatar leve em `.glb`/`.vrm` com licença aberta (CC0/MIT)** carregado sob demanda (*lazy-loading*) ou buscar **convênio/autorização formal com o LAVID-UFPB**.

---

## Etapa 1 — Investigação Oficial do VLibras

Fontes oficiais consultadas:
- Portal Governo Digital (MGI): `https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/vlibras/vlibras`
- Documentação Técnica VLibras: `https://wiki.vlibras.gov.br/doc/index.html`
- Plataforma Colaborativa WikiLibras (LAVID/UFPB): `https://wiki-dth.vlibras.lavid.ufpb.br/`
- Política de Privacidade e Termos de Uso: `https://www.vlibras.gov.br/privacy.html`
- Repositórios públicos do projeto (Software Público Brasileiro / `spbgovbr` / `lavid-ufpb`).

### 1. Disponibilidade do modelo 3D do avatar (Ícaro, Hosana, Guga)
- Os avatares oficiais (**Ícaro**, **Hosana** e **Guga**) são distribuídos integrados ao ecossistema VLibras (player Unity WebGL e pacotes internos de produção do LAVID-UFPB / WikiLibras para colaboradores credenciados).
- O projeto disponibiliza guias de criação/rigging de sinais no **Blender** para colaboradores do **WikiLibras**, mas os arquivos-fonte completos dos personagens oficiais e seus pacotes de animações **não são publicados como banco público de assets CC0/MIT** para reutilização livre em aplicativos de terceiros fora do ecossistema VLibras.

### 2. Formato do modelo e compatibilidade com aplicações web
- **Pipeline de autoria:** Blender (historicamente Blender 2.79 na documentação clássica do WikiLibras, com evolução de rig em versões mais recentes) → exportação em **FBX** → importação na **Unity Engine**.
- **Distribuição na web:** compilado como **Unity WebGL** (`Build/*.wasm`, `*.data`, `*.framework.js`) e **Unity AssetBundles** por sinal/dicionário.
- **Compatibilidade web nativa:** Não é compatível nativamente com bibliotecas leves de WebGL/glTF (como `Three.js` ou `<model-viewer>`) sem conversão manual de malha, rig e clipes de animação — o que exigiria acesso autorizado aos arquivos-fonte originais.

### 3. Tecnologias utilizadas para movimentação do avatar
- **Motor 3D:** Unity Engine (compilado para WebAssembly / WebGL 2.0 no navegador).
- **Animação:** Esqueleto (*skeletal rigging*) articulado para braços, pulsos e dedos (configuração de mão), combinado com *blendshapes* / *morph targets* para expressões faciais (expressões não manuais — ENM) e interpolação/transição entre sinais consecutivos (*coarticulation/blending*).
- **Tradução:** Módulo de Processamento de Linguagem Natural (`vlibras-translate` / tradutor Português → Glosa), que converte frases em português em sequência de glosas antes de enviá-las ao player.

### 4. Como as animações são armazenadas e reproduzidas
- Cada sinal aprovado no WikiLibras passa por revisão linguística e técnica, sendo empacotado em um dicionário de **AssetBundles** hospedado nos servidores do VLibras (CDN oficial).
- No navegador, o widget (`vlibras-plugin.js`) envia o texto selecionado para a API de tradução (Português → Glosa), recebe a sequência de glosas e instrui a instância Unity WebGL a baixar dinamicamente o AssetBundle correspondente a cada glosa e reproduzi-lo no avatar.
- Se uma palavra/termo **não constar no dicionário compilado**, o player executa automaticamente **datilologia** (soletração letra por letra).

### 5. Como acessar os sinais aprovados no WikiLibras
- O **WikiLibras** (`wiki-dth.vlibras.lavid.ufpb.br`) funciona como ferramenta colaborativa de proposição, revisão e validação de sinais para o dicionário do VLibras.
- O acesso aos sinais aprovados em produção ocorre indiretamente por meio da **API/Widget oficial do VLibras** (que consulta o dicionário compilado para tradução de páginas web).
- Não há uma API REST pública oficial documentada que entregue arquivos `.glb`/`.fbx` individuais de sinais aprovados para download e reprodução desacoplada em motores 3D de terceiros.

### 6. Possibilidade de exportar modelo/animações para GLB/GLTF
- **Tecnicamente:** Somente seria viável converter para `.glb`/`.gltf` a partir dos arquivos-fonte no Blender (`.blend`) ou FBX com preservação de rig, ossos dos dedos e *morph targets* faciais — e **nunca** por engenharia reversa/extração de AssetBundles compilados.
- **Juridicamente:** Sem autorização expressa do LAVID-UFPB / MGI, a extração ou conversão dos modelos/animações do VLibras para `.glb`/`.gltf` **não é permitida**.

### 7. Viabilidade de integração em React + Vite
- **Via Widget Oficial VLibras (`vlibras-plugin.js`):** Tecnicamente possível como recurso global de acessibilidade da página (botão lateral flutuante que traduz textos selecionados pelo usuário). Porém, o widget é projetado para **tradução genérica de interface**, não para atuar como player pedagógico controlado quadro a quadro de sinais-termo científicos dentro de cards de quiz.
- **Via Player Unity WebGL embutido customizado:** Tecnicamente frágil e pesado em React + Vite (requer hospedar binários `.wasm`/`.data` volumosos, gerenciar ciclo de vida de instância Unity em SPA, lidar com vazamentos de memória WebGL em troca de rotas e consumir grande volume de RAM).
- **Via `.glb`/`.vrm` nativo (Three.js / `<model-viewer>`):** Altamente viável em React + Vite com *code-splitting* (`React.lazy`), desde que usado com **modelo e animações de licença aberta autorizada** (não os do VLibras).

### 8. Possibilidade de reproduzir animações individuais de sinais
- O player do VLibras aceita envio de glosa individual via ponte JS→Unity quando usado na sua arquitetura própria, mas depende de o sinal existir no dicionário remoto oficial e estar exatamente mapeado pela glosa esperada.
- Ele **não** oferece controle pedagógico fino garantido (como alternar entre variações regionais documentadas de Química, garantir bloqueio de fallback para datilologia sem consultar o dicionário remoto, ou reproduzir sinais-termo acadêmicos externos de INES/IFPB/IFSC/UFSM).

### 9. Licenças de código, modelos 3D e animações
| Camada | Situação de Licença Verificada | Pode reutilizar livremente no QUIMILIBRAS? |
|---|---|---|
| **Código-fonte** (repositórios públicos `spbgovbr` / LAVID-UFPB) | Software livre (**LGPL-3.0 / GPL-3.0**, conforme módulo) | Somente respeitando integralmente os termos copyleft da LGPL/GPL (código-fonte aberto, avisos de licença, compatibilidade). |
| **Modelos 3D dos avatares** (Ícaro, Hosana, Guga) | **Ativos proprietários/institucionais sob Termos de Uso do VLibras** (não cobertos por licença permissiva de redistribuição livre de personagem) | **Não**, sem autorização formal / convênio com LAVID-UFPB / MGI. |
| **Animações e banco de sinais compilados** | Mantidos sob governança do VLibras / WikiLibras / Governo Federal | **Não** para extração, hospedagem própria ou uso fora da finalidade prevista sem autorização expressa. |

> **Regra de conformidade aplicada:** A licença livre (LGPL/GPL) do código-fonte **não** autoriza automaticamente a reutilização dos personagens 3D (Ícaro, Hosana, Guga), de suas texturas/rigs ou do pacote de animações.

### 10. Restrições nos Termos de Uso e Política de Privacidade
- Os Termos de Uso do VLibras estabelecem que a suíte e seus avatares destinam-se **exclusivamente à promoção de acessibilidade digital** (tradução de conteúdos digitais para Libras).
- É vedado utilizar os avatares ou o serviço para fins distintos, modificá-los, redistribuí-los de forma descaracterizada ou acoplá-los comercialmente/institucionalmente fora das condições oficiais sem **autorização prévia** dos responsáveis (LAVID-UFPB / Governo Digital - MGI).
- A Política de Privacidade informa que requisições enviadas ao serviço oficial trafegam pelos servidores do VLibras para tradução; portanto, em ambientes educacionais, deve-se evitar envio de dados pessoais de alunos à API de tradução.

---

## Etapa 2 — Verificação dos 8 Conceitos Químicos no VLibras / WikiLibras

> **Premissa linguística:** Nenhum sinal foi inventado. Tradução automática ou fallback em datilologia **não** configuram validação linguística de um sinal-termo científico.

| # | Conceito Químico | Situação no VLibras / WikiLibras (Tradução Geral) | Risco de Datilologia / Inadequação Pedagógica | Fontes Acadêmicas Recomendadas (Curadoria Real) | Status de Validação Linguística |
|---|---|---|---|---|---|
| 1 | **Átomo** | Termo científico específico; sujeito a ausência no léxico geral ou divergência em relação aos sinais-termo usados no ensino de Química. | **Alto** (risco de datilologia ou sinal genérico sem precisão conceitual). | INES (SinQui), IFPB (LibrasQuim), IFSC, UFSM | **Não validado** via VLibras |
| 2 | **Elemento químico** | Expressão composta técnico-científica; tradutores automáticos tendem a decompor ("ELEMENTO" + "QUÍMICA") em vez de usar sinal-termo consolidado. | **Alto** (composição literal inadequada ou datilologia). | INES (SinQui), IFPB (LibrasQuim), IFSC | **Não validado** via VLibras |
| 3 | **Molécula** | Termo especializado; não há garantia de sinal-termo químico validado e livre de fallback em glosa genérica. | **Alto** (risco de datilologia ou perda de diferenciação visual entre átomo e molécula). | INES (SinQui), IFPB (LibrasQuim), IFSC, UFSM | **Não validado** via VLibras |
| 4 | **Água** | Sinal lexical cotidiano (`AGUA`) existente em dicionários gerais de Libras, inclusive no léxico básico do VLibras. | **Médio** (sinal cotidiano existe, mas requer contextualização científica como substância composta `H₂O` e verificação de variação regional). | UFSC (Glossário Letras-Libras), INES | **Pendente de validação contextual** para Química |
| 5 | **Tabela periódica** | Expressão técnico-escolar composta; risco de tradução literal ("TABELA" + soletração/sinal genérico) sem representar o sinal-termo da área. | **Alto** | INES (SinQui), IFPB (LibrasQuim), IFSC | **Não validado** via VLibras |
| 6 | **Ligação química** | Termo técnico polissêmico ("ligação" pode ser traduzido erroneamente como ligação telefônica/conexão cotidiana por tradutor automático!). | **Crítico** (erro semântico grave em tradução automática). | INES (SinQui), IFPB (LibrasQuim), IFSC | **Não validado** via VLibras |
| 7 | **Substância pura** | Conceito científico composto que exige distinção clara de "mistura"; tradução automática genérica não garante precisão terminológica. | **Alto** | Pesquisa terminológica em andamento (`pending_research`) + validação TILS/surdo | **Não validado** via VLibras |
| 8 | **Reação química** | Expressão científica composta; "reação" em léxico geral pode ser traduzida no sentido comportamental/emocional, não de transformação química. | **Crítico** (erro semântico grave em tradução automática). | INES (SinQui), IFPB (LibrasQuim), IFSC, UFSM | **Não validado** via VLibras |

### Conclusão da Etapa 2
O VLibras **não resolve** a demanda terminológica de Química do QUIMILIBRAS. Especialmente em conceitos polissêmicos como **Ligação química** e **Reação química**, a tradução automática genérica apresenta risco crítico de erro semântico ou fallback para datilologia. A curadoria já estruturada em `docs/CURADORIA_LIBRAS.md` (baseada em INES/SinQui, IFPB/LibrasQuim, IFSC, UFSM e UFSC com validação por profissional de Libras / pessoa surda) continua sendo indispensável.

---

## Etapa 3 — Decisão sobre Protótipo Técnico e Alternativas 3D Compatíveis

### Decisão: Por que NÃO foi criado protótipo com o avatar do VLibras
1. **Impedimento jurídico:** Não há autorização formal do LAVID-UFPB / MGI para extrair, hospedar ou reutilizar o modelo 3D do Ícaro (ou Hosana/Guga) nem suas animações fora do widget oficial de acessibilidade.
2. **Impacto de desempenho no hardware-alvo (Lenovo IdeaPad 1 15AMN7 — Ryzen 5 7520U, ~5,7 GB RAM utilizável, Radeon 610M):**
   - Um player **Unity WebGL** consome tipicamente **20–50+ MB** de payload inicial e **300–600 MB de RAM** na aba do navegador, além de disputa intensa por GPU integrada durante chamadas no Google Meet com compartilhamento de tela em 1080p.
   - Instalar pacotes 3D pesados sem autorização prévia violaria as restrições do projeto e comprometeria a leveza da versão publicada (`https://quimilibras.vercel.app`).

### Alternativas 3D com Licença Aberta (Compatíveis com React + Vite + IdeaPad 1)

Caso o projeto decida investir em um avatar 3D próprio no futuro, estas são as alternativas viáveis, leves e juridicamente seguras:

| Alternativa | Formato Web | Licença | Suporte a Mãos e Expressão Facial | Peso Estimado (Avatar + 1 Sinal) | Adequação ao IdeaPad 1 (5,7 GB RAM) |
|---|---|---|---|---|---|
| **1. Modelo VRM / VRoid Studio + `@pixiv/three-vrm`** | `.vrm` (baseado em `glTF 2.0 / GLB`) | Variável por modelo — possível criar avatar próprio com licença **CC0 / MIT / CC BY 4.0** | **Excelente** (ossos individuais para todos os dedos + *blendshapes* faciais padronizados VRM) | **1,5 MB – 4 MB** (com compressão Draco/KTX2) | **Boa**, se carregado com *lazy-loading* e 1 canvas WebGL ativo por vez |
| **2. MakeHuman / MPFB2 + Blender (Rigify) → GLB** | `.glb` (`glTF 2.0`) | **CC0 1.0** (domínio público para malhas geradas com assets CC0 do MPFB2/MakeHuman) | **Excelente** (controle total sobre anatomia de mãos, dedos e *shape keys* faciais no Blender) | **1 MB – 3 MB** (low/mid-poly otimizado) | **Muito boa** (menor consumo de RAM/GPU entre opções 3D) |
| **3. `<model-viewer>` (Google, Apache-2.0) + `.glb` próprio** | `.glb` | **Apache-2.0** (player) + **CC0/CC BY** (modelo próprio) | **Boa** para reprodução de clipes de animação pré-gravados (play/pause, velocidade, rotação da câmera) | **~200 KB** (player lazy) + **1–3 MB** (modelo) | **Excelente** (muito mais leve que Unity WebGL e sem boilerplate complexo de Three.js) |
| **4. Vídeos curtos de Intérprete Humano (MP4 H.264 / WebM VP9)** *(Alternativa Não-3D — Referência)* | `.mp4` / `.webm` | **CC BY 4.0 / Autorização institucional ou gravação própria** | **Máxima (100% natural)** — expressões não manuais, ritmo, olhar e marcações gramaticais perfeitas | **300 KB – 1,5 MB** por sinal (4–8 s em 720p) | **Ótima** (decodificação por hardware na Radeon 610M, zero sobrecarga WebGL) |

> **Nota sobre Ready Player Me:** Embora popular para avatares `.glb`, seus termos comerciais/educacionais sofrem alterações frequentes e impõem restrições de licenciamento (como uso não comercial / atribuição específica). Para um projeto educacional público e duradouro como o QUIMILIBRAS, **MPFB2/MakeHuman (CC0)** ou **VRM autoral (CC0/MIT)** oferecem segurança jurídica muito superior.

---

## Etapa 4 — Plano de Integração Futura no QUIMILIBRAS

O QUIMILIBRAS já possui uma arquitetura limpa de curadoria em:
- [src/types/game.ts](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/types/game.ts) (`LibrasMediaAsset`, `LibrasVideoMetadata`, `isLibrasMediaApproved`)
- [src/data/libras.ts](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/data/libras.ts) (`LIBRAS_QUESTIONS`)
- [src/components/game/LibrasMediaFrame.tsx](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/components/game/LibrasMediaFrame.tsx)
- [src/pages/LibrasGame.tsx](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/pages/LibrasGame.tsx)

### 4.1 Metadados Obrigatórios por Animação 3D

Quando houver uma animação 3D devidamente autorizada e validada linguisticamente, cada animação deverá carregar obrigatoriamente os seguintes metadados (espelhando e estendendo `LibrasVideoMetadata`):

```ts
export interface LibrasAvatar3DMetadata {
  /** Conceito químico associado (ex.: 'Átomo', 'Ligação química') */
  concept: string
  /** Identificação do sinal-termo / glosa validada (nunca datilologia disfarçada) */
  sign: string
  /** Origem institucional ou projeto criador do ativo 3D/animação */
  origin: string
  /** Autor da modelagem/animação e/ou intérprete de referência */
  author: string
  /** Licença explícita (ex.: 'CC0-1.0', 'CC-BY-4.0', 'Autorização institucional expressa') */
  license: string
  /** Link, protocolo, termo assinado ou evidência verificável de autorização */
  authorizationEvidence: string
  /** Registro da validação linguística (quem validou: pessoa surda / TILS / especialista) */
  linguisticValidation: string
  /** Observações sobre variação regional ou contexto escolar do sinal */
  regionalVariation: string
  /** Caminho local (/assets/libras-3d/atomo.glb) ou URL HTTPS confiável */
  fileOrUrl: string
}
```

### 4.2 Extensão Não-Invasiva do Modelo de Dados Atual

Para manter 100% de compatibilidade com o modo offline, o modo apresentação (Google Meet) e o multiplayer ao vivo (Supabase), a integração futura deverá:

1. **Estender `LibrasMediaType`** em `src/types/game.ts` de `'video' | 'image'` para `'video' | 'image' | 'avatar-3d'`.
2. **Adicionar campo opcional `avatar3d?: LibrasAvatar3DMetadata`** em `LibrasMediaAsset`.
3. **Atualizar a guarda de aprovação (`isLibrasMediaApproved`)** para exigir, no caso de `avatar-3d`, todos os campos obrigatórios preenchidos (`fileOrUrl`, `license`, `authorizationEvidence`, `linguisticValidation`). Sem esses campos, a interface continua exibindo o estado seguro de curadoria/fallback sem nunca renderizar animação não validada.
4. **Carregamento sob demanda (*Lazy Loading*) em `LibrasMediaFrame.tsx`:**
   - Criar um componente isolado `Avatar3DViewer.tsx` importado via `React.lazy(() => import('./Avatar3DViewer'))`.
   - Assim, usuários no modo Química, Conexão Inclusiva ou Multiplayer (ou em dispositivos mais simples) **não baixam nenhum byte** do motor 3D se não houver avatar ativo.
   - Incluir controles pedagógicos obrigatórios: **Play/Pause**, **Repetir**, **Velocidade (0,5x / 0,75x / 1x)**, **Ângulo frontal/lateral leve** e **fallback automático para vídeo/legenda** caso o navegador não suporte WebGL.

### 4.3 Fluxo de Exibição no `LibrasGame` e no Multiplayer
- **Prioridade de mídia:** `Vídeo humano validado` → `Avatar 3D validado (se habilitado)` → `Estado de curadoria com legenda contextual` (comportamento atual já testado e aprovado).
- **Zero impacto no backend Supabase:** As Edge Functions e o Realtime Broadcast enviam apenas o `questionId`/índice da questão; o asset 3D seria servido estaticamente pela CDN da Vercel ou storage estático, sem aumentar o tráfego do banco ou do Realtime.

---

## Etapa 5 — Análise de Custos, Dependências e Recomendação Técnica Final

### Custos e Dependências Comparados

| Critério | VLibras (Unity WebGL) | Avatar 3D Aberto (`.glb`/`.vrm` + `<model-viewer>` / Three.js) | Vídeos Reais de Intérprete (MP4/WebM) |
|---|---|---|---|
| **Custo de licença** | Requer parceria/autorização formal (tempo institucional incerto) | Gratuito (CC0 / MIT / Apache-2.0) | Gratuito (parceria acadêmica / gravação própria CC BY) |
| **Custo de produção de sinais de Química** | Depende de submissão e fila de aprovação no WikiLibras | **Alto** (exige animador 3D + consultoria de TILS/surdo para cada sinal) | **Baixo/Médio** (gravação direta com intérprete/surdo em fundo neutro) |
| **Dependências de frontend** | Runtime Unity WebGL (pesado, 20–50+ MB) | `@google/model-viewer` (~200 KB lazy) ou `three` + `@pixiv/three-vrm` (~500 KB lazy) | **Zero dependências extras** (`<video>` HTML5 nativo) |
| **Qualidade linguística (ENM / expressões faciais)** | Média (limitações de tradução automática e rig genérico) | Média-Alta (depende fortemente da qualidade da animação manual/mocap) | **Máxima** (naturalidade total da Libras) |
| **Desempenho no Lenovo IdeaPad 1 (5,7 GB RAM + Google Meet)** | **Ruim** (alto risco de travamento e queda de FPS) | **Bom** (com lazy-loading e malha otimizada < 3 MB) | **Excelente** (leve, imediato e decodificado por hardware) |

### Recomendação Técnica Final

1. **Curto Prazo (Recomendação Principal — Ação Imediata):**
   - **Não incorporar o avatar do VLibras** nem instalar bibliotecas 3D pesadas agora.
   - Priorizar a **gravação própria ou autorização formal de vídeos curtos em MP4/WebM** com tradutor-intérprete de Libras (TILS) / pessoa surda para os 8 conceitos prioritários já mapeados em [docs/CURADORIA_LIBRAS.md](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/docs/CURADORIA_LIBRAS.md).
   - Essa abordagem oferece a **maior fidelidade linguística**, **zero risco jurídico**, **zero novas dependências** e o **melhor desempenho** tanto em celulares de alunos quanto no IdeaPad 1 durante apresentações no Google Meet.

2. **Médio Prazo (Opcional — Se o Avatar 3D for Diferencial Desejado):**
   - **Caminho A (Parceria Oficial):** Formalizar contato institucional com o **LAVID-UFPB / MGI** para verificar a possibilidade de uso autorizado de recursos do VLibras ou contribuição dos sinais-termo de Química ao **WikiLibras**.
   - **Caminho B (Avatar 3D Aberto Próprio — Mais Ágil e Leve):** Utilizar um modelo humanoide **CC0** (MakeHuman/MPFB2 ou VRM autoral) exportado em `.glb` (< 3 MB), animado sob supervisão de profissional de Libras e exibido via `<model-viewer>` em *lazy-loading*, seguindo exatamente o contrato `LibrasAvatar3DMetadata` definido na Etapa 4.

3. **Acessibilidade Geral da Página (Separado do Quiz):**
   - Caso queira oferecer o **Widget oficial do VLibras** apenas como ferramenta auxiliar de leitura da interface (menus, botões, instruções gerais — e **nunca** como gabarito ou demonstração oficial de sinais-termo químicos), isso pode ser avaliado separadamente como recurso opcional desativável, mantendo aviso claro de que a tradução automática não substitui os sinais-termo validados de Química.
