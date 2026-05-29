# Copilot Search

Aplicativo web inspirado na experiencia de busca do Google, mas funcionando como um chatbot inteligente integrado ao GitHub Models, a API oficial de inferencia do GitHub usada no ecossistema de IA do GitHub/Copilot.

## O que foi construido

- Interface web responsiva em HTML, CSS e JavaScript.
- Backend Node.js com Express para proteger o token no servidor.
- Endpoint `POST /api/chat` que chama `https://models.github.ai/inference/chat/completions`.
- Controle simples de limite de requisicoes para reduzir consumo de tokens.
- `.env.example` com as variaveis necessarias, sem publicar segredo real.

## Como rodar

1. Instale as dependencias:

   ```bash
   npm install
   ```

2. Copie o arquivo de exemplo:

   ```bash
   cp .env.example .env
   ```

3. Edite `.env` e informe um token do GitHub com permissao `models: read`:

   ```bash
   GITHUB_TOKEN=COLE_AQUI_SEU_TOKEN
   ```

4. Inicie o servidor:

   ```bash
   npm run dev
   ```

5. Acesse:

   ```text
   http://localhost:3000
   ```

## Como o professor pode testar

O avaliador pode clonar o projeto e executar os comandos abaixo:

```bash
git clone https://github.com/jguerradasilva/mba-google-api-ai-chatbot.git
cd mba-google-api-ai-chatbot
npm install
cp .env.example .env
npm run dev
```

No Windows PowerShell, a copia do `.env` pode ser feita assim:

```powershell
Copy-Item .env.example .env
```

Depois, basta editar o arquivo `.env` e informar um token proprio do GitHub com permissao `models: read`:

```bash
GITHUB_TOKEN=COLE_AQUI_SEU_TOKEN
```

Com o servidor rodando, acesse `http://localhost:3000`, digite uma pergunta e envie. Se o token estiver correto, o app retorna a resposta do chatbot. Se o token nao estiver configurado, o app mostra uma mensagem segura informando que falta configurar `GITHUB_TOKEN`.

## Teste local realizado

O projeto foi testado localmente com um token valido configurado apenas no arquivo `.env`. A rota `POST /api/chat` retornou resposta do modelo `gpt-4.1-mini-2025-04-14`, confirmando que o backend conseguiu autenticar e consultar a API do GitHub Models.

Tambem foi validado que, sem token configurado, o aplicativo exibe uma mensagem segura avisando sobre a falta da variavel `GITHUB_TOKEN`, sem expor dados sensiveis no navegador.

## Variaveis de ambiente

| Variavel | Obrigatoria | Padrao | Descricao |
| --- | --- | --- | --- |
| `GITHUB_TOKEN` | Sim | - | Token pessoal do GitHub com permissao `models: read`. |
| `GITHUB_MODELS_TOKEN` | Nao | - | Alternativa a `GITHUB_TOKEN`, caso prefira separar nomes. |
| `GITHUB_MODEL` | Nao | `openai/gpt-4.1-mini` | Modelo usado no GitHub Models. |
| `GITHUB_MODELS_ORG` | Nao | - | Organizacao para atribuicao de uso. |
| `MAX_COMPLETION_TOKENS` | Nao | `900` | Limite maximo de tokens por resposta. |
| `MAX_REQUESTS_PER_MINUTE` | Nao | `12` | Limite simples de mensagens por minuto por IP. |
| `PORT` | Nao | `3000` | Porta local do servidor. |

## Cuidados com a chave

Nunca coloque seu token dentro do HTML, CSS ou JavaScript do navegador. Este projeto le o token pelo `.env`, usa a chave apenas no backend e ignora arquivos `.env` no Git para evitar publicacao acidental.

## Observacao sobre Copilot

A API documentada atualmente para um app web standalone e o GitHub Models em `models.github.ai`. A rota direta do Copilot LLM foi documentada para agentes/extensoes do Copilot e depende do token enviado pelo proprio agente, entao este projeto usa o caminho oficial com PAT e escopo `models: read`.

## Referencias

- [GitHub Models quickstart](https://docs.github.com/en/enterprise-cloud@latest/github-models/quickstart)
- [REST API endpoints for models inference](https://docs.github.com/en/rest/models/inference)
