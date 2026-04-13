// content.js — versão Ollama (IA local, grátis)
// Este arquivo roda em todas as páginas e injeta o botão de tradução.
// Em vez de chamar a API da Anthropic, ele conversa com o Ollama
// que está rodando no seu próprio computador (http://localhost:11434).

// ─── Configurações padrão ────────────────────────────────────────
let settings = {
  targetLang: 'Inglês',
  tone: 'fiel ao original',
  model: 'gemma3',
  enabled: true,
  ollamaUrl: 'http://localhost:11434'
};

chrome.storage.sync.get(['targetLang', 'tone', 'model', 'enabled', 'ollamaUrl'], (data) => {
  if (data.targetLang) settings.targetLang = data.targetLang;
  if (data.tone)       settings.tone       = data.tone;
  if (data.model)      settings.model      = data.model;
  if (data.ollamaUrl)  settings.ollamaUrl  = data.ollamaUrl;
  if (data.enabled !== undefined) settings.enabled = data.enabled;
});

chrome.storage.onChanged.addListener((changes) => {
  for (const key in changes) settings[key] = changes[key].newValue;
});

let activeElement = null;
let floatingUI    = null;

function createFloatingUI() {
  if (floatingUI) return;
  floatingUI = document.createElement('div');
  floatingUI.id = 'ttr-floating';
  floatingUI.innerHTML = `
    <div class="ttr-header">
      <span class="ttr-icon">&#x27F5;&#x2192;</span>
      <span class="ttr-title">Traduzir</span>
      <span class="ttr-lang" id="ttr-lang-label">${settings.targetLang}</span>
    </div>
    <div class="ttr-actions">
      <button class="ttr-btn ttr-btn-primary" id="ttr-translate-btn">Traduzir agora</button>
      <button class="ttr-btn ttr-btn-ghost"   id="ttr-close-btn">&#x2715;</button>
    </div>
    <div class="ttr-status" id="ttr-status" style="display:none"></div>
  `;
  document.body.appendChild(floatingUI);
  document.getElementById('ttr-translate-btn').addEventListener('click', runTranslation);
  document.getElementById('ttr-close-btn').addEventListener('click', hideFloatingUI);
}

function showFloatingUI(el) {
  if (!floatingUI) createFloatingUI();
  const rect = el.getBoundingClientRect();
  let top  = rect.bottom + window.scrollY + 6;
  let left = rect.left   + window.scrollX;
  if (left + 260 > window.innerWidth + window.scrollX) left = window.innerWidth + window.scrollX - 270;
  floatingUI.style.top  = top  + 'px';
  floatingUI.style.left = left + 'px';
  floatingUI.style.display = 'flex';
  const label = document.getElementById('ttr-lang-label');
  if (label) label.textContent = settings.targetLang;
}

function hideFloatingUI() {
  if (floatingUI) floatingUI.style.display = 'none';
}

function getTextFromElement(el) {
  if (!el) return '';
  if (el.value !== undefined) return el.value;
  if (el.isContentEditable)   return el.innerText;
  return '';
}

function setTextInElement(el, text) {
  if (!el) return;
  if (el.value !== undefined) {
    const desc = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')
              || Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
    if (desc && desc.set) desc.set.call(el, text); else el.value = text;
    el.dispatchEvent(new Event('input',  { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  } else if (el.isContentEditable) {
    el.focus();
    document.execCommand('selectAll',  false, null);
    document.execCommand('insertText', false, text);
  }
}

async function runTranslation() {
  if (!activeElement) return;
  const text = getTextFromElement(activeElement).trim();
  if (!text) return;

  const btn = document.getElementById('ttr-translate-btn');
  if (btn) { btn.textContent = 'Traduzindo...'; btn.disabled = true; }
  showStatus('', 'hidden');

  const prompt = `Traduza o texto abaixo para ${settings.targetLang} com tom ${settings.tone}.
Regras:
- Preserve emojis, hashtags (#) e mencoes (@) exatamente como estao
- Retorne SOMENTE a traducao, sem explicacoes, sem aspas, sem nenhum prefixo
- Se o texto ja estiver no idioma de destino, retorne-o como esta

Texto:
${text}`;

  try {
    const response = await fetch(`${settings.ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: settings.model,
        prompt: prompt,
        stream: false
      })
    });

    if (!response.ok) {
      showStatus('Erro ' + response.status + '. Ollama esta rodando?', 'error');
      return;
    }

    const data = await response.json();
    const translated = (data.response || '').trim();

    if (translated) {
      setTextInElement(activeElement, translated);
      showStatus('Traduzido para ' + settings.targetLang + ' (' + settings.model + ')', 'success');
    } else {
      showStatus('Resposta vazia. Tente novamente.', 'error');
    }
  } catch (err) {
    showStatus('Nao foi possivel conectar ao Ollama. Ele esta aberto?', 'error');
    console.error('[Tradutor Local]', err);
  } finally {
    if (btn) { btn.textContent = 'Traduzir agora'; btn.disabled = false; }
  }
}

function showStatus(msg, type) {
  const el = document.getElementById('ttr-status');
  if (!el) return;
  if (type === 'hidden' || !msg) { el.style.display = 'none'; return; }
  el.textContent = msg;
  el.className = 'ttr-status ttr-status-' + type;
  el.style.display = 'block';
}

function isTextInput(el) {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'textarea') return true;
  if (tag === 'input') {
    const type = (el.type || 'text').toLowerCase();
    return ['text', 'search', 'url', 'email', ''].includes(type);
  }
  if (el.isContentEditable) return true;
  return false;
}

document.addEventListener('focusin', (e) => {
  if (!settings.enabled) return;
  if (!isTextInput(e.target)) return;
  if (floatingUI && floatingUI.contains(e.target)) return;
  activeElement = e.target;
  showFloatingUI(activeElement);
}, true);

document.addEventListener('focusout', () => {
  setTimeout(() => {
    if (floatingUI && floatingUI.contains(document.activeElement)) return;
    hideFloatingUI();
  }, 200);
}, true);

window.addEventListener('scroll', () => {
  if (activeElement && floatingUI && floatingUI.style.display !== 'none') showFloatingUI(activeElement);
}, true);

window.addEventListener('resize', () => {
  if (activeElement && floatingUI && floatingUI.style.display !== 'none') showFloatingUI(activeElement);
});

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key === 'T') {
    e.preventDefault();
    if (activeElement) runTranslation();
  }
});
