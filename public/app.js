const form = document.querySelector('#chatForm');
const promptInput = document.querySelector('#prompt');
const sendButton = document.querySelector('#sendButton');
const luckyButton = document.querySelector('#luckyButton');
const clearButton = document.querySelector('#clearChat');
const results = document.querySelector('#results');
const template = document.querySelector('#messageTemplate');

const starterPrompts = [
  'Explique o que e uma API REST com um exemplo simples.',
  'Crie um plano de estudos de 7 dias para JavaScript moderno.',
  'Como eu protejo uma chave de API em um aplicativo web?',
  'Resuma as diferencas entre frontend, backend e banco de dados.'
];

let messages = [];
let pendingMessage = null;

function autoGrow() {
  promptInput.style.height = 'auto';
  promptInput.style.height = `${promptInput.scrollHeight}px`;
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatMessage(value) {
  const escaped = escapeHtml(value);
  const withInlineCode = escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
  return withInlineCode.replace(
    /(https?:\/\/[^\s]+)/g,
    '<a href="$1" target="_blank" rel="noreferrer">$1</a>'
  );
}

function appendMessage(role, content, options = {}) {
  const node = template.content.firstElementChild.cloneNode(true);
  const meta = node.querySelector('.message-meta');
  const body = node.querySelector('.message-content');

  node.classList.add(role);
  meta.textContent = options.label || (role === 'user' ? 'Voce' : 'Copilot Search');

  if (options.pending) {
    body.innerHTML = '<span class="thinking"><span></span><span></span><span></span></span>';
    pendingMessage = node;
  } else {
    body.innerHTML = formatMessage(content);
  }

  results.append(node);
  node.scrollIntoView({ behavior: 'smooth', block: 'end' });
  return node;
}

function updatePending(role, content, options = {}) {
  if (!pendingMessage) {
    appendMessage(role, content, options);
    return;
  }

  pendingMessage.className = `message ${role}`;
  pendingMessage.querySelector('.message-meta').textContent =
    options.label || (role === 'error' ? 'Erro' : 'Copilot Search');
  pendingMessage.querySelector('.message-content').innerHTML = formatMessage(content);
  pendingMessage = null;
}

function setLoading(isLoading) {
  sendButton.disabled = isLoading;
  luckyButton.disabled = isLoading;
  promptInput.disabled = isLoading;
}

async function sendPrompt(prompt) {
  const cleanPrompt = prompt.trim();
  if (!cleanPrompt) return;

  appendMessage('user', cleanPrompt);
  appendMessage('assistant', '', { pending: true });
  setLoading(true);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: cleanPrompt,
        messages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Nao foi possivel gerar a resposta.');
    }

    messages = [
      ...messages,
      { role: 'user', content: cleanPrompt },
      { role: 'assistant', content: data.answer }
    ].slice(-12);

    updatePending('assistant', data.answer);
  } catch (error) {
    updatePending('error', error.message, { label: 'Erro' });
  } finally {
    setLoading(false);
    promptInput.value = '';
    autoGrow();
    promptInput.focus();
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  sendPrompt(promptInput.value);
});

promptInput.addEventListener('input', autoGrow);

promptInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

luckyButton.addEventListener('click', () => {
  const prompt = starterPrompts[Math.floor(Math.random() * starterPrompts.length)];
  promptInput.value = prompt;
  autoGrow();
  sendPrompt(prompt);
});

clearButton.addEventListener('click', () => {
  messages = [];
  results.replaceChildren();
  pendingMessage = null;
  promptInput.focus();
});

autoGrow();
