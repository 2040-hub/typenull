# Typenull

> **Speak, Don't Type.**
> **Typenull, the AI voice keyboard you actually control.**

A privacy-first, cross-platform AI voice dictation & polishing app powered by your own API keys (BYOK), with an [open-source basic engine](engine/). Mix and match OpenAI, Claude, Gemini, DeepSeek, Groq, or local Ollama — typically saving **over 90%** compared to a $30/month subscription. No account needed; an optional one adds hosted AI and sync.

[English](README.md) | [简体中文](README_cn.md)

[![Basic engine: MIT](https://img.shields.io/badge/Basic_engine-MIT-blue.svg)](engine/)
[![Platforms](https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20iOS%20%7C%20Android%20%7C%20Web-brightgreen)](#cross-platform-support)
[![Website](https://img.shields.io/badge/Website-typenull.app-black)](https://typenull.app/)

![Typenull Screenshot](images/typenull-en-v1.7.0.png)

---

## At a Glance

- **Typically Over 90% Cheaper (BYOK)** — Free app with pay-as-you-go API keys and no word cap, compared to $30/mo commercial voice subscriptions.
- **No Server in Between with Your Own Keys** — Audio and text go straight from your device to the AI providers you choose. History and dictionary stay on your device.
- **Optional Account** — Prefer no setup? Sign in without a password to use hosted AI without API keys, and sync history and dictionary between devices on a paid plan.
- **6 Platforms, Single Codebase** — Built with React, TypeScript, Tailwind CSS, and Tauri v2 for macOS, Windows, Linux, iOS, Android, and Web (PWA).
- **Global Hotkeys & Mobile Keyboards** — Native `Fn` hotkeys on macOS, platform-native shortcuts on Windows / Linux, and system keyboards on iOS & Android that work inside any app.
- **Voice, Pinyin & English in One Mobile Keyboard** — Speak or type without switching keyboards. Typing and word suggestions run fully offline and use your personal dictionary.
- **Transcribe First, Polish Second** — A speech model writes down what you said, then an LLM edits it lightly, keeping your wording, numbers, and negations.
- **Edit or Ask by Voice** — Select text and say what to change, or ask a question about it. On mobile, this also works with text you copied from a message or web page.
- **10+ AI Integrations** — Pair any STT engine with any LLM, or run 100% offline with Ollama and Local Whisper.
- **Open-Source Basic Engine (MIT)** — See how each AI provider is called in [`engine/`](engine/), or use the code in your own project. The apps and their tuned prompts are not open source.

---

## Three Voice Modes

Switch seamlessly between dictation, real-time voice translation, and spoken editing commands.

### 1. Dictate — Natural speech to crisp prose

Automatically removes filler words, resolves mid-sentence self-corrections, formats lists, and applies Pangu CJK–Latin spacing.

- **Spoken Input:**
  > "Um, let's ship v1.2 tomorrow—actually no, make that Friday afternoon. Two things: first, test Claude and DeepSeek latency, second, update the README with the 90% cost savings."
- **Typenull Output:**
  > Let's ship v1.2 on Friday afternoon. Two things:
  > 1. Test Claude and DeepSeek latency.
  > 2. Update the README with the 90% cost savings.

### 2. Translate — Real-time voice-to-text translation

Configure up to 3 quick-switch target languages while keeping technical terms, code identifiers, and natural tone intact.

- **Spoken Input (Chinese):**
  > "帮我同步一下进度，Tauri v2 的 Rust 代理已经修好了 CORS 问题，今天下班前合并到 main 分支。"
- **Translated Output (English):**
  > Quick status update: the Tauri v2 Rust proxy has resolved the CORS issue, and I will merge it into main before end of day.

### 3. Ask & Edit — Ask anything & Speak to Edit

Select text and say how to change it, or ask any question by voice. An edit replaces the selected text; an answer about it is added below, so the original stays in place.

- **Draft + Spoken Command:**
  > Draft: "Hey I might be late to the sync cuz my build broke."
  > Command: "Rewrite more concisely and professionally for Slack."
- **Polished Output:**
  > Quick heads-up: I may be a few minutes late to the sync while resolving a build issue.

---

## Works Everywhere You Type

One unified, Typeless-style experience across the desktop Floating HUD, the main Voice Studio, the iOS Keyboard Extension, and the Android Keyboard — shared design tokens, a 14-bar tapered waveform, a segmented mode track, and identical stage accents (`Dictating`, `Transcribing`, `Polishing`, `Inserted`).

### Desktop Global Shortcuts

| Platform | Dictate | Translate | Ask / Speak to Edit | Highlights |
| --- | --- | --- | --- | --- |
| **macOS** | `Fn` | `Fn + Left Shift` | `Fn + Space` | Exact `Fn` capture via native `CGEventTap` + `IOHIDManager` with strict modifier guards; `Option + Space` fallback |
| **Windows** | `Win + Shift + D` | `Win + Shift + T` | `Win + Shift + A` | No `Fn` needed; older configs migrate automatically; silent, windowless background auto-paste |
| **Linux** | `Alt + Space` | `Alt + Shift + Space` | `Alt + A` | Global shortcuts with `xdotool` auto-paste |

On macOS, hotkeys keep working while Typenull is covered by another window, closed to the menu bar, minimized, or hidden, and the app you are typing in keeps the focus. On every desktop platform, the recording capsule appears on the screen you are working on.

All desktop apps support close-to-tray and launch at login. At login, Typenull starts silently: no window opens, only the menu bar or tray icon appears, and the shortcuts work right away.

### iOS & Android System Keyboards

Use the switch at the top right of the keyboard to move between **Voice**, **拼** (Pinyin), and **EN** (English). Typenull remembers the last panel you used.

#### Typing: Pinyin & English

- **Pinyin** — The letters you type appear underlined in the text field, leaving the whole bar above the keys for candidates. Type whole sentences or just initials (`nh` → 你好), separate syllables with `'` (`xi'an`), and type `v` for ü. Expand the candidate row to see more words. One tap picks a candidate, even right after a swipe or while typing fast, and the keyboard learns your picks on the device.
- **English** — Automatic capitals, caps lock (double-tap Shift), and double-space for a period. Your words are never changed automatically.
- **Your dictionary while typing** — Entries from your personal dictionary (up to 200 characters each, up to 1,000 entries, manually added first) are offered first, also inside a sentence: `wenbin` → 温斌, `typen` → Typenull, `gpt` → GPT-5. Pure numbers (such as phone numbers or IDs) are suggested in both Chinese and English panels, and Chinese typing supports smart full-text matching — prefix matches first, then entries containing the typed keyword anywhere (for example, typing a city name surfaces matching full addresses).
- **Word suggestions** — English offers completions, spelling fixes (`teh` → the, `dont` → don't), pure-number completions from your dictionary, and the next word. Pinyin suggests words that often follow what you just entered (测试 → 结果), along with personal dictionary continuations, full-text matches, and pure-number completions.
- **Adapts to the field** — Number fields open on digits; email and URL fields open in English instead of Pinyin. Suggestions are off in number, email, URL, and password fields.
- **Offline and private** — What you type is never sent anywhere. On iOS, typing works without Full Access; voice input still needs it.

#### Voice

- **Dictate in any app** — Open the voice panel inside WeChat, WhatsApp, Chrome, Notes, or any other app to dictate, translate, or speak-to-edit with one tap, using the API keys or account, dictionary, and formatting rules from the Typenull app.
- **Select to edit** — Selecting text in the input field switches from Dictate to Ask automatically; deselecting it switches back.
- **Edit or ask about copied text** — For text outside the input field, such as a message you received, copy it, tap the copied-text button above the microphone, and say what you want. The result is inserted at your cursor. The copied text is read only when you start speaking; iOS may ask for permission to paste.
- **More room for the microphone** — Voice modes and the keyboard switch share one slim row, with a larger microphone button below. On iOS, the keyboard uses the system background and matches the light or dark style of the current field, including in Spotlight.
- **On-demand microphone** — On Android, the mic is acquired only while you are dictating and released when the keyboard hides. On iOS, a background voice engine keeps keyboard dictation instant and releases the mic after an idle period you choose.
- **Automatic return on iOS** — If the voice engine is asleep, the keyboard opens Typenull to restart it, and Typenull goes straight back to the app you came from. Recording starts only once you are back there. If Typenull cannot tell which app that was, it asks you to switch back yourself.
- **Foreground-only permission prompt** — Typenull only asks for microphone permission while the Typenull app itself is on screen. Requests from the keyboard are parked and replayed only if you return to Typenull shortly after.
- **iOS idle auto-release** — iOS shows the microphone indicator while the voice engine is ready. Choose how long the background voice engine stays ready after you leave Typenull or finish a keyboard dictation: `Disabled`, `5 min` (default), `30 min`, `4 hours`, `8 hours`, or `Forever`. When the window elapses, the mic is fully released and the indicator disappears; the next keyboard dictation re-arms automatically.
- **Android lifecycle release** — Leaving the app immediately releases any in-app recording, driven by the native Activity lifecycle.
- **Keyboard history sync** — Every keyboard dictation (completed or failed) is queued in a crash-safe local outbox and merged into the main app's History, Insights, and Personalization the next time you open it — deduplicated and never lost.

---

## Why Typenull

- **Bring Your Own API Keys (BYOK)** — Pair any Speech-to-Text engine with any LLM polisher, and pay providers directly at cost.
- **Built for Recognition Accuracy** — Dictionary terms go to the native vocabulary fields of `gemini-transcribe-1` and `gpt-transcribe`, and manually added terms take priority over auto-learned ones. If short phrases are recognized in the wrong language, set your **Main spoken language**; English terms can still be mixed in.
- **Mixed Chinese + English** — With the interface in Chinese, automatic detection tells `gemini-transcribe-1` and `gpt-transcribe` to expect both languages. The LLM then repairs English words that were misheard as similar-sounding Chinese or English.
- **Cleaner Audio** — The main app converts recordings to 16 kHz mono WAV and boosts quiet speech before sending them to Gemini. The iOS keyboard also boosts quiet speech, and keeps recording for a moment after you tap stop so the last syllable is not cut off.
- **Deterministic Typography** — Pangu-style CJK–Latin and number spacing out of the box, while protecting URLs, emails, inline code, and fenced code blocks.
- **Replay & Retry Pipeline** — Minimum-duration guard, RMS silence detection, 24 MB guard, exponential backoff on 429/5xx, and a local IndexedDB audio cache, so you can replay or retry a failed run without re-recording. If AI polishing fails during dictation, the transcript is inserted with a warning; if Translate or Ask fails, your text is left untouched.
- **Personal Dictionary & Contextual Association** — Your terms, names, addresses, pure numbers (up to 200 characters per entry), and spelling overrides guide recognition, polishing, and mobile typing, then are enforced on the final text on every platform (`type null` → Typenull, `deep-seek` → DeepSeek), leaving links, emails, and code unchanged. Under **Settings → General**, you can hide entries longer than a configurable limit (default 10 characters) from the list while keeping them searchable. New terms are learned only after they appear in more than one dictation. Recent dictation context also helps repair homophones.
- **Context Personalization** — Tailor tone instructions per workflow: Messaging, Email, Dev tools, AI assistants, Social platforms, and more.
- **Private by Default** — With your own API keys, no Typenull server ever touches your audio, transcripts, or keys, and mobile typing never leaves the device. Choose how long history is kept (`24h`, `7d`, `30d`, `Forever`); expired entries are deleted together with their recordings. Clearing the history, or shortening the retention so that entries would be lost, asks first.
- **Export Anytime** — Save your history and dictionary to the Downloads folder on desktop and web, through the share sheet on iOS, or to a place you pick on Android.
- **Bilingual & Consistent UI** — Full English / Simplified Chinese interface with System, Light, and Dark themes that also apply to window frames, menus, and the status bar. Menus and dialogs work the same on every platform, and animations respect your system's "reduce motion" setting. On phones, a floating navigation bar and a dedicated **Settings** tab make every option easy to reach and leave.
- **Insights & Live Savings Dashboard** — Track words dictated, time saved, average WPM, 28-week activity heatmap, daily streaks, personalization radar, and real-time cost savings while you use your own keys. Signed in, insights cover all your devices.
- **Custom Endpoints & Local AI** — Configure any OpenAI-compatible Base URL for Ollama, LM Studio, vLLM, Faster-Whisper, OpenRouter, or SiliconFlow.

---

## Optional Account, Sync & Plans

Typenull works without an account. Sign in only if you want hosted AI or sync.

| | Your own API keys (default) | Signed in |
| --- | --- | --- |
| **AI processing** | Your device connects directly to the providers you choose | The Typenull server passes audio and text to its AI providers and does not store them |
| **Setup** | Add your API keys, or run local models | Sign in with an email code, or with Google or GitHub on the website; no password or API keys |
| **Cost** | Pay your providers directly; no word cap | Free plan with a small monthly word allowance, or Pro / Max with higher limits |
| **History & dictionary** | Only on your device | On your device; Pro and Max can sync them between devices |

- **One account per email address** — On the [website](https://typenull.app/signin), sign in with Google, GitHub, or an email code; the apps use the email code. The same email address always opens the same account.
- **Your keys stay yours** — While you are signed in, your own API keys pause. They never leave the device and return when you sign out.
- **Separate data** — Account data and local data are kept apart, and local data is never uploaded to your account. To take your words along, export the dictionary, sign in, then import it.
- **Sync is off until you turn it on** — History and dictionary each have their own switch, on their own pages and in the account settings. Synced texts are encrypted on the server with a key the server holds, so this is not end-to-end encryption. Recordings are never stored. The cloud keeps the newest 10,000 history entries and 5,000 words; older ones stay on your devices.
- **Delete at any time** — Remove the cloud copy or your whole account whenever you like. After an account is deleted, a keyed hash of its email address is kept for 12 months with its last usage and coupons, to prevent abuse. Payment records also remain, without a link to the account.
- **Plans** — Compare Free, Pro, and Max and see current prices and limits at [typenull.app/pricing](https://typenull.app/pricing). Pay monthly or yearly by card or crypto, with coupon codes supported. One subscription works on all platforms.
- **Invite friends** — Share your 6-character invite code. While the reward program is open, you earn a share of your friends' payments and can withdraw it as USDC on Solana after review.
- **Account console** — Manage usage, billing, invitations, and sync at [typenull.app/admin](https://typenull.app/admin), with insights for today, 7 days, or 30 days.

See the [Privacy Policy](https://typenull.app/privacy) for what is processed and by whom.

---

## Supported AI Providers

Never get locked into a single vendor's model. With your own keys, mix and match any STT and LLM provider, or run 100% locally.

### Recommended Combinations

| Goal | STT | LLM |
| --- | --- | --- |
| **Best value, mixed Chinese + English** | `gemini-transcribe-1` | `deepseek-flash` |
| **Alternative on OpenAI** | `gpt-transcribe` | `deepseek-flash` |

### Speech-to-Text (STT)

| Provider | Models / Backends | Notes |
| --- | --- | --- |
| **Google Gemini** | `gemini-transcribe-1` (recommended), `gemini-3.8-flash`, `gemini-3.5-flash-lite` | Dedicated speech model with vocabulary and language hints; the general Flash models mishear more |
| **OpenAI** | `gpt-transcribe` (default), `gpt-4o-transcribe`, `gpt-4o-mini-transcribe`, `whisper-1` | Native keyword and language hints with `gpt-transcribe`; the other three shut down on 2027-02-26 |
| **Groq Whisper** | `whisper-large-v3-turbo`, `whisper-large-v3` | Ultra-low-latency Whisper inference |
| **Deepgram Nova** | `nova-3`, `nova-2` | Fast, accurate audio transcription |
| **Custom OpenAI-Compatible STT** | Local Whisper, Faster-Whisper, SiliconFlow (`SenseVoiceSmall`) | Full Custom Base URL support |
| **Browser Web Speech API** | Built-in browser speech recognition | No API key needed; for quick testing in the main app |

> **Gemini Single-Pass** is optional and off by default. It skips the separate LLM step for lower latency, at the cost of accuracy.

### AI Polish / Edit / Translate (LLM)

| Provider | Models / Backends | Notes |
| --- | --- | --- |
| **OpenAI (ChatGPT)** | `gpt-4o-mini`, `gpt-4.1-mini`, `gpt-4o`, `gpt-4.1` | Fast & reliable prose polishing |
| **Anthropic (Claude)** | `claude-haiku-5-5` (default), `claude-sonnet-5-6`, `claude-opus-5-6` | Natural, nuanced writing and editing; retired models migrate automatically |
| **Google (Gemini)** | `gemini-3.5-flash-lite`, `gemini-3.8-flash` | Low-cost, high-speed multilingual editing |
| **DeepSeek** | `deepseek-flash`, `deepseek-v4-pro` | Strong bilingual editing at low cost; the retired `deepseek-chat` / `deepseek-reasoner` migrate automatically |
| **Custom OpenAI-Compatible** | Ollama (`qwen2.5`, `llama3.2`), OpenRouter, SiliconFlow (`DeepSeek-V3`), LM Studio, vLLM | Full Custom Base URL support for proxies & self-hosting |

---

## Typenull vs Typeless

Inspired by Typeless's effortless dictation experience — rebuilt from the ground up so you control the models, privacy, and cost.

| Dimension | Typenull | Typeless |
| --- | --- | --- |
| **Pricing & Usage Limits** | Free app + pay-as-you-go BYOK (no word cap; typically over 90% less than $30/mo); optional hosted plans | Commercial subscription ($30/mo monthly or $12/mo annual; free plan with limited weekly words) |
| **AI Model Control** | Mix & match OpenAI, Claude, Gemini, DeepSeek, Groq, Deepgram, or local models | Uses AI providers picked by Typeless, such as Microsoft and Google; no model choice documented |
| **Privacy & Data Residency** | No server in between with your own keys; hosted AI and encrypted sync are optional | Audio is processed on Typeless cloud servers and then discarded; history stays on your device unless cloud sync is on |
| **Local AI & Custom Base URL** | Full support for Ollama, LM Studio, Local Whisper, vLLM & custom proxies | Cloud transcription, internet connection required; no custom endpoints or local models documented |
| **CJK–Latin Typography** | Deterministic Pangu spacing + URL/email/code block protection & smart lists | Supports switching languages mid-sentence; no published rules for CJK–Latin spacing or code |
| **Network Failure Recovery** | IndexedDB audio cache + auto backoff retry; Replay or Retry without re-recording | Retry button runs a failed dictation again with the same audio |
| **Platform Coverage** | macOS, Windows, Linux & Web, plus iOS & Android system keyboards for voice, Pinyin & English — one Tauri v2 codebase | macOS, Windows, Linux, iOS & Android; no web app listed |
| **Open Source** | [Basic AI engine](engine/) is open source (MIT): inspect or reuse the AI requests. The apps and their tuned prompts are not open source | Proprietary software; its terms prohibit reverse engineering |

> *Typeless is a trademark of its respective owner. Comparison is based on its public website, help pages and terms as of 2026-12-23.*

---

## Cross-Platform Support

Built with **React**, **TypeScript**, **Tailwind CSS**, and **Tauri v2**.

| Platform | Runtime | Input | Capabilities |
| --- | --- | --- | --- |
| **macOS** | Tauri v2 Desktop | `Fn` global hotkeys | Native clipboard, CORS-free Rust HTTP proxy, HID-level `Fn` hotkeys, launch at login, Accessibility auto-paste |
| **Windows** | Tauri v2 Desktop | `Win + Shift + D / T / A` | Native clipboard, CORS-free Rust HTTP proxy, launch at login, silent hidden-window auto-paste |
| **Linux** | Tauri v2 Desktop | `Alt + Space` / `Alt + Shift + Space` / `Alt + A` | Native clipboard, CORS-free Rust HTTP proxy, XDG autostart, `xdotool` auto-paste |
| **iOS** | Tauri v2 Mobile + Keyboard Extension | System keyboard: Voice / Pinyin / English | Offline typing & suggestions, resident `AVAudioEngine` voice bridge that recovers after calls / route changes, configurable idle mic release, system-matched keyboard appearance, synced config, keyboard dictations synced to History |
| **Android** | Tauri v2 Mobile + System IME | System keyboard: Voice / Pinyin / English | Offline typing & suggestions, edge-to-edge UI, vector keyboard icons, mic released on keyboard hide or app background, synced theme & config, keyboard dictations synced to History |
| **Web** | Vite / PWA | In-app shortcuts | Works immediately in any modern browser, with zero-key Web Speech fallback for instant testing |

---

## Quick Start

### 1. Download

Get the latest version from the [download page](https://typenull.app/downloads) or [GitHub Releases](https://github.com/2040-hub/typenull/releases/latest). The iOS build is only on GitHub Releases.

| Platform | File |
| --- | --- |
| **macOS 12+** (Apple Silicon) | `Typenull_<version>_macos_arm64.dmg` |
| **macOS 12+** (Intel) | `Typenull_<version>_macos_x64.dmg` |
| **Windows** (x64) | `Typenull_<version>_x64-setup.exe` |
| **Linux** (x64) | `Typenull_<version>_amd64.AppImage` or `Typenull_<version>_amd64.deb` |
| **Android 7.0+** (arm64) | `Typenull_<version>_android_arm64.apk` |
| **iOS** (arm64) | `Typenull_<version>_ios_arm64_unsigned.ipa` (unsigned, sideload required) |

> The macOS and Windows builds are not notarized or code-signed, so your system may show a security warning on first launch.

### 2. Add your API keys, or sign in

**With your own keys:** open **Providers & API**, choose an STT and an LLM provider, and enter your API keys. Use **Test connection** to check the LLM. To try dictation without an STT key, select **Browser Web Speech**.

**Without API keys:** open **Account** and sign in with an email code to use hosted AI. Your plan then appears next to the Typenull name on the home page.

### 3. Start speaking

- **Desktop:** press the [global shortcut](#desktop-global-shortcuts) for your platform in any app. On macOS, allow Typenull under **Accessibility** in **Privacy & Security**, and under **Input Monitoring** if macOS asks; without them, `Fn` shortcuts may not work. If `Fn` stops responding after an update, turn Typenull off and on in both lists. If you set up launch at login in version 1.6.3 or earlier, open Typenull once after updating so that it starts silently from then on.
- **iOS / Android:** enable the **Typenull** keyboard in system settings, then switch to it in any app. On iOS, also turn on **Allow Full Access** to use voice input. After updating Typenull, open the main app once to sync new settings and dictionary rules to the keyboard.

---

## Open-Source Basic Engine

[`engine/`](engine/) contains the TypeScript code that turns speech into clean text with your own API keys: the requests to each AI provider, retries and fallbacks, simple prompts and basic Chinese–English spacing. It comes with tests and a command-line example. See the [engine README](engine/README.md).

The tuned prompts and formatting rules of the apps, the apps themselves, the mobile keyboards and the hosted service are not part of it.

---

## Links & Community

- **Official Website:** [typenull.app](https://typenull.app)
- **Download:** [typenull.app/downloads](https://typenull.app/downloads)
- **User Guide:** [typenull.app/docs](https://typenull.app/docs)
- **Pricing:** [typenull.app/pricing](https://typenull.app/pricing)
- **Releases:** [GitHub Releases](https://github.com/2040-hub/typenull/releases)
- **Issues & Feedback:** [GitHub Issues](https://github.com/2040-hub/typenull/issues)
- **X (Twitter):** [@dbarobin](https://x.com/dbarobin)
- **Telegram:** [@robinwen](https://t.me/robinwen)
- **Organization:** [2040 Hub](https://2040.ai)

---

## License

The code in this repository, which is the basic engine in [`engine/`](engine/), is open source under the [MIT License](LICENSE). The Typenull apps are free to use with your own API keys, but their source code is not public.

The keyboard dictionaries are built from AOSP PinyinIME and LatinIME (Apache 2.0), [jieba](https://github.com/fxsjy/jieba), [phrase-pinyin-data](https://github.com/mozillazg/phrase-pinyin-data), [pinyin-data](https://github.com/mozillazg/pinyin-data), and [LCCC](https://github.com/thu-coai/CDial-GPT) (MIT), and [Tatoeba](https://tatoeba.org) sentences (CC BY 2.0 FR). Only words and word statistics are included, never the source sentences.
