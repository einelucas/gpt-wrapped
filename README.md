# GPT Wrapped ✦

Seu ano de conversas com o ChatGPT, em um vídeo vertical animado de **60 segundos** (ou a duração que você escolher).

Projeto independente, escrito do zero e inspirado no conceito do [Claude Wrapped](https://github.com/arthurandradefr/claude-wrapped), de Arthur Andrade. Não é um produto oficial da OpenAI. Nenhum trecho do código, mascote ou histórico pessoal de terceiros é distribuído neste repositório.

## Como usar

1. No ChatGPT, abra **Configurações → Controles de dados → Exportar dados**.
2. Solicite a exportação e baixe o ZIP recebido por e-mail.
3. Abra o GPT Wrapped, arraste o ZIP para a área de importação (ou selecione apenas os arquivos `conversations.json` / `conversations-000.json`, etc.).
4. Escolha o ano, nome, paleta, qualidade e duração. Adicione um destaque pessoal, se quiser.
5. Confira a prévia, gere o vídeo e baixe o resultado.

Use o modo demonstração para experimentar com dados fictícios, sem precisar enviar um histórico.

## Executar localmente

Requer Node.js 22.12+ e npm. Nenhuma chave de API, conta ou banco de dados.

```bash
git clone https://github.com/einelucas/gpt-wrapped.git
cd gpt-wrapped
npm ci
npm run dev
```

Abra a URL exibida pelo Vite. Para uma versão estática:

```bash
npm test
npm run typecheck
npm run build
npm run preview
```

A pasta `dist/` pode ser hospedada em GitHub Pages, Vercel, Netlify ou qualquer serviço estático com HTTPS. No Vercel, use Vite, build `npm run build` e diretório `dist`.

## Funcionalidades

- Importação de ZIP, inclusive ZIP64, e arquivos JSON divididos em partes.
- Leitura em fluxo, em um Web Worker; não extrai imagens, áudio ou outros anexos.
- Seleção de ano, 30–90 segundos, 720p/1080p, três paletas, nome opcional.
- Prévia interativa, navegação por cenas e destaque opcional com imagem.
- Exportação de vídeo sem áudio, 9:16, 30 FPS na geração por WebCodecs.
- MP4/H.264 quando o navegador fornece codificador compatível; alternativa WebM quando não fornece. A gravação de fallback acontece em tempo real e pode ter taxa de quadros variável. Mantenha a aba visível.
- Download sem enviar o histórico a servidores.

Para converter WebM para MP4 em um computador com FFmpeg:

```bash
ffmpeg -i GPT-Wrapped-2026.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart GPT-Wrapped-2026.mp4
```

## Como as métricas são calculadas

- Mensagens dos papéis `user` e `assistant`, tipos de texto ou texto multimodal, sem duplicar IDs. As ramificações e respostas regeneradas presentes no arquivo entram uma vez cada. Respostas de assistente vazias e mensagens ocultas são ignoradas.
- Conversas distintas com atividade no ano selecionado.
- Dias ativos, maior sequência diária e horário de pico com base nas mensagens de usuário, no fuso do dispositivo.
- Palavras de texto identificadas por letras Unicode; o total pode incluir código ou texto colado.
- Horas estimadas: soma dos intervalos de até 15 minutos entre mensagens de uma mesma conversa no ano. Não equivale a tempo real de uso e pode contar sessões simultâneas.
- O período depende dos dados existentes no seu arquivo de exportação. Não calcula custos nem tokens não registrados.

## Privacidade e limites

Todo o histórico é processado no navegador, sem upload, API, cookies, telemetria ou servidor de análise. O importador mantém apenas uma conversa JSON de cada vez, mais os agregados e IDs necessários à deduplicação. Não inclui mensagens privadas no vídeo. O arquivo ZIP pode ser grande porque costuma trazer anexos: apenas os JSON de conversas interessam. Uma conversa individual acima de 128 Mi caracteres é rejeitada para evitar esgotar memória. Arquivos enormes podem exceder recursos do dispositivo; nesses casos, prefira um computador ou importe os JSON separadamente. Não publique imagens, nomes ou destaques pessoais sem revisar o vídeo.

## Créditos

- Conceito de Wrapped para assistentes de IA: [arthurandradefr/claude-wrapped](https://github.com/arthurandradefr/claude-wrapped).
- Interface: Vue 3, TypeScript, Vuetify, Lucide e Manrope (Fontsource, OFL).
- Ícones de marca: OpenAI (ativo oficial) e GitHub (Simple Icons); marcas de seus respectivos titulares.
- Implementação original: Canvas 2D, Web Workers e WebCodecs.
- Dependências: Vite, zip.js (BSD-3-Clause), mp4-muxer (MIT; biblioteca legada, usada nesta versão para empacotamento H.264).

## Licença

MIT para o código original deste projeto. Marcas de terceiros pertencem aos respectivos titulares.
