# Mídias Validadas de Libras — QUIMILIBRAS

Esta pasta armazena vídeos e imagens **validados** de sinais em Língua Brasileira de Sinais (Libras) para os conceitos químicos da plataforma.

## Diretrizes de Curadoria
1. **Nunca invente sinais**: utilize apenas sinais validados por intérpretes de Libras, professores surdos ou glossários acadêmicos reconhecidos (ex.: Glossário de Química em Libras / INES / UFSC).
2. **Enquadramento**: mantenha boa iluminação, fundo neutro e enquadramento amplo da cintura para cima, preservando expressões faciais/não-manuais e configurações de mão.
3. **Otimização para desempenho**:
   - Vídeos: formato `.mp4` (H.264) ou `.webm` (VP9), resolução 720p, duração curta (3–8s), idealmente abaixo de 1,5 MB.
   - Imagens: formato `.webp` ou `.jpg`, largura máxima de 960px.
4. **Integração**: após salvar o arquivo nesta pasta (ex.: `public/media/libras/atomo.mp4`), atualize o item correspondente em `src/data/libras.ts` com `mediaStatus: 'verified'` e `mediaUrl: '/media/libras/atomo.mp4'`.
