# Typenull

> **动口不动手。**
> **Typenull，真正由你掌控的开源 AI 语音输入法。**

开源、隐私优先、跨平台的 AI 语音输入与润色应用。自带 API Key（BYOK），自由组合 OpenAI、Claude、Gemini、DeepSeek、Groq 或本地 Ollama，零中转服务器，相比商业订阅最高节省 **99%** 费用。

[English](README.md) | [简体中文](README_cn.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20iOS%20%7C%20Android%20%7C%20Web-brightgreen)](#全平台支持)
[![Website](https://img.shields.io/badge/Website-typenull.pages.dev-black)](https://typenull.pages.dev/)

---

## 核心亮点

- **BYOK 按量计费，最高省 99%** — 开源免费应用，自带 API Key 无字数上限，对比 $30/月商业语音输入法订阅大幅降低成本。
- **零中转服务器，100% 本地隐私** — 设备直连你指定的 AI 接口，API Key、历史记录与音频仅保存在本机，零云端留存。
- **单一代码库覆盖 6 大平台** — 基于 React + TypeScript + Tailwind CSS + Tauri v2 构建，全面覆盖 macOS、Windows、Linux、iOS、Android 与 Web（PWA）。
- **10+ 主流 AI 引擎自由组合** — 自由搭配最快的 STT 与最懂你的 LLM，或通过 Ollama 与本地 Whisper 全程离线运行。
- **100% MIT 开源可审计** — 提示词与网络请求完全透明，可自由审查、二次开发与自行构建。

---

## 三种语音模式

在语音输入、实时语音翻译与语音问答 / 选中编辑之间无缝切换，自然开口即得可直接发送的书面文字。

### 1. 语音输入（Dictate）— 自然口述直出书面文本

自动去除「嗯」「那个」等口语语气词、识别口误自我纠正、自动整理编号列表，并完成盘古中英文与数字空格。

- **口述原文：**
  > 「嗯，我们明天发 v1.2 吧——哦不对，改成周五下午。主要有两件事，第一测试一下Claude和DeepSeek的延迟，第二把节省99%成本的数据更新到 README 里。」
- **Typenull 输出：**
  > 我们周五下午发布 v1.2，主要有两件事：
  > 1. 测试 Claude 和 DeepSeek 的延迟；
  > 2. 将节省 99% 成本的数据更新到 README 中。

### 2. 语音翻译（Translate）— 实时语音转译目标语言

支持预设最多 3 个常用目标语言一键切换，同时准确保留技术术语、代码标识与自然表达。

- **中文口述：**
  > 「跟大家同步一下，Tauri v2 的 Rust 代理已经彻底解决了 CORS 问题，我会在下班前合并到 main 分支。」
- **实时英文输出：**
  > Quick update: the Tauri v2 Rust proxy has fully resolved the CORS issue, and I will merge it into main before end of day.

### 3. 问答与编辑（Ask & Speak to Edit）— 语音问答 & 选中编辑

粘贴或选中已有文本后，直接用语音下达改写指令，或直接语音提问并获得可直接粘贴的结果。

- **原文 + 语音指令：**
  > 原文：「不好意思我这边构建挂了可能要晚点进会」
  > 指令：「改得更简洁正式一点，适合发工作群。」
- **润色结果：**
  > 同步一下：我这边正在排查一个构建问题，稍晚几分钟入会，抱歉让大家久等。

---

## 为什么选择 Typenull

- **自带主流 AI API Key（BYOK）** — 自由搭配任意语音识别（STT）与大模型润色（LLM），或启用 **Gemini 原生音频**单次直出模式，按官方成本付费。
- **确定性自然排版引擎** — 内置盘古风格中英文与数字自动空格，同时严格保护 URL、邮箱、行内代码与代码块不被误改。
- **高健壮性录音与重试管线** — 内置 RMS 静音检测、24 MB 体积保护、429/5xx 指数退避重试与本地 IndexedDB 音频缓存，失败可直接回放或一键重试。
- **个人专属词典** — 自动发现或手动添加专有名词、人名、术语与替换映射，直接注入 STT 与 LLM 提示词提升准确率。
- **分场景语气个性化** — 为即时通讯、邮件、开发工具、AI 助手、社交平台等不同场景分别定制语气与排版指令。
- **无中转服务器，纯本地历史记录** — 你的音频、转写文本和 API Key 永不经过任何第三方中转服务器。支持 `24 小时` / `7 天` / `30 天` / `永久` 保留策略及 JSON 导出。
- **中英双语与自适应主题** — 完整支持简体中文 / English 界面切换，以及跟随系统 / 浅色 / 深色模式，桌面与移动端均清晰易用。
- **数据洞察与实时省钱看板** — 直观统计累计口述字数、节省时间、平均语速（WPM）、28 周活跃热力图、连续天数、个性化雷达图及 BYOK 实时成本节省。
- **自定义接口与本地私有模型** — 完整支持自定义 Base URL，轻松对接 Ollama、LM Studio、vLLM、Faster-Whisper、OpenRouter 或 SiliconFlow。

---

## 支持的主流 AI 引擎

拒绝黑盒绑定。将最快的语音识别与最懂你的大模型自由组合，或全程离线本地运行。

### 语音识别引擎（STT）

| 服务商 | 模型 / 后端 | 说明 |
| --- | --- | --- |
| **Google Gemini 原生音频** | `gemini-2.5-flash`、`gemini-2.5-pro` | 支持单次直出模式：一步完成识别与润色 |
| **OpenAI** | `gpt-4o-mini-transcribe`、`gpt-4o-transcribe`、`whisper-1` | 高准确度云端语音转写 |
| **Groq Whisper** | `whisper-large-v3-turbo`、`whisper-large-v3` | 超低延迟 Whisper 推理 |
| **Deepgram Nova** | `nova-3`、`nova-2` | 低延迟、高准确度音频转写 |
| **自定义 OpenAI 兼容 STT** | 本地 Whisper、Faster-Whisper、SiliconFlow | 完整支持自定义 Base URL |
| **浏览器 Web Speech API** | 浏览器内置语音识别 | 免 API Key 本地回退，开箱即可体验 |

### AI 润色 / 编辑 / 翻译（LLM）

| 服务商 | 模型 / 后端 | 说明 |
| --- | --- | --- |
| **OpenAI (ChatGPT)** | `gpt-4o-mini`、`gpt-4.1-mini`、`gpt-4o`、`gpt-4.1` | 快速稳定的书面文本润色 |
| **Anthropic (Claude)** | `claude-3-5-haiku-latest`、`claude-sonnet-4` | 自然细腻的写作与改写体验 |
| **Google (Gemini)** | `gemini-2.5-flash`、`gemini-2.5-pro` | 低成本、高速多语言编辑与翻译 |
| **DeepSeek** | `deepseek-chat`、`deepseek-reasoner` | 优秀的中文与双语高性价比模型 |
| **自定义 OpenAI 兼容接口** | Ollama、OpenRouter、SiliconFlow、LM Studio、vLLM | 支持自定义 Base URL，兼容中转代理与私有部署 |

---

## Typenull vs Typeless

参考 Typeless 的顺滑语音体验，从底层重新设计——把模型选择、数据隐私与费用控制权彻底交还给你。

| 对比维度 | Typenull | Typeless |
| --- | --- | --- |
| **定价与字数限制** | 开源免费 + 自带 Key 按量付费（无字数上限，最高省 99%） | 商业订阅制（月付 $30/月，年付 $12/月；免费版限每周 4,000 词） |
| **AI 模型控制权** | 自由组合 OpenAI、Claude、Gemini、DeepSeek、Groq、Deepgram 或本地模型 | 封闭黑盒云端管线，无法自选模型或替换引擎 |
| **隐私与数据驻留** | 零中转服务器；API Key、历史记录与音频仅保存在本机 | 音频与转写内容需经由厂商云端服务器处理 |
| **本地模型与自定义接口** | 原生支持 Ollama、LM Studio、本地 Whisper、vLLM 及自定义 Base URL | 仅限官方云端服务，不支持自定义端点或离线本地模型 |
| **中英混排与代码排版** | 确定性盘古中英/数字空格 + 保护 URL/邮箱/代码块 + 智能分段列表 | 通用润色，缺少针对中英混排与代码片段的确定性排版保护 |
| **弱网与失败恢复** | 本地 IndexedDB 音频缓存 + 指数退避重试，失败可回放或一键重试 | 网络中断或识别失败后通常需要重新录音 |
| **多平台支持** | 单一 Tauri v2 代码库覆盖 macOS、Windows、Linux、iOS、Android 与 Web | 支持 macOS、Windows、iOS、Android（无 Linux 桌面端与即开 Web 版） |
| **开源与可审计性** | 100% MIT 开源，提示词与网络请求完全透明，可自由二次开发 | 闭源商业软件 |

> *Typeless 为其各自所有者的商标。以上对比基于公开文档的功能与定价信息。*

---

## 全平台支持

基于 **React** + **TypeScript** + **Tailwind CSS** + **Tauri v2** 构建。

| 平台 | 运行形态 | 特性说明 |
| --- | --- | --- |
| **macOS** | Tauri v2 | 原生剪贴板、Rust 无 CORS 请求代理，支持辅助功能自动粘贴（`osascript`） |
| **Windows** | Tauri v2 | 原生剪贴板、Rust 无 CORS 请求代理，支持 `SendKeys` 一键自动粘贴 |
| **Linux** | Tauri v2 | 原生剪贴板、Rust 无 CORS 请求代理，支持 `xdotool` 自动粘贴 |
| **iOS** | Tauri Mobile / PWA | 移动端响应式触控界面，原生兼容 Safari / WKWebView `audio/mp4` 录音 |
| **Android** | Tauri Mobile / PWA | 移动端响应式触控界面，兼容 WebView / Chrome `audio/webm` 录音 |
| **Web** | Vite / PWA | 任意现代浏览器即开即用，内置免 Key Web Speech 回退便于快速体验 |

---

## 快速开始

### 30 秒本地启动

```bash
# 克隆并启动 Web / PWA 应用
git clone https://github.com/2040-hub/typenull.git
cd typenull
npm install
npm run dev

# 或启动原生桌面应用（macOS / Windows / Linux）
npm run tauri:dev
```

### 下载发行版本

可直接前往 [GitHub Releases](https://github.com/2040-hub/typenull/releases) 下载预编译桌面端安装包。

---

## 相关链接与社区

- **官方网站：** [typenull.pages.dev](https://typenull.pages.dev/)
- **发行版本：** [GitHub Releases](https://github.com/2040-hub/typenull/releases)
- **问题与反馈：** [GitHub Issues](https://github.com/2040-hub/typenull/issues)
- **X (Twitter)：** [@dbarobin](https://x.com/dbarobin)
- **Telegram：** [@robinwen](https://t.me/robinwen)
- **组织主页：** [2040 Hub](https://2040.ai)

---

## 开源协议

基于 [MIT License](LICENSE) 开源。
