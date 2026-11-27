# Animação Experimental 01 — ÁTOMO (Estudo Técnico de Rig)

**Identificação oficial no Estúdio 3D:** `ÁTOMO — ESTUDO EXPERIMENTAL 01`  
**Status obrigatório:** **`REPRODUÇÃO EXPERIMENTAL — NÃO VALIDADA LINGUISTICAMENTE.`**  
**Arquivo gerador:** [src/avatar/experimentalClips.ts](file:///C:/Users/ruand/.gemini/antigravity/scratch/quimilibras/src/avatar/experimentalClips.ts)  
**Rota de visualização e edição:** `/avatar-3d` (Estúdio de Animação 3D)  
**Integração ao `LibrasGame`:** **Não realizada** (aguarda validação linguística humana pelo Dossiê `docs/DOSSIE_VALIDACAO_ATOMO.md`).

---

## 1. Referência Utilizada e Justificativa da Escolha

- **Referência prioritária adotada:** **Sousa e Silveira (2011)** — *Terminologias Químicas em Libras: A Utilização de Sinais na Aprendizagem de Alunos Surdos*, *Química Nova na Escola* (QNEsc), v. 33, n. 1, **página 44** (`https://qnesc.sbq.org.br/online/qnesc33_1/06-PE6709.pdf`).
- **Descrição literal utilizada como base técnica:**
  - *Item 1 (Átomo):* *"Movimento circular da mão direita na configuração do sinal 'elétron' (para representar os elétrons na eletrosfera), em torno da mão esquerda com configuração de uma esfera (para representar o núcleo)."*
  - *Item 3 (Elétron):* *"Mão direita em Y horizontal, palma para baixo..."*
- **Justificativa da escolha para o estudo experimental:**
  1. É a única das três fontes analisadas que apresenta **descrição fonológica explícita em texto + duas fotografias abertas** dos componentes básicos (núcleo esférico na mão esquerda + configuração `Y` horizontal na mão direita em movimento circular).
  2. Permite testar a capacidade do rig do QUIMILIBRAS (30 falanges + IK de 2 ossos + interpolação `Quaternion.slerp`) sem extrair, copiar ou rotoscopiar nenhum vídeo protegido por direitos autorais (INES) e sem adotar uma gravação estudantil ainda não auditada (UFSM).

---

## 2. Configuração das Mãos Reproduzida

- **Mão esquerda (núcleo — esfera/arredondada):**
  - Posicionada de forma estável no espaço neutro central (`leftHandIK: { enabled: true, x: 0.04, y: 1.26, z: 0.27 }`).
  - Todos os cinco dedos flexionados de maneira harmônica formando uma esfera compacta (polegar levemente curvado sobre a lateral; indicador, médio, anelar e mínimo com curvatura progressiva de `0.84` a `0.98 rad`).
- **Mão direita (elétron — aproximação de `Y` horizontal):**
  - **Polegar** estendido e aberto (`proximal: 0.04, middle: 0.04, distal: 0.02, spread: 0.36`).
  - **Indicador, Médio e Anelar** flexionados junto à palma (`proximal: 1.32, middle: 1.42, distal: 1.08`).
  - **Mínimo** estendido e aberto lateralmente (`proximal: 0.04, middle: 0.04, distal: 0.02, spread: -0.32`).
  - Pulso orientado horizontalmente com palma voltada para baixo/dentro (`rightHand: { x: 0.12, y: -0.24, z: 0.14 }`).

---

## 3. Movimento e Estrutura da Linha do Tempo (9 Keyframes Editáveis)

Duração total: **`4.30 s`** (todos os keyframes são editáveis no Estúdio `/avatar-3d`, compatíveis com schema JSON `1.0`, `1.1` e `1.2`):

| Tempo | Keyframe | Descrição Técnica | Curva |
|---|---|---|---|
| `0.00s` | Pose inicial (neutra) | Braços relaxados em repouso frontal | `smootherStep` |
| `0.55s` | Preparação / Antecipação | Mão esquerda sobe ao centro do peito (esfera); mão direita assume `Y` horizontal à direita/acima | `anticipateSettle` |
| `1.05s` | Órbita — Topo | Mão direita passa pelo quadrante superior (`y = 1.38m, z = 0.32m`) | `smootherStep` |
| `1.55s` | Órbita — Esquerda/Frente | Mão direita contorna o lado externo/frontal da mão esquerda (`x = 0.16m, z = 0.37m`) com folga segura anti-colisão | `smootherStep` |
| `2.05s` | Órbita — Base | Mão direita passa abaixo da mão esquerda (`y = 1.13m, z = 0.32m`) | `smootherStep` |
| `2.55s` | Órbita — Direita | Mão direita retorna ao quadrante direito (`x = -0.11m, y = 1.26m, z = 0.27m`) | `smootherStep` |
| `3.05s` | Órbita — Fechamento | Completa o ciclo circular acima da mão esquerda (`y = 1.37m, z = 0.32m`) | `smootherStep` |
| `3.60s` | Finalização / Acomodação | Breve estabilização natural antes de recolher os braços | `anticipateSettle` |
| `4.30s` | Retorno à posição neutra | Ambas as mãos retornam suavemente à postura neutra inicial | `smootherStep` |

---

## 4. Expressões Faciais e Elementos NÃO Inventados

- **Expressão facial:** Mantida **estritamente neutra** em todos os keyframes como **decisão técnica provisória, não linguística**, pois a referência de Sousa e Silveira (2011, p. 44) não documenta expressões não manuais (ENM) específicas para o sinal.
- **Elementos não documentados que NÃO foram inventados:**
  - Não foi adicionada tremulação rápida de dedos não verificada em vídeo para *Átomo*;
  - Não foram adicionadas expressões faciais ou movimentos de boca/bochechas;
  - Não foi definido número definitivo de voltas (utilizado 1 ciclo completo limpo como estudo técnico editável).

---

## 5. Limitações do Rig Observadas

- **Configuração `Y` do polegar e mínimo:** No rig VALID (`quimilibras-avatar.glb`), a abertura lateral (*spread*) do polegar e do dedo mínimo é limitada pela anatomia base dos ossos metacarpais/falângicos, produzindo uma aproximação anatômica limpa de `Y` horizontal que poderá ser refinada após feedback dos avaliadores surdos.
- **IK de 2 ossos sem colisão física:** A ausência de atravessamento entre as mãos é garantida geometricamente pela folga mínima de `~11–14 cm` nos alvos espaciais da órbita, não por detecção física de colisão em tempo real.

---

## 6. Diferenças em Relação aos Vídeos do INES e da UFSM

- **Em relação ao SinQui / TV INES (`https://youtu.be/uW3w7jOu4zU`, `00:11–00:13.2`):** O estudo experimental não reproduz a datilologia prévia (`A-T-O-M-O`), nem o encontro bimanual fechado com ENM marcantes observado no vídeo do INES.
- **Em relação à UFSM / NTE Tube (`https://ntetube.nte.ufsm.br/v/1726584577`, `02:27–02:30.5`):** Embora compartilhe a ideia espacial de mão direita contornando a mão esquerda no centro do peito, o estudo experimental utiliza a **configuração aproximada em `Y` horizontal** (Sousa & Silveira, 2011) em vez do **dedo indicador estendido** observado no vídeo da UFSM.
