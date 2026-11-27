# Relatório de Curadoria e Incorporação de Vídeos em Libras — QUIMILIBRAS

Este documento registra o levantamento institucional, a análise de direitos autorais, o protocolo de validação linguística e o status atual de cada um dos oito conceitos prioritários de Química em Língua Brasileira de Sinais (Libras) no **QUIMILIBRAS**.

---

## 1. Princípios Éticos, Linguísticos e Jurídicos

1. **Nenhum sinal é inventado** nem substituído por gestos improvisados ou animações genéricas.
2. **Datilologia não é equivalente automático a sinal-termo lexical.**
3. **Ilustrações científicas** (estruturas moleculares em SVG) **nunca são apresentadas como sinais em Libras**.
4. **Vídeo publicamente acessível não significa vídeo de uso livre**: nenhum vídeo de terceiros é baixado, hospedado ou embutido sem licença compatível (ex.: Creative Commons verificada) ou autorização expressa dos autores/instituições.
5. **Dupla exigência para aprovação (`status: 'approved'`)**:
   - Autorização ou licença comprovada (`licenseEvidence` preenchido).
   - Validação linguística documentada por profissional qualificado de Libras e, preferencialmente, pessoa surda com domínio de terminologia científica (`validatedBy` preenchido).
6. **Materiais CC BY-NC-SA 4.0**: quando incorporados, exibem autoria, instituição, licença, eventuais adaptações e respeitam o uso não comercial com compartilhamento pela mesma licença.

---

## 2. Fontes Institucionais Pesquisadas

| Fonte | Instituição | URL Institucional | Tipo de Acervo | Situação de Licença / Uso Externo |
|---|---|---|---|---|
| **SinQui (Sinalizando Química)** | INES (DEBASI / DIDAPS) | https://www.gov.br/ines | Vídeos de sinais-termo e explicações bilíngues com legendas em português | Recurso educacional de instituição pública federal; sem licença CC explícita verificada por vídeo para incorporação externa direta sem autorização. |
| **LibrasQuim** | IFPB (Campus João Pessoa / parceria UFPB) | https://www.ifpb.edu.br | Glossário/aplicativo com vídeos e fichas técnicas de Química | Possui **registro de propriedade intelectual e ISBN**; requer autorização formal expressa do IFPB para incorporação. |
| **Glossário Acadêmico de Química em Libras** | IFSC (Câmpus Palhoça Bilíngue — ProfEPT) | https://www.ifsc.edu.br | Glossário bilíngue digital (dissertação de Karina Zaia Machado Raizer e núcleo bilíngue) | Produto educacional de acesso aberto; licença individual por vídeo e URL embeddable pendentes de confirmação documental. |
| **Sinalário de Química (NTE Tube)** | UFSM (Núcleo de Tecnologia Educacional) | https://www.ufsm.br | Vídeos de sinais-termo de Ciências da Natureza / Química | Portal institucional; requer confirmação de termos de incorporação externa e autoria individual por vídeo. |
| **Glossário Letras-Libras** | UFSC | https://glossario.libras.ufsc.br | Banco de vídeos lexicográficos organizados por parâmetros da Libras | Portal acadêmico de consulta; sem licença aberta de redistribuição incorporada verificada. |
| **eduCAPES & Repositórios Federais** | CAPES / FURG / UFC / IFRS | https://educapes.capes.gov.br | Produtos educacionais e REAs frequentemente sob **CC BY-NC-SA 4.0** | Melhor canal para curadoria humana localizar objetos educacionais com licença CC explícita e baixar/incorporar com atribuição formal. |

---

## 3. Situação dos 8 Conceitos Prioritários

| # | Conceito | Fontes Encontradas | Tipo de Material Documentado | Licença / Autorização | Validação Linguística | Status no Código (`src/data/libras.ts`) |
|---|---|---|---|---|---|---|
| 1 | **Átomo** | INES (SinQui), IFPB (LibrasQuim), IFSC, UFSM | Sinal-termo | Pendente de autorização / evidência de licença | Pendente | `pending_permission` |
| 2 | **Molécula** | INES (SinQui), IFPB (LibrasQuim), IFSC, UFSM | Sinal-termo | Pendente de autorização / evidência de licença | Pendente | `pending_permission` |
| 3 | **Água** | UFSC (Glossário Letras-Libras), INES | Sinal-termo lexical | Pendente de autorização para incorporação | Pendente (contextualização química) | `pending_permission` |
| 4 | **Elemento químico** | IFPB (LibrasQuim), INES (SinQui), IFSC | Sinal-termo (variação contextual) | Pendente de autorização (PI no LibrasQuim) | Pendente | `pending_permission` |
| 5 | **Tabela periódica** | INES (SinQui), IFPB (LibrasQuim), IFSC | Sinal-termo | Pendente de autorização / evidência de licença | Pendente | `pending_permission` |
| 6 | **Ligação química** | IFPB (LibrasQuim), UFSM (NTE Tube), IFSC, UFSC | Sinal-termo (alta variação regional) | Pendente de autorização | Pendente | `pending_permission` |
| 7 | **Reação química** | INES (SinQui), IFPB (LibrasQuim), UFSM | Sinal-termo | Pendente de autorização / evidência de licença | Pendente | `pending_permission` |
| 8 | **Substância pura** | Levantamento em andamento (INES / IFSC / eduCAPES) | Pendente | Sem vídeo específico identificado | Pendente | `pending_research` |

- **Vídeos efetivamente incorporados e aprovados (`approved`)**: **0 de 8**.
- **Vídeos em área de consulta aguardando validação linguística (`pending_linguistic_validation`)**: **0 de 8**.

---

## 4. Ações que Dependem de Participação Humana

Para substituir progressivamente os 8 espaços por vídeos reais aprovados, existem dois caminhos recomendados:

### Caminho A — Gravação Própria Universitária (Mais Rápido e 100% Livre de Restrições)
1. Convidar um(a) tradutor-intérprete de Libras (TILS) e, preferencialmente, um(a) professor(a) ou pesquisador(a) surdo(a) da universidade.
2. Consultar os sinais-termo de referência no **SinQui (INES)**, **IFSC** e **UFSC** respeitando as variações regionais da comunidade surda local.
3. Gravar 8 vídeos curtos (3–8s, 720p, fundo neutro, enquadramento da cintura para cima preservando expressões não-manuais) em formato `.mp4` ou `.webm` (< 1,5 MB cada) e salvar em `public/media/libras/`.
4. Registrar termo de cessão/licença **CC BY-NC-SA 4.0** e preencher `videoUrl`, `creator`, `license`, `licenseEvidence`, `validatedBy` e `status: 'approved'` em `src/data/libras.ts`.

### Caminho B — Solicitação de Autorização Institucional / Curadoria eduCAPES
1. Entrar em contato formal com as coordenações de **INES (DEBASI/SinQui)**, **IFPB (LibrasQuim)**, **IFSC (Palhoça Bilíngue)** ou **UFSM (NTE)** solicitando autorização de incorporação educacional não comercial no QUIMILIBRAS.
2. Alternativamente, selecionar vídeos individuais no **eduCAPES** que possuam licença explícita **CC BY-NC-SA 4.0** ou **CC BY 4.0** e submetê-los à validação linguística por especialista antes de alterar o status de `pending_linguistic_validation` para `approved`.
