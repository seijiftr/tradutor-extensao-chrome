// popup.js — versao Ollama

// Verifica se o Ollama esta rodando ao abrir o popup
async function checkOllama() {
  const statusEl = document.getElementById('ollama-status');
  const msgEl    = document.getElementById('ollama-msg');
  const installBox = document.getElementById('install-box');

  try {
    // O Ollama expoe /api/tags que lista os modelos instalados
    const res = await fetch('http://localhost:11434/api/tags');
    if (res.ok) {
      const data = await res.json();
      const models = (data.models || []).map(m => m.name.split(':')[0]);
      statusEl.className = 'ollama-status ok';
      msgEl.textContent  = models.length > 0
        ? 'Ollama rodando! Modelos: ' + models.join(', ')
        : 'Ollama rodando, mas sem modelos instalados ainda';
      installBox.style.display = 'none';
    } else {
      throw new Error('status ' + res.status);
    }
  } catch (e) {
    statusEl.className = 'ollama-status error';
    msgEl.textContent  = 'Ollama nao esta rodando. Veja instrucoes abaixo.';
    installBox.style.display = 'block';
  }
}

checkOllama();

// Carrega configuracoes salvas
chrome.storage.sync.get(['targetLang', 'tone', 'model', 'enabled'], (data) => {
  if (data.targetLang) document.getElementById('target-lang').value = data.targetLang;
  if (data.model) {
    document.querySelectorAll('.model-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.model === data.model);
    });
  }
  if (data.tone) {
    document.querySelectorAll('.tone-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tone === data.tone);
    });
  }
  if (data.enabled !== undefined) {
    const toggle = document.getElementById('enabled-toggle');
    toggle.checked = data.enabled;
    document.getElementById('toggle-text').textContent = data.enabled ? 'Ativo' : 'Pausado';
  }
});

// Selecao de modelo
function selectModel(btn) {
  document.querySelectorAll('.model-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// Selecao de tom
document.querySelectorAll('.tone-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tone-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// Toggle
document.getElementById('enabled-toggle').addEventListener('change', function() {
  document.getElementById('toggle-text').textContent = this.checked ? 'Ativo' : 'Pausado';
});

// Salvar
document.getElementById('save-btn').addEventListener('click', () => {
  const targetLang = document.getElementById('target-lang').value;
  const toneBtn    = document.querySelector('.tone-btn.active');
  const modelBtn   = document.querySelector('.model-btn.active');
  const tone       = toneBtn  ? toneBtn.dataset.tone   : 'fiel ao original';
  const model      = modelBtn ? modelBtn.dataset.model  : 'gemma3';
  const enabled    = document.getElementById('enabled-toggle').checked;

  chrome.storage.sync.set({ targetLang, tone, model, enabled, ollamaUrl: 'http://localhost:11434' }, () => {
    const msg = document.getElementById('saved-msg');
    msg.style.display = 'block';
    setTimeout(() => msg.style.display = 'none', 2000);
  });
});
