# 🌐 Tradutor em Tempo Real — Extensão para Chrome

> Traduz automaticamente o conteúdo de qualquer caixa de texto em qualquer site, usando IA local (gratuita) ou via API. Funciona no X/Twitter, LinkedIn, Reddit e muito mais.

![Versão](https://img.shields.io/badge/versão-1.0-green)
![Licença](https://img.shields.io/badge/licença-MIT-blue)
![Chrome](https://img.shields.io/badge/Chrome-Extensão-yellow)
![Ollama](https://img.shields.io/badge/Ollama-local%20%26%20grátis-brightgreen)

---

## ✨ O que faz

- Detecta automaticamente caixas de texto em qualquer site
- Exibe um painel flutuante com o botão **"Traduzir agora"**
- Substitui o texto digitado pela tradução no mesmo campo
- Preserva emojis, hashtags `#` e menções `@`
- Funciona com atalho de teclado: `Ctrl + Shift + T`
- Conta os caracteres e avisa quando passa do limite do X/Twitter (280)

---

## 🆓 Versões disponíveis

| | Versão Local (Ollama) | Versão API (Anthropic) |
|---|---|---|
| **Custo** | Grátis | Pago por uso |
| **Internet** | Não precisa | Precisa |
| **Privacidade** | Total — nada sai do seu PC | Texto enviado à API |
| **Velocidade** | Depende do seu PC | Rápida |
| **Qualidade** | Muito boa | Excelente |

---

## 🚀 Como instalar

### Pré-requisito: Ollama (versão gratuita)

1. Baixe o Ollama em [ollama.com](https://ollama.com) e instale
2. Abra o terminal e baixe um modelo de IA:

```bash
ollama pull gemma3
```

> O modelo fica salvo no seu PC. Só precisa baixar uma vez. (~3 GB)

### Instalar a extensão no Chrome

1. Baixe ou clone este repositório
2. Abra o Chrome e acesse `chrome://extensions`
3. Ative o **Modo do desenvolvedor** (canto superior direito)
4. Clique em **"Carregar sem compactação"**
5. Selecione a pasta `tradutor-local/`

### Configurar

1. Clique no ícone da extensão na barra do Chrome
2. Escolha o modelo de IA instalado
3. Selecione o idioma de destino e o tom da tradução
4. Clique em **Salvar configurações**

---

## 🎮 Como usar

1. Acesse qualquer site (X/Twitter, LinkedIn, Reddit, etc.)
2. Clique em uma caixa de texto e comece a digitar
3. Um painel azul aparecerá embaixo da caixa
4. Clique em **"Traduzir agora"** — ou use `Ctrl + Shift + T`
5. O texto é substituído pela tradução na mesma caixa

---

## 🧠 Modelos suportados (Ollama)

| Modelo | Tamanho | Ideal para |
|--------|---------|-----------|
| `gemma3` | ~3 GB | Uso geral — recomendado para começar |
| `llama3.2` | ~2 GB | Textos mais longos |
| `mistral` | ~4 GB | Alta qualidade em múltiplos idiomas |
| `phi4-mini` | ~2 GB | PCs com menos memória RAM |

Para instalar qualquer modelo:
```bash
ollama pull nome-do-modelo
```

---

## 📁 Estrutura do projeto

```
tradutor-local/
├── manifest.json     # Configuração da extensão (permissões, arquivos)
├── content.js        # Detecta caixas de texto e chama a tradução
├── content.css       # Estilo do painel flutuante nas páginas
├── popup.html        # Interface das configurações da extensão
├── popup.js          # Lógica das configurações
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🔧 Como funciona (para devs)

A extensão usa a **API REST local do Ollama** (`http://localhost:11434`), que roda no seu PC como um servidor local. O fluxo é:

```
Você digita → content.js detecta o foco → botão aparece →
você clica → fetch para localhost:11434 → modelo responde →
texto é substituído na caixa
```

O `content.js` usa o evento `focusin` do navegador para detectar quando você clica em uma caixa de texto. Após a tradução, o texto é reinjetado com `execCommand` ou via `InputEvent` para que o site "perceba" a mudança (necessário no X/Twitter e outros SPAs).

---

## 🌍 Idiomas suportados

Inglês · Espanhol · Português · Francês · Alemão · Italiano · Japonês · Mandarim · Árabe · Coreano

---

## 🤝 Como contribuir

Pull requests são bem-vindos! Sugestões de melhoria:

- Suporte a mais navegadores (Firefox, Edge)
- Tradução automática sem precisar clicar no botão
- Detecção automática do idioma de origem
- Suporte a campos de texto em aplicativos Electron

---

## 📄 Licença

MIT — use, modifique e distribua à vontade.

---

*Feito com curiosidade e vontade de aprender. Este foi um dos meus primeiros projetos de programação.*
