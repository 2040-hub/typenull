# Typenull

> **Speak, Don't Type.**
> **Typenull, the AI voice keyboard you actually control.**

An open-source, privacy-first, cross-platform AI voice dictation & polishing app powered by your own API keys (BYOK). Mix and match OpenAI, Claude, Gemini, DeepSeek, Groq, or local Ollama — saving up to **99%** compared to commercial subscriptions.

[English](README.md) | [简体中文](README_cn.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20iOS%20%7C%20Android%20%7C%20Web-brightgreen)](#cross-platform-support)
[![Website](https://img.shields.io/badge/Website-typenull.pages.dev-black)](https://typenull.app/)

![Typenull Screenshot](images/typenull-en.png)

---

## At a Glance

- **Up to 99% Cost Savings (BYOK)** — Free open-source app with pay-as-you-go API keys and no word cap, compared to $30/mo commercial voice subscriptions.
- **Zero Intermediary Servers** — 100% local-first architecture. Direct device-to-provider API calls with zero cloud retention.
- **6 Platforms, Single Codebase** — Built with React, TypeScript, Tailwind CSS, and Tauri v2 for macOS, Windows, Linux, iOS, Android, and Web (PWA).
- **Global Hotkeys & Mobile Voice Keyboards** — Native `Fn` hotkeys on macOS, platform-native shortcuts on Windows / Linux, and system voice keyboards on iOS & Android that work inside any app.
- **10+ AI Integrations** — Combine the fastest STT with the smartest LLM, or run 100% offline with Ollama and Local Whisper.
- **100% Open Source (MIT)** — Inspect every prompt, fork, and build yourself.

---

## Three Voice Modes

Switch seamlessly between dictation, real-time voice translation, and spoken editing commands.

### 1. Dictate — Natural speech to crisp prose

Automatically removes filler words, resolves mid-sentence self-corrections, formats lists, and applies Pangu CJK–Latin spacing.

- **Spoken Input:**
  > "Um, let's ship v1.2 tomorrow—actually no, make that Friday afternoon. Two things: first, test Claude and DeepSeek latency, second, update the README with 99% cost savings."
- **Typenull Output:**
  > Let's ship v1.2 on Friday afternoon. Two things:
  > 1. Test Claude and DeepSeek latency.
  > 2. Update the README with 99% cost savings.

### 2. Translate — Real-time voice-to-text translation

Configure up to 3 quick-switch target languages while keeping technical terms, code identifiers, and natural tone intact.

- **Spoken Input (Chinese):**
  > "帮我同步一下进度，Tauri v2 的 Rust 代理已经修好了 CORS 问题，今天下班前合并到 main 分支。"
- **Translated Output (English):**
  > Quick status update: the Tauri v2 Rust proxy has resolved the CORS issue, and I will merge it into main before end of day.

### 3. Ask & Edit — Ask anything & Speak to Edit

Highlight or paste existing text and speak an editing instruction, or ask any question directly by voice for paste-ready output.

- **Draft + Spoken Command:**
  > Draft: "Hey I might be late to the sync cuz my build broke."
  > Command: "Rewrite more concisely and professionally for Slack."
- **Polished Output:**
  > Quick heads-up: I may be a few minutes late to the sync while resolving a build issue.

---

## Works Everywhere You Type

One unified, Typeless-style experience across the desktop Floating HUD, the main Voice Studio, the iOS Keyboard Extension, and the Android Voice Keyboard — shared design tokens, a 14-bar tapered waveform, a segmented mode track, and identical stage accents (`Dictating`, `Transcribing`, `Polishing`, `Inserted`).

### Desktop Global Shortcuts

| Platform | Dictate | Translate | Ask / Speak to Edit | Highlights |
| --- | --- | --- | --- | --- |
| **macOS** | `Fn` | `Fn + Left Shift` | `Fn + Space` | Exact `Fn` capture via native `CGEventTap` + `IOHIDManager` with strict modifier guards; `Option + Space` fallback |
| **Windows** | `Win + Shift + D` | `Win + Shift + T` | `Win + Shift + A` | No `Fn` needed; older configs migrate automatically; silent, windowless background auto-paste |
| **Linux** | `Alt + Space` | `Alt + Shift + Space` | `Alt + A` | Global shortcuts with `xdotool` auto-paste |

All desktop apps support close-to-tray and launch at login (LaunchAgent on macOS, Registry `Run` on Windows, XDG autostart on Linux).

### iOS & Android System Voice Keyboards

- **Dictate in any app** — Switch to the **Typenull** keyboard inside WeChat, WhatsApp, Chrome, Notes, or any other app to dictate, translate, or speak-to-edit with one tap, using your synced BYOK API keys, theme, dictionary, and formatting rules.
- **On-demand microphone** — The mic is acquired only while you are actively dictating and released as soon as the keyboard closes or goes idle, so no microphone indicator lingers in the status bar.
- **Foreground-only permission prompt** — Typenull only asks for microphone permission while the Typenull app itself is on screen. Requests from the keyboard are parked and replayed only if you return to Typenull shortly after.
- **iOS idle auto-release** — Choose how long the background voice engine stays ready after you leave Typenull or finish a keyboard dictation: `Disabled`, `5 min` (default), `30 min`, `4 hours`, `8 hours`, or `Forever`. When the window elapses, the mic is fully released and the indicator disappears; the next keyboard dictation re-arms automatically.
- **Android lifecycle release** — Leaving the app immediately releases any in-app recording, driven by the native Activity lifecycle.
- **Keyboard history sync** — Every keyboard dictation (completed or failed) is queued in a crash-safe local outbox and merged into the main app's History, Insights, Personalization, and cost savings the next time you open it — deduplicated and never lost.

---

## Why Typenull

- **Bring Your Own API Keys (BYOK)** — Pair any Speech-to-Text engine with any LLM polisher, or enable **Gemini Native Audio** single-pass mode. Pay providers directly at cost.
- **Deterministic Typography** — Pangu-style CJK–Latin and number spacing out of the box, while protecting URLs, emails, inline code, and fenced code blocks.
- **Replay & Retry Pipeline** — Minimum-duration guard, RMS silence detection, 24 MB guard, exponential backoff on 429/5xx, and local IndexedDB audio cache so failed runs never cost you a recording.
- **Personal Dictionary & Contextual Association** — Auto-discovered or manual domain terms, names, and spelling overrides, plus recent dictation context, injected directly into STT and LLM prompts to repair homophones and technical terms.
- **Context Personalization** — Tailor tone instructions per workflow: Messaging, Email, Dev tools, AI assistants, Social platforms, and more.
- **Zero Cloud Server & Local-Only History** — No intermediary server ever touches your audio, transcripts, or API keys. Configurable retention policies (`24h`, `7d`, `30d`, `Forever`) and JSON export stay strictly on your device.
- **Bilingual & Adaptive UI** — Full English / Simplified Chinese interface with System, Light, and Dark themes across desktop and mobile.
- **Insights & Live Savings Dashboard** — Track words dictated, time saved, average WPM, 28-week activity heatmap, daily streaks, personalization radar, and real-time BYOK cost savings.
- **Custom Endpoints & Local AI** — Configure any OpenAI-compatible Base URL for Ollama, LM Studio, vLLM, Faster-Whisper, OpenRouter, or SiliconFlow.

---

## Supported AI Providers

Never get locked into a single vendor's model. Mix and match any STT and LLM provider, or run 100% locally.

### Speech-to-Text (STT)

| Provider | Models / Backends | Notes |
| --- | --- | --- |
| **Google Gemini Native Audio** | `gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-2.0-flash` | Supports Single-Pass audio-to-polished-text |
| **OpenAI** | `gpt-4o-mini-transcribe`, `gpt-4o-transcribe`, `whisper-1` | High-accuracy cloud transcription |
| **Groq Whisper** | `whisper-large-v3-turbo`, `whisper-large-v3` | Ultra-low-latency Whisper inference |
| **Deepgram Nova** | `nova-3`, `nova-2` | Fast, accurate audio transcription |
| **Custom OpenAI-Compatible STT** | Local Whisper, Faster-Whisper, SiliconFlow (`SenseVoiceSmall`) | Full Custom Base URL support |
| **Browser Web Speech API** | Built-in browser speech recognition | Zero-key local fallback for instant testing |

### AI Polish / Edit / Translate (LLM)

| Provider | Models / Backends | Notes |
| --- | --- | --- |
| **OpenAI (ChatGPT)** | `gpt-4o-mini`, `gpt-4.1-mini`, `gpt-4o`, `gpt-4.1` | Fast & reliable prose polishing |
| **Anthropic (Claude)** | `claude-3-5-haiku-latest`, `claude-sonnet-4`, `claude-3-7-sonnet-latest` | Natural, nuanced writing and editing |
| **Google (Gemini)** | `gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-2.0-flash` | Low-cost, high-speed multilingual editing |
| **DeepSeek** | `deepseek-chat`, `deepseek-reasoner` | Strong bilingual & cost-effective reasoning |
| **Custom OpenAI-Compatible** | Ollama (`qwen2.5`, `llama3.2`), OpenRouter, SiliconFlow (`DeepSeek-V3`), LM Studio, vLLM | Full Custom Base URL support for proxies & self-hosting |

---

## Typenull vs Typeless

Inspired by Typeless's effortless dictation experience — rebuilt from the ground up so you control the models, privacy, and cost.

| Dimension | Typenull | Typeless |
| --- | --- | --- |
| **Pricing & Usage Limits** | Free open-source app + pay-as-you-go BYOK (no word cap; save up to 99%) | Commercial subscription ($30/mo monthly or $12/mo annual; 4,000 words/wk free cap) |
| **AI Model Control** | Mix & match OpenAI, Claude, Gemini, DeepSeek, Groq, Deepgram, or local models | Closed black-box cloud pipeline with no user model selection |
| **Privacy & Data Residency** | Zero intermediary server; keys, history & audio stay strictly on your device | Audio and transcripts routed through vendor-managed cloud infrastructure |
| **Local AI & Custom Base URL** | Full support for Ollama, LM Studio, Local Whisper, vLLM & custom proxies | Cloud-only; no custom endpoints or offline local model support |
| **CJK–Latin Typography** | Deterministic Pangu spacing + URL/email/code block protection & smart lists | General AI polishing without deterministic CJK–Latin & code-safe formatting |
| **Network Failure Recovery** | IndexedDB audio cache + auto backoff retry; Replay or Retry without re-recording | Failed transcriptions typically require re-recording from scratch |
| **Platform Coverage** | macOS, Windows, Linux, iOS & Android system keyboards, and Web (PWA) from one Tauri v2 codebase | macOS, Windows, iOS & Android (no Linux desktop or instant Web app) |
| **Source Code & Auditability** | 100% Open Source (MIT) — inspect every prompt, fork, and build yourself | Proprietary closed-source commercial software |

> *Typeless is a trademark of its respective owner. Comparison is based on publicly documented features and pricing.*

---

## Cross-Platform Support

Built with **React**, **TypeScript**, **Tailwind CSS**, and **Tauri v2**.

| Platform | Runtime | Input | Capabilities |
| --- | --- | --- | --- |
| **macOS** | Tauri v2 Desktop | `Fn` global hotkeys | Native clipboard, CORS-free Rust HTTP proxy, HID-level `Fn` hotkeys, launch at login, Accessibility auto-paste |
| **Windows** | Tauri v2 Desktop | `Win + Shift + D / T / A` | Native clipboard, CORS-free Rust HTTP proxy, launch at login, silent hidden-window auto-paste |
| **Linux** | Tauri v2 Desktop | `Alt + Space` / `Alt + Shift + Space` / `Alt + A` | Native clipboard, CORS-free Rust HTTP proxy, XDG autostart, `xdotool` auto-paste |
| **iOS** | Tauri v2 Mobile + Keyboard Extension | System voice keyboard | Resident `AVAudioEngine` voice bridge that recovers after calls / route changes, configurable idle mic release, synced theme & config, keyboard dictations synced to History |
| **Android** | Tauri v2 Mobile + System IME | System voice keyboard | Edge-to-edge UI, vector keyboard icons, mic released on keyboard hide or app background, synced theme & config, keyboard dictations synced to History |
| **Web** | Vite / PWA | In-app shortcuts | Works immediately in any modern browser, with zero-key Web Speech fallback for instant testing |

---

## Quick Start

### Pre-built Releases

Download pre-built desktop binaries from [GitHub Releases](https://github.com/2040-hub/typenull/releases).

---

## Links & Community

- **Official Website:** [typenull.app](https://typenull.app)
- **Releases:** [GitHub Releases](https://github.com/2040-hub/typenull/releases)
- **Issues & Feedback:** [GitHub Issues](https://github.com/2040-hub/typenull/issues)
- **X (Twitter):** [@dbarobin](https://x.com/dbarobin)
- **Telegram:** [@robinwen](https://t.me/robinwen)
- **Organization:** [2040 Hub](https://2040.ai)

---

## License

Open source under the [MIT License](LICENSE).
