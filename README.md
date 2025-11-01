# **DocMind AI**  
**Understand any code or API doc in seconds — with AI, right in your browser.**

![DocMind AI]  
*Explain, Summarize, Translate, Generate Examples — all with one click.*

## Features

| Feature | Description |
|-------|-----------|
| **Right-click AI** | Select text → **Explain Code**, **Summarize**, **ELI5**, **Translate**, **Generate Example** |
| **Popup Assistant** | Full-page analysis with mode selector |
| **Custom Prompt** | Ask *anything* about the current page |
| **Text-to-Speech** | Listen to explanations (pause/resume) |
| **Copy Result** | One-click copy to clipboard |
| **No API key in code** | Securely stored in Chrome storage |

## How It Works

1. You **select text** or open the **popup**  
2. Choose an AI mode  
3. **Gemini 2.5 Flash** processes your request  
4. Clean, readable result appears instantly  

No copy-paste. No tab switching. **Just clarity.**

## Prerequisites

- Google **Gemini API Key** → [Get it free here](https://aistudio.google.com/app/apikey)


## Installation & Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/Krishna-R-Sonar/google-hackathon-AI
cd google-hackathon-AI


### Step 2: Load in Chrome

1. Open Chrome and go to: [`chrome://extensions/`](chrome://extensions/)
2. Enable **Developer mode** (toggle in top-right)
3. Click **“Load unpacked”**
4. Select the `google-hackathon-AI` folder you just cloned
5. The **DocMind AI** icon will appear in your toolbar (Upload an icon of your choice that will appear in your toolbar, name it icon.png, update manifest-json file "default_icon": "icon.png")

---

### Step 3: Add Your Gemini API Key

1. Click the **DocMind AI** extension icon
2. Click **Settings**
3. Paste your **Gemini API Key**
4. Choose your **preferred language** (optional)
5. Click **Save**

> Your key is stored securely in `chrome.storage.sync`.

---

## Project Structure

```
docmind-ai/
├── background.js        → Handles context menus, AI calls
├── content.js           → Extracts selected/page text
├── popup.html/js        → Main user interface
├── options.html/js      → API key & language settings
├── manifest.json        → Chrome extension config
├── c.png                → Extension icon
└── .gitignore
```

## Built With

**Languages & Frameworks**

*  **JavaScript (ES6+)** – Core logic for popup, background, and content scripts
*  **HTML5 + CSS3** – Popup and options page UI
*  **Chrome Extension Manifest V3** – Modern, secure extension architecture

**APIs & AI Engine**

*  **Google Gemini 2.5 Flash API** – For text understanding, summarization, translation, and code explanation
*  `https://generativelanguage.googleapis.com` – REST endpoint for AI calls

**Platforms & Tools**

*  **Chrome Developer Tools** – For debugging extension background/content scripts
*  **Chrome Storage API** – To securely store API keys and settings
*  **Web Speech API** – For text-to-speech playback of AI explanations
*  **Fetch + AbortController** – For API calls with timeout handling

**Cloud & Deployment**

*  **Google Cloud (Gemini AI)** – Backend AI processing
*  **Local Development** – Tested using Chrome’s “Load Unpacked Extension” mode

---

##  What's Next?

* [ ] **Dark mode**
* [ ] **Save explanations locally**
* [ ] **Offline summaries (cached)**
* [ ] **Highlight & annotate docs**
* [ ] **Chrome Web Store release**

---

##  Made With Love By

A developer who got tired of saying:

> *“I don’t understand the docs…”*

Now, **no one has to.** 💙

---

**⭐ Star this repo if DocMind AI helped you learn faster!**
👉 [Give a Star on GitHub](https://github.com/Krishna-R-Sonar/google-hackathon-AI)

---

> **DocMind AI** — *Because reading the docs shouldn't feel like decoding alien script.*

```
Would you like me to add a **simple Mermaid architecture diagram** (showing how data flows between popup → background → Gemini API → UI)? It makes your README visually stand out on GitHub.
```
