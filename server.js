import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT || 3000);
const model = process.env.GITHUB_MODEL || 'openai/gpt-4.1-mini';
const token = process.env.GITHUB_MODELS_TOKEN || process.env.GITHUB_TOKEN;
const apiVersion = process.env.GITHUB_API_VERSION || '2026-03-10';
const maxCompletionTokens = Number(process.env.MAX_COMPLETION_TOKENS || 900);
const requestWindowMs = 60_000;
const maxRequestsPerWindow = Number(process.env.MAX_REQUESTS_PER_MINUTE || 12);
const requestLog = new Map();

app.disable('x-powered-by');
app.use(express.json({ limit: '80kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function pruneRateLimitBuckets(now) {
  for (const [key, timestamps] of requestLog.entries()) {
    const recent = timestamps.filter((timestamp) => now - timestamp < requestWindowMs);
    if (recent.length === 0) {
      requestLog.delete(key);
    } else {
      requestLog.set(key, recent);
    }
  }
}

function isRateLimited(req) {
  const now = Date.now();
  pruneRateLimitBuckets(now);

  const key = req.ip || req.socket.remoteAddress || 'local';
  const timestamps = requestLog.get(key) || [];
  const recent = timestamps.filter((timestamp) => now - timestamp < requestWindowMs);

  if (recent.length >= maxRequestsPerWindow) {
    requestLog.set(key, recent);
    return true;
  }

  recent.push(now);
  requestLog.set(key, recent);
  return false;
}

function normalizeMessages(messages = []) {
  return messages
    .filter((message) => ['user', 'assistant'].includes(message?.role))
    .map((message) => ({
      role: message.role,
      content: String(message.content || '').trim().slice(0, 4_000)
    }))
    .filter((message) => message.content.length > 0)
    .slice(-12);
}

function buildEndpoint() {
  const org = process.env.GITHUB_MODELS_ORG?.trim();
  if (!org) {
    return 'https://models.github.ai/inference/chat/completions';
  }

  return `https://models.github.ai/orgs/${encodeURIComponent(org)}/inference/chat/completions`;
}

function buildGitHubError(status, rawBody) {
  let detail = rawBody;

  try {
    const parsed = JSON.parse(rawBody);
    detail = parsed.message || parsed.error?.message || JSON.stringify(parsed);
  } catch {
    detail = rawBody;
  }

  if (status === 401 || status === 403) {
    return 'Nao foi possivel autenticar no GitHub Models. Confira o token e a permissao models: read.';
  }

  if (status === 429) {
    return 'Limite de requisicoes atingido. Aguarde um pouco antes de tentar novamente.';
  }

  return detail || 'O GitHub Models retornou uma resposta inesperada.';
}

app.get('/api/config', (_req, res) => {
  res.json({
    model,
    tokenConfigured: Boolean(token),
    maxCompletionTokens
  });
});

app.post('/api/chat', async (req, res) => {
  if (!token) {
    return res.status(500).json({
      error: 'Token do GitHub nao configurado. Crie um arquivo .env com GITHUB_TOKEN.'
    });
  }

  if (isRateLimited(req)) {
    return res.status(429).json({
      error: 'Muitas mensagens em pouco tempo. Aguarde alguns segundos para economizar tokens.'
    });
  }

  const userPrompt = String(req.body?.prompt || '').trim();
  if (!userPrompt) {
    return res.status(400).json({ error: 'Digite uma pergunta para continuar.' });
  }

  if (userPrompt.length > 2_000) {
    return res.status(400).json({ error: 'A pergunta esta muito longa. Reduza o texto e tente novamente.' });
  }

  const history = normalizeMessages(req.body?.messages);
  const messages = [
    {
      role: 'system',
      content:
        'Voce e um chatbot inteligente em um aplicativo web estilo mecanismo de busca. Responda em portugues do Brasil, seja claro, util e objetivo. Quando a pergunta envolver codigo, entregue exemplos pequenos e explique os passos principais.'
    },
    ...history,
    { role: 'user', content: userPrompt }
  ];

  try {
    const response = await fetch(buildEndpoint(), {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': apiVersion
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.35,
        max_tokens: maxCompletionTokens
      })
    });

    const rawBody = await response.text();

    if (!response.ok) {
      return res.status(response.status).json({
        error: buildGitHubError(response.status, rawBody)
      });
    }

    const data = JSON.parse(rawBody);
    const answer = data.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      return res.status(502).json({
        error: 'A API respondeu, mas nao retornou conteudo para exibir.'
      });
    }

    res.json({
      answer,
      model: data.model || model,
      usage: data.usage || null
    });
  } catch (error) {
    console.error(error);
    res.status(502).json({
      error: 'Nao foi possivel conectar ao GitHub Models agora. Verifique a rede e tente novamente.'
    });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`Servidor em http://localhost:${port}`);
});
