# Protótipo Visual — Avatar 3D QUIMILIBRAS

**Projeto:** QUIMILIBRAS  
**Rota isolada de demonstração:** `/avatar-3d`  
**Componente isolado:** [src/components/game/LibrasAvatar3D.tsx](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/components/game/LibrasAvatar3D.tsx)  
**Página isolada:** [src/pages/AvatarPrototype.tsx](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/pages/AvatarPrototype.tsx)  
**Modelo 3D:** [public/models/quimilibras-avatar.glb](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/public/models/quimilibras-avatar.glb)

> **Aviso linguístico:** Todas as movimentações presentes neste protótipo são **animações técnicas neutras para validação do esqueleto (rig)** e **não representam sinais de Libras**. Nenhum sinal foi inventado ou associado a conceitos químicos nesta etapa.

---

## 1. Modelo Utilizado e Aparência

- **Origem:** Biblioteca acadêmica aberta **VALID — Validated Avatar Library for Inclusion and Diversity** (University of Central Florida & Google), repositório convertido para glTF/GLB [`c-frame/valid-avatars-glb`](https://github.com/c-frame/valid-avatars-glb).
- **Asset base selecionado:** `Hispanic_M_2_Casual.glb`, hospedado localmente em `public/models/quimilibras-avatar.glb`.
- **Não reutiliza nenhum ativo do VLibras** (nem Ícaro, Hosana, Guga ou AssetBundles do VLibras).
- **Características visuais implementadas:**
  - Personagem humanoide masculino adulto, estilo 3D semirrealista e amigável.
  - Proporções anatômicas naturais, enquadramento padrão da **cintura para cima**.
  - Rosto detalhado com olhos separados (`h_L_eye`, `h_R_eye`), sobrancelhas, nariz, boca e **65 morph targets faciais** já prontos no rig para futuras expressões não manuais (ENM).
  - Mãos anatomicamente modeladas com **5 dedos articulados individualmente em cada mão** (polegar, indicador, médio, anelar e mínimo — 3 falanges ativas por dedo, totalizando 30 ossos de falanges dentro de um esqueleto completo de **114 ossos**).
  - **Camiseta azul-marinho:** adaptação cromática aplicada em tempo de carregamento sobre a textura da camiseta (`Body_color_file`), preservando 100% da pele, rosto, cabelo, olhos e dobras naturais do tecido.
  - Fundo neutro claro (`#e8edf3`) com opção de alternância para fundo neutro escuro (`#1f2937`).

---

## 2. Licença e Conformidade

| Recurso | Origem | Licença | Compatibilidade |
|---|---|---|---|
| **Modelo 3D (`quimilibras-avatar.glb`)** | VALID (`c-frame/valid-avatars-glb` — Copyright © 2022 Tiffany Do / UCF & Google) | **MIT License** | Totalmente compatível com uso educacional, modificação e redistribuição com aviso de licença. |
| **Three.js (`three`)** | mrdoob / Three.js | **MIT License** | Compatível. |
| **React Three Fiber (`@react-three/fiber@9`)** | Poimandres | **MIT License** | Compatível com React 19. |
| **Drei (`@react-three/drei@10`)** | Poimandres | **MIT License** | Compatível com React 19. |

---

## 3. Tecnologias e Arquitetura

- **Formato 3D:** `GLB` (`glTF 2.0` binário com compressão `EXT_meshopt_compression`, `KHR_mesh_quantization` e texturas `EXT_texture_webp`).
- **Decodificador local:** `useGLTF(modelUrl, false, true)` — utiliza o decodificador **Meshopt local** (`three-stdlib`), sem depender de CDNs externas (Draco/gstatic desabilitado).
- **Renderização WebGL:** `Three.js` + `@react-three/fiber@9` + `@react-three/drei@10` (`OrbitControls`).
- **Carregamento sob demanda (*Lazy Loading*):** tanto a rota `/avatar-3d` em [src/App.tsx](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/App.tsx) quanto o componente `LibrasAvatar3D` em [src/pages/AvatarPrototype.tsx](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/pages/AvatarPrototype.tsx) usam `React.lazy` + `Suspense`. Os modos principais (`Home`, `LibrasGame`, `ChemistryGame`, `InclusiveGame`, `PresentationMode` e Multiplayer) **não baixam nenhum byte** do motor 3D.
- **Preparação para hardware modesto (Lenovo IdeaPad 1 15AMN7 / celulares):**
  - `dpr={[1, 1.5]}` para evitar sobrecarga de preenchimento de pixels em telas de alta densidade e GPU integrada Radeon 610M.
  - Sem pós-processamento pesado (*bloom*, SSAO ou sombras volumétricas).
  - Iluminação de estúdio em 3 pontos (hemisférica + 3 luzes direcionais leves) garantindo ótima leitura de rosto, mãos e dedos com baixo custo de GPU.

---

## 4. Tamanho dos Arquivos

| Arquivo / Chunk | Tamanho em Disco | Tamanho Gzip | Carregamento |
|---|---|---|---|
| `public/models/quimilibras-avatar.glb` | **1,74 MB** (1.782,4 KB) | — (já comprimido via Meshopt + WebP) | Sob demanda apenas ao abrir `/avatar-3d` (abaixo da meta de 3 MB) |
| `dist/assets/AvatarPrototype-*.js` | 10,79 KB | 3,24 KB | Lazy chunk da rota `/avatar-3d` |
| `dist/assets/LibrasAvatar3D-*.js` | 1.030,04 KB | 279,61 KB | Lazy chunk carregado apenas dentro de `/avatar-3d` |

---

## 5. Funcionalidades Implementadas

- **Visualização frontal cintura para cima** com opção de **Close nas mãos** para inspeção dos 5 dedos.
- **Rotação controlada** (`OrbitControls` limitado a ±45° horizontal e inclinação vertical moderada, evitando perder a orientação frontal) e **zoom moderado** (`0.55` a `2.1`).
- **Botão de recentralização** da câmera e controle de velocidade (`0.5x`, `1x`, `1.5x`) e reprodução (`Pausar` / `Reproduzir`).
- **Indicador visual de carregamento** durante o download/decodificação do `.glb`.
- **Tratamento de falhas:** `AvatarErrorBoundary` com botão de tentativa de recarga + detecção prévia de suporte a WebGL com mensagem acessível de fallback.
- **5 testes neutros do rig (com selo obrigatório `"Animação técnica — não representa um sinal de Libras."`):**
  1. `Postura neutra` (respiração suave e braços em repouso frontal)
  2. `Movimento dos braços` (elevação e articulação suave de ombros, braços e antebraços)
  3. `Flexão individual dos dedos` (teste sequencial independente dos 5 dedos em cada mão)
  4. `Abrir e fechar mãos` (abertura e fechamento sincronizados das mãos)
  5. `Movimento da cabeça` (rotação e inclinação neutras de pescoço e cabeça)

---

## 6. Testes e Validações Realizadas

- `npm run typecheck` (`tsc --noEmit`): **0 erros**.
- `npm run build` (`tsc -b && vite build`): **sucesso** (chunk 3D isolado).
- **Renderização real em Chromium Headless com WebGL (`http://127.0.0.1:4173/avatar-3d`):**
  - Modelo carregado com sucesso (`114 ossos` reportados no painel, `loading: false`, `err: false`).
  - **0 erros no console** (apenas aviso interno de depreciação de `THREE.Clock` do `@react-three/fiber` com `three` recente, sem impacto funcional).
  - **Responsividade mobile (`390×844`):** `scrollWidth: 390` === `innerWidth: 390` (**zero rolagem horizontal indevida**).
- **Isolamento preservado:** nenhuma alteração em `LibrasGame`, `ChemistryGame`, `InclusiveGame`, `Results`, `PresentationMode`, Multiplayer ou Supabase.

---

## 7. Limitações Atuais

- **Sem Blender instalado localmente neste ambiente:** a personalização da camiseta para azul-marinho foi feita via processamento leve em `<canvas>` na textura do material ao carregar o GLB (em vez de rebake estático no `.glb` via Blender). Em uma etapa futura no Blender, essa textura poderá ser gravada diretamente no `.glb` para eliminar até mesmo esses ~10 ms iniciais.
- **Sem sinais reais de Libras nesta etapa:** conforme definido no escopo, existem apenas movimentos neutros de validação do esqueleto.
- **Expressões faciais ainda neutras:** embora o modelo já traga 65 *morph targets* faciais prontos, eles não foram acionados nesta etapa técnica.

---

## 8. Próximas Etapas para Animações Reais de Libras

1. **Produção de clipes de animação (`.glb` / `AnimationClip`) no Blender:** importar `public/models/quimilibras-avatar.glb` no Blender e animar cada sinal-termo químico (configuração de mão, ponto de articulação, movimento, orientação da palma e expressões não manuais via *shape keys*), sempre com referência direta de intérprete de Libras (TILS) / pessoa surda.
2. **Validação linguística obrigatória:** aprovar cada animação com profissional qualificado de Libras / comunidade surda, registrando todos os metadados exigidos (`concept`, `sign`, `origin`, `author`, `license`, `authorizationEvidence`, `linguisticValidation`, `regionalVariation`, `fileOrUrl`).
3. **Integração progressiva ao `LibrasGame`:** conectar o `LibrasAvatar3D` como opção complementar aos vídeos reais no `LibrasMediaFrame.tsx`, preservando sempre o carregamento sob demanda e o fallback para vídeo/legenda.
