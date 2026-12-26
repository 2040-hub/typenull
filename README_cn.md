# Typenull

> **动口不动手。**
> **Typenull，真正由你掌控的 AI 语音输入法。**

隐私优先、跨平台的 AI 语音输入与润色应用，[基础版引擎开源](engine/README_cn.md)。自带 API Key（BYOK），自由组合 OpenAI、Claude、Gemini、DeepSeek、Groq 或本地 Ollama，相比每月 $30 的商业订阅通常可节省 **90% 以上**。无需账号即可使用；也可以选择登录账号，使用托管 AI 与云同步。

[English](README.md) | [简体中文](README_cn.md)

[![基础版引擎：MIT](https://img.shields.io/badge/Basic_engine-MIT-blue.svg)](engine/README_cn.md)
[![Platforms](https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20iOS%20%7C%20Android%20%7C%20Web-brightgreen)](#全平台支持)
[![Website](https://img.shields.io/badge/Website-typenull.app-black)](https://typenull.app/)

![Typenull 产品截图](images/typenull-zh-v1.7.0.png)

---

## 核心亮点

- **BYOK 按量计费，通常省 90% 以上** — 应用免费，自带 API Key 无字数上限，对比 $30/月的商业语音输入法订阅大幅降低成本。
- **自带 Key，无中转服务器** — 音频和文本从设备直接发送至你选择的 AI 服务，历史记录与词典仅保存在本机。
- **可选账号** — 不想配置？免密码登录即可使用托管 AI，无需 API Key；付费方案还可在设备间同步历史记录与词典。
- **单一代码库覆盖 6 大平台** — 基于 React + TypeScript + Tailwind CSS + Tauri v2 构建，全面覆盖 macOS、Windows、Linux、iOS、Android 与 Web（PWA）。
- **全局快捷键与手机系统键盘** — macOS 原生 `Fn` 热键，Windows / Linux 贴合系统习惯的快捷键，iOS 与 Android 系统键盘可在任意 App 中使用。
- **语音、拼音、英文合一的手机键盘** — 说话或打字都无需切换键盘，打字与联想完全离线，并会用上你的个人词典。
- **先转写，后润色** — 语音模型先写下你说的内容，再由 LLM 轻度编辑，保留原有的用词、数字和否定表达。
- **动口改文字、问问题** — 选中文字后说出修改要求，或针对它提问。在手机上，从消息或网页中复制的文字同样适用。
- **10+ 主流 AI 引擎自由组合** — 任意搭配 STT 与 LLM，或通过 Ollama 与本地 Whisper 全程离线运行。
- **基础版引擎开源（MIT）** — 对各家 AI 服务的请求代码都在 [`engine/`](engine/README_cn.md)，可以查看，也可以用在自己的项目里。App 及其调优后的提示词不开源。

---

## 三种语音模式

在语音输入、实时语音翻译与语音问答 / 选中编辑之间无缝切换，自然开口即得可直接发送的书面文字。

### 1. 语音输入（Dictate）— 自然口述直出书面文本

自动去除「嗯」「那个」等口语语气词、识别口误自我纠正、自动整理编号列表，并完成盘古中英文与数字空格。

- **口述原文：**
  > 「嗯，我们明天发 v1.2 吧——哦不对，改成周五下午。主要有两件事，第一测试一下Claude和DeepSeek的延迟，第二把节省90%成本的数据更新到 README 里。」
- **Typenull 输出：**
  > 我们周五下午发布 v1.2，主要有两件事：
  > 1. 测试 Claude 和 DeepSeek 的延迟；
  > 2. 将节省 90% 成本的数据更新到 README 中。

### 2. 语音翻译（Translate）— 实时语音转译目标语言

支持预设最多 3 个常用目标语言一键切换，同时准确保留技术术语、代码标识与自然表达。

- **中文口述：**
  > 「跟大家同步一下，Tauri v2 的 Rust 代理已经彻底解决了 CORS 问题，我会在下班前合并到 main 分支。」
- **实时英文输出：**
  > Quick update: the Tauri v2 Rust proxy has fully resolved the CORS issue, and I will merge it into main before end of day.

### 3. 问答与编辑（Ask & Speak to Edit）— 语音问答 & 选中编辑

选中文字后说出修改要求，或直接语音提问。修改结果会替换选中的文字；针对选中文字的回答会添加在下方，原文保持不变。

- **原文 + 语音指令：**
  > 原文：「不好意思我这边构建挂了可能要晚点进会」
  > 指令：「改得更简洁正式一点，适合发工作群。」
- **润色结果：**
  > 同步一下：我这边正在排查一个构建问题，稍晚几分钟入会，抱歉让大家久等。

---

## 随处可用的语音输入

桌面端悬浮 HUD、主界面语音工作台、iOS 键盘扩展与 Android 系统键盘共享同一套 Typeless 风格设计：统一色板、14 柱渐缩声波、分段式模式切换条，以及一致的状态配色（录音、识别、润色、已填入）。

### 桌面端全局快捷键

| 平台 | 语音输入 | 语音翻译 | 问答 / 选中编辑 | 特性说明 |
| --- | --- | --- | --- | --- |
| **macOS** | `Fn` | `Fn + Left Shift` | `Fn + Space` | 基于原生 `CGEventTap` + `IOHIDManager` 精确监听 `Fn`，严格组合键防误触；提供 `Option + Space` 备用方案 |
| **Windows** | `Win + Shift + D` | `Win + Shift + T` | `Win + Shift + A` | 无需 `Fn` 键；旧版配置自动迁移；静默无黑框后台自动粘贴 |
| **Linux** | `Alt + Space` | `Alt + Shift + Space` | `Alt + A` | 全局快捷键，配合 `xdotool` 自动填入 |

在 macOS 上，即使 Typenull 被其他窗口盖住、关闭到菜单栏、最小化或隐藏，热键依然有效，且不会抢走当前应用的焦点。在所有桌面平台上，录音条都会显示在你正在使用的屏幕上。

桌面端均支持关闭到托盘与开机自启。开机时 Typenull 会静默启动：不弹出窗口，仅显示菜单栏或托盘图标，快捷键立即可用。

### iOS 与 Android 系统键盘

通过键盘右上角的切换条，可在**语音**、**拼**（拼音）与 **EN**（英文）之间切换，Typenull 会记住你上次使用的面板。

#### 打字：拼音与英文

- **拼音** — 输入的字母带下划线直接显示在输入框里，按键上方整行留给候选词。支持整句输入与首字母简拼（`nh` → 你好），用 `'` 分隔音节（`xi'an`），用 `v` 输入 ü。可展开查看更多候选词。刚滑动完候选栏或打字较快时，点一次也能选中候选词，并会在本机学习你选过的词。
- **英文** — 自动首字母大写，双击 Shift 锁定大写，连按两次空格输入句号。不会自动改动你输入的单词。
- **打字时使用个人词典** — 优先给出个人词典中的词条（单条最长支持 200 个字符，最多使用 1,000 条，手动添加的优先），写在整句里也可以：`wenbin` → 温斌、`typen` → Typenull、`gpt` → GPT-5。词典中的纯数字（如手机号、证件号）在中/英文键盘中均可联想补全；中文输入还支持全文智能匹配——优先展示前缀匹配，同时支持全文包含匹配（例如输入城市或地名即可联想出对应的完整地址）。
- **联想词** — 英文提供单词补全、拼写建议（`teh` → the、`dont` → don't）、词典纯数字补全和下一个词；拼音提供常接在刚输入文字后面的词（测试 → 结果），以及个人词典续写、全文包含匹配与纯数字补全。
- **适配输入框** — 数字输入框直接显示数字，邮箱与网址输入框使用英文而非拼音。数字、邮箱、网址与密码输入框不显示联想词。
- **离线且私密** — 打字内容不会发送到任何地方。在 iOS 上，未开启「允许完全访问」也能打字，语音输入仍需开启。

#### 语音

- **任意 App 内语音输入** — 在微信、WhatsApp、浏览器、备忘录等任意 App 中打开语音面板，一键完成语音输入、翻译或选中编辑，自动使用 Typenull App 中的 API Key 或账号、词典与排版规则。
- **选中即可编辑** — 在输入框中选中文字，会自动从语音输入切换到问答模式，取消选中后自动切回。
- **编辑或询问已复制的文字** — 对于输入框以外的文字（例如收到的消息），先复制，再点麦克风上方的已复制文字按钮，然后说出要求，结果会插入到光标处。只有在你开始说话时才会读取复制的内容；iOS 可能会询问是否允许粘贴。
- **给麦克风更多空间** — 语音模式与键盘切换合并为窄窄的一行，下方是更大的麦克风按钮。在 iOS 上，键盘使用系统背景，并跟随当前输入框的浅色或深色样式，在 Spotlight 搜索中也是如此。
- **麦克风按需获取** — Android 仅在录音时启用麦克风，键盘收起即释放；iOS 由后台语音引擎保证键盘听写即开即用，并在你设定的空闲时长后释放麦克风。
- **iOS 自动返回** — 如果语音引擎已休眠，键盘会打开 Typenull 重新启动它，随后 Typenull 立即返回你原来的 App，回到那里后才开始录音。如果无法识别原来的 App，Typenull 会提示你手动切换回去。
- **仅前台申请权限** — 只有 Typenull App 停留在前台时才会弹出麦克风授权；来自键盘的请求会被暂存，仅在你短时间内回到 Typenull 时才继续。
- **iOS 空闲自动释放** — 语音引擎就绪期间，iOS 会显示麦克风提示。可选择离开 Typenull 或键盘听写结束后语音引擎保持就绪的时长：`禁用`、`5 分钟`（默认）、`30 分钟`、`4 小时`、`8 小时` 或 `永久`。到时后麦克风完全释放、顶部提示消失，下次键盘听写会自动重新激活。
- **Android 生命周期释放** — 离开 App 时基于原生 Activity 生命周期立即释放录音，不残留麦克风提示。
- **键盘记录同步** — 键盘中的每一次语音输入（成功或失败）都会先写入防崩溃的本地待同步队列，下次打开主 App 时合并到历史记录、数据洞察与场景个性化中，按 ID 去重，绝不丢失。

---

## 为什么选择 Typenull

- **自带主流 AI API Key（BYOK）** — 自由搭配任意语音识别（STT）与大模型润色（LLM），直接按服务商官方价格付费。
- **为识别准确性优化** — 词典词条会传入 `gemini-transcribe-1` 与 `gpt-transcribe` 的原生词汇字段，手动添加的词条优先于自动学习的词条。如果短句被识别成其他语言，可指定**主要口述语言**，仍可夹杂英文术语。
- **中英混说** — 界面语言为中文时，自动检测会告知 `gemini-transcribe-1` 与 `gpt-transcribe` 同时存在中英两种语言，再由 LLM 修复被误听成谐音中文或近音英文的单词。
- **更干净的音频** — 主应用会先将录音转换为 16 kHz 单声道 WAV，并提升过小的音量，再发送给 Gemini。iOS 键盘同样会提升过小的音量，并在点击停止后继续录制片刻，避免截掉最后一个音节。
- **确定性自然排版引擎** — 内置盘古风格中英文与数字自动空格，同时严格保护 URL、邮箱、行内代码与代码块不被误改。
- **高健壮性录音与重试管线** — 内置最短时长保护、RMS 静音检测、24 MB 体积保护、429/5xx 指数退避重试与本地 IndexedDB 音频缓存，失败后可直接回放或一键重试，无需重新录音。语音输入时如果 AI 润色失败，会填入识别原文并给出提示；翻译或问答失败时，不会改动你的文字。
- **个人专属词典与上下文联想** — 术语、人名、地址、纯数字（单条最长 200 个字符）与替换映射会同时用于识别、润色与手机键盘联想，并在所有平台上对最终文本强制生效（`type null` → Typenull、`deep-seek` → DeepSeek），链接、邮箱与代码保持不变。在**设置 → 通用**中可开启隐藏过长词条（默认超过 10 个字符不展示，1–200 可调），列表更整洁且仍可通过搜索找到。新词只有在多次听写中出现后才会自动收录。近期听写上下文也会帮助修复同音词。
- **分场景语气个性化** — 为即时通讯、邮件、开发工具、AI 助手、社交平台等不同场景分别定制语气与排版指令。
- **默认保护隐私** — 使用自己的 API Key 时，音频、转写文本和 Key 都不经过 Typenull 服务器，手机键盘的打字内容也不会离开本机。历史记录可选择保留 `24 小时` / `7 天` / `30 天` / `永久`，到期后连同录音一起删除。清空历史记录，或缩短保留时间会删掉记录时，会先请你确认。
- **随时导出** — 历史记录与词典在桌面端和 Web 版保存到「下载」文件夹，在 iOS 上通过分享面板导出，在 Android 上保存到你选择的位置。
- **中英双语与统一外观** — 完整支持简体中文 / English 界面切换，以及跟随系统 / 浅色 / 深色模式，主题同时应用到窗口边框、菜单和状态栏。菜单与对话框在各平台上操作一致，动画遵循系统的「减弱动态效果」设置。手机端采用悬浮底部导航栏与独立的**设置**标签页，每个选项都容易找到，也容易返回。
- **数据洞察与实时省钱看板** — 直观统计累计口述字数、节省时间、平均语速（WPM）、28 周活跃热力图、连续天数、个性化雷达图，以及使用自己的 Key 时的实时成本节省。登录后，数据洞察涵盖你的所有设备。
- **自定义接口与本地私有模型** — 完整支持自定义 Base URL，轻松对接 Ollama、LM Studio、vLLM、Faster-Whisper、OpenRouter 或 SiliconFlow。

---

## 可选的账号、同步与方案

不登录账号也能使用 Typenull。只有需要托管 AI 或云同步时，才需要登录。

| | 使用自己的 API Key（默认） | 登录账号 |
| --- | --- | --- |
| **AI 处理** | 设备直连你选择的服务商 | 音频和文本经 Typenull 服务器转发给其 AI 服务商，不做保存 |
| **配置** | 填入 API Key，或运行本地模型 | 使用邮箱验证码登录，官网还支持 Google 或 GitHub；无需密码和 API Key |
| **费用** | 直接向服务商付费，无字数上限 | 免费版每月含少量字数，Pro / Max 额度更高 |
| **历史记录与词典** | 仅保存在本机 | 保存在本机，Pro 与 Max 可在设备间同步 |

- **同一邮箱，同一账号** — 在[官网](https://typenull.app/zh/signin)可使用 Google、GitHub 或邮箱验证码登录，App 内使用邮箱验证码。同一邮箱始终对应同一个账号。
- **Key 始终属于你** — 登录期间会暂停使用你自己的 API Key。Key 不会离开本机，退出登录后恢复使用。
- **数据相互独立** — 账号数据与本地数据分开保存，本地数据不会上传到账号。如需把词条带到账号，请先导出词典，登录后再导入。
- **同步默认关闭** — 历史记录和词典可分别开关，开关位于各自的页面和账号设置中。同步的文本在服务器上加密存储，密钥由服务器持有，因此不是端到端加密。录音从不保存。云端保留最新的 10,000 条历史记录和 5,000 个词条，更早的仍保存在你的设备上。
- **随时删除** — 你可以随时删除云端数据或整个账号。删除账号后，邮箱的加密哈希会连同最后的用量和优惠码记录保留 12 个月，用于防止滥用；付款记录也会保留，但不再与账号关联。
- **方案** — 免费版、Pro 与 Max 的对比、最新价格和额度见 [typenull.app/zh/pricing](https://typenull.app/zh/pricing)。支持月付和年付，可用银行卡或加密货币付款，也可使用优惠码。一份订阅全平台通用。
- **邀请好友** — 分享你的 6 位邀请码。返佣活动开放期间，好友付款后你可获得一定比例的返佣，审核通过后以 Solana 链上的 USDC 提现。
- **用户后台** — 在 [typenull.app/admin](https://typenull.app/admin) 管理用量、账单、邀请与同步，并查看今天、近 7 天或近 30 天的数据洞察。

数据如何处理、由谁处理，详见[隐私政策](https://typenull.app/zh/privacy)。

---

## 支持的主流 AI 引擎

拒绝黑盒绑定。使用自己的 Key，将最快的语音识别与最懂你的大模型自由组合，或全程离线本地运行。

### 推荐组合

| 目标 | STT | LLM |
| --- | --- | --- |
| **性价比最佳，适合中英混说** | `gemini-transcribe-1` | `deepseek-flash` |
| **使用 OpenAI 的备选方案** | `gpt-transcribe` | `deepseek-flash` |

### 语音识别引擎（STT）

| 服务商 | 模型 / 后端 | 说明 |
| --- | --- | --- |
| **Google Gemini** | `gemini-transcribe-1`（推荐）、`gemini-3.8-flash`、`gemini-3.5-flash-lite` | 专用语音识别模型，支持词汇与语言提示；通用 Flash 模型更容易听错 |
| **OpenAI** | `gpt-transcribe`（默认）、`gpt-4o-transcribe`、`gpt-4o-mini-transcribe`、`whisper-1` | `gpt-transcribe` 原生支持关键词与语言提示；其余三个模型将于 2027-02-26 下线 |
| **Groq Whisper** | `whisper-large-v3-turbo`、`whisper-large-v3` | 超低延迟 Whisper 推理 |
| **Deepgram Nova** | `nova-3`、`nova-2` | 低延迟、高准确度音频转写 |
| **自定义 OpenAI 兼容 STT** | 本地 Whisper、Faster-Whisper、SiliconFlow（`SenseVoiceSmall`） | 完整支持自定义 Base URL |
| **浏览器 Web Speech API** | 浏览器内置语音识别 | 无需 API Key，适合在主应用中快速体验 |

> **Gemini 单次直出**为可选模式，默认关闭。开启后会跳过单独的 LLM 润色步骤，延迟更低，但准确性较差。

### AI 润色 / 编辑 / 翻译（LLM）

| 服务商 | 模型 / 后端 | 说明 |
| --- | --- | --- |
| **OpenAI (ChatGPT)** | `gpt-4o-mini`、`gpt-4.1-mini`、`gpt-4o`、`gpt-4.1` | 快速稳定的书面文本润色 |
| **Anthropic (Claude)** | `claude-haiku-5-5`（默认）、`claude-sonnet-5-6`、`claude-opus-5-6` | 自然细腻的写作与改写体验；已停用的旧模型会自动迁移 |
| **Google (Gemini)** | `gemini-3.5-flash-lite`、`gemini-3.8-flash` | 低成本、高速多语言编辑与翻译 |
| **DeepSeek** | `deepseek-flash`、`deepseek-v4-pro` | 中英双语表现优秀、性价比高；已下线的 `deepseek-chat` / `deepseek-reasoner` 会自动迁移 |
| **自定义 OpenAI 兼容接口** | Ollama（`qwen2.5`、`llama3.2`）、OpenRouter、SiliconFlow（`DeepSeek-V3`）、LM Studio、vLLM | 支持自定义 Base URL，兼容中转代理与私有部署 |

---

## Typenull vs Typeless

参考 Typeless 的顺滑语音体验，从底层重新设计——把模型选择、数据隐私与费用控制权彻底交还给你。

| 对比维度 | Typenull | Typeless |
| --- | --- | --- |
| **定价与字数限制** | App 免费 + 自带 Key 按量付费（无字数上限，通常比 $30/月省 90% 以上）；另有可选的托管方案 | 商业订阅制（月付 $30/月，年付 $12/月；免费版每周字数有限） |
| **AI 模型控制权** | 自由组合 OpenAI、Claude、Gemini、DeepSeek、Groq、Deepgram 或本地模型 | 由 Typeless 选定 AI 服务商（如 Microsoft、Google），公开文档未提供自选模型 |
| **隐私与数据驻留** | 使用自己的 Key 时无中转服务器；托管 AI 与加密同步为可选 | 音频在 Typeless 云端处理后即删除；历史记录存于本机，可选云同步 |
| **本地模型与自定义接口** | 原生支持 Ollama、LM Studio、本地 Whisper、vLLM 及自定义 Base URL | 云端转写，需要联网；公开文档未提及自定义接口或本地模型 |
| **中英混排与代码排版** | 确定性盘古中英/数字空格 + 保护 URL/邮箱/代码块 + 智能分段列表 | 支持句中切换语言；未公开中英空格与代码的排版规则 |
| **弱网与失败恢复** | 本地 IndexedDB 音频缓存 + 指数退避重试，失败可回放或一键重试 | 提供“重试”按钮，可用同一段录音重新识别 |
| **多平台支持** | 单一 Tauri v2 代码库覆盖 macOS、Windows、Linux 与 Web，并提供支持语音、拼音、英文的 iOS / Android 系统键盘 | 支持 macOS、Windows、Linux、iOS、Android；下载页未列出 Web 版 |
| **开源情况** | [基础版 AI 引擎](engine/README_cn.md)以 MIT 协议开源，可查看并复用 AI 请求代码；App 及其调优后的提示词不开源 | 专有软件，服务条款禁止逆向工程 |

> *Typeless 为其各自所有者的商标。以上对比基于其官网、帮助文档和服务条款，核实日期：2026-12-23。*

---

## 全平台支持

基于 **React** + **TypeScript** + **Tailwind CSS** + **Tauri v2** 构建。

| 平台 | 运行形态 | 输入方式 | 特性说明 |
| --- | --- | --- | --- |
| **macOS** | Tauri v2 桌面端 | `Fn` 全局热键 | 原生剪贴板、Rust 无 CORS 请求代理、HID 级 `Fn` 热键、开机自启、辅助功能自动粘贴 |
| **Windows** | Tauri v2 桌面端 | `Win + Shift + D / T / A` | 原生剪贴板、Rust 无 CORS 请求代理、开机自启、静默无闪烁自动粘贴 |
| **Linux** | Tauri v2 桌面端 | `Alt + Space` / `Alt + Shift + Space` / `Alt + A` | 原生剪贴板、Rust 无 CORS 请求代理、XDG 开机自启、`xdotool` 自动粘贴 |
| **iOS** | Tauri v2 移动端 + 键盘扩展 | 系统键盘：语音 / 拼音 / 英文 | 离线打字与联想、常驻 `AVAudioEngine` 语音引擎（通话 / 蓝牙中断后自动恢复）、可配置空闲释放麦克风、键盘外观跟随系统输入框、配置同步、键盘输入同步至历史记录 |
| **Android** | Tauri v2 移动端 + 系统输入法 | 系统键盘：语音 / 拼音 / 英文 | 离线打字与联想、全面屏安全区适配、矢量键盘图标、键盘收起或退到后台即释放麦克风、主题与配置同步、键盘输入同步至历史记录 |
| **Web** | Vite / PWA | 应用内快捷键 | 任意现代浏览器即开即用，内置免 Key Web Speech 回退便于快速体验 |

---

## 快速开始

### 1. 下载安装

前往[下载页](https://typenull.app/zh/downloads)或 [GitHub Releases](https://github.com/2040-hub/typenull/releases/latest) 下载最新版本。iOS 版本仅在 GitHub Releases 提供。

| 平台 | 文件 |
| --- | --- |
| **macOS 12+**（Apple 芯片） | `Typenull_<version>_macos_arm64.dmg` |
| **macOS 12+**（Intel） | `Typenull_<version>_macos_x64.dmg` |
| **Windows**（x64） | `Typenull_<version>_x64-setup.exe` |
| **Linux**（x64） | `Typenull_<version>_amd64.AppImage` 或 `Typenull_<version>_amd64.deb` |
| **Android 7.0+**（arm64） | `Typenull_<version>_android_arm64.apk` |
| **iOS**（arm64） | `Typenull_<version>_ios_arm64_unsigned.ipa`（未签名，需自行侧载） |

> macOS 与 Windows 安装包未经公证或代码签名，首次启动时系统可能会显示安全提示。

### 2. 配置 API Key，或登录账号

**使用自己的 Key：** 打开 **AI 接口配置**，选择 STT 与 LLM 服务商并填入 API Key，可点击**测试连接**检查 LLM 是否可用。如果暂时没有 STT 的 API Key，可选择**浏览器 Web Speech** 体验语音输入。

**不使用 API Key：** 打开**账号**，用邮箱验证码登录，即可使用托管 AI。登录后，首页的 Typenull 名称旁会显示你当前的方案。

### 3. 开始使用

- **桌面端：** 在任意 App 中按下对应平台的[全局快捷键](#桌面端全局快捷键)。在 macOS 上，请在**隐私与安全性**中为 Typenull 开启**辅助功能**权限；如果系统提示，还需开启**输入监控**，否则 `Fn` 快捷键可能无法使用。如果更新后 `Fn` 没有反应，请在这两项中将 Typenull 关闭后重新打开。如果你在 1.6.3 或更早版本中开启过开机自启，更新后请手动打开一次 Typenull，之后即可静默启动。
- **iOS / Android：** 在系统设置中启用 **Typenull** 键盘，然后在任意 App 中切换使用。在 iOS 上，还需开启**允许完全访问**才能使用语音输入。更新 Typenull 后，请先打开一次主应用，将新配置与词典规则同步到键盘。

---

## 开源的基础版引擎

[`engine/`](engine/README_cn.md) 是用你自己的 API Key 把语音变成通顺文字的 TypeScript 代码：对各家 AI 服务的请求、重试与回退、简单的提示词，以及基础的中英文空格处理。附带测试和命令行示例，详见[引擎说明](engine/README_cn.md)。

其中不包含 App 调优后的提示词和排版规则、App 本身、手机键盘和托管服务。

---

## 相关链接与社区

- **官方网站：** [typenull.app/zh](https://typenull.app/zh)
- **下载：** [typenull.app/zh/downloads](https://typenull.app/zh/downloads)
- **使用指南：** [typenull.app/zh/docs](https://typenull.app/zh/docs)
- **方案与价格：** [typenull.app/zh/pricing](https://typenull.app/zh/pricing)
- **发行版本：** [GitHub Releases](https://github.com/2040-hub/typenull/releases)
- **问题与反馈：** [GitHub Issues](https://github.com/2040-hub/typenull/issues)
- **X (Twitter)：** [@dbarobin](https://x.com/dbarobin)
- **Telegram：** [@robinwen](https://t.me/robinwen)
- **组织主页：** [2040 Hub](https://2040.ai)

---

## 开源协议

本仓库中的代码，即 [`engine/`](engine/README_cn.md) 基础版引擎，基于 [MIT License](LICENSE) 开源。Typenull App 可使用自己的 API Key 免费使用，但源代码不公开。

键盘词库由 AOSP PinyinIME 与 LatinIME（Apache 2.0）、[jieba](https://github.com/fxsjy/jieba)、[phrase-pinyin-data](https://github.com/mozillazg/phrase-pinyin-data)、[pinyin-data](https://github.com/mozillazg/pinyin-data)、[LCCC](https://github.com/thu-coai/CDial-GPT)（MIT）以及 [Tatoeba](https://tatoeba.org) 例句（CC BY 2.0 FR）生成，仅包含词语及其统计数据，不含原始语句。
