# Typenull 引擎

[Typenull](https://typenull.app/zh) AI 引擎的基础版：用你自己的 API Key，把录音或口述原文变成通顺的文字。使用 TypeScript 编写，无运行时依赖，支持 Node.js 20+ 和浏览器。

[English](README.md) | 简体中文

> **这不是 App 使用的引擎。** 两者对各家 AI 服务的请求相同，但这里的提示词和排版都是简单版本。Typenull App 使用经过调优的提示词和更多排版规则，这部分不开源，因此 App 的效果会更好。

## 它做什么

1. **转写**：用你选的语音模型逐字转写，并按各家接口支持的方式传入词典和预期语言。
2. **润色**：用你选的大模型修正标点和明显错误，并去掉语气词。
3. **排版**：按固定规则修正词典拼写和中英文空格。网址、邮箱和代码保持原样。

语音输入时如果润色失败，会返回本地排版后的原文和 `polishError`，不会抛出异常。

共有三种模式：`dictate`（语音输入）、`translate`（翻译）和 `ask`（修改选中的文字，或回答相关问题）。

| | 支持的服务 |
| --- | --- |
| **语音识别** | OpenAI、Google Gemini、Groq、Deepgram，以及任意兼容 OpenAI 的接口 |
| **大模型** | OpenAI、Anthropic Claude、Google Gemini、DeepSeek，以及 Ollama 等任意兼容 OpenAI 的接口 |

## 试一试

引擎没有发布到 npm，请克隆仓库后构建：

```bash
git clone https://github.com/2040-hub/typenull && cd typenull/engine
npm install
npm run build

DEEPSEEK_API_KEY=... node examples/dictate.mjs --text "嗯我们明天四点开会"
GEMINI_API_KEY=... DEEPSEEK_API_KEY=... node examples/dictate.mjs recording.wav
```

## 在代码中使用

```ts
import { createDefaultSettings, runDictationPipeline } from 'typenull-engine';

const settings = createDefaultSettings();
settings.uiLanguage = 'zh-CN'; // 预期中英混说
settings.ai.sttProvider = 'gemini';
settings.ai.stt.gemini.apiKey = '...';
settings.ai.llmProvider = 'custom'; // 默认连接 http://localhost:11434/v1 的 Ollama
settings.ai.llm.custom.model = 'qwen2.5:7b';

const result = await runDictationPipeline({
  audioBlob, // MIME 类型正确的 Blob
  mode: 'dictate',
  settings,
  dictionary: [{ id: '1', word: 'Typenull', source: 'manual', createdAt: Date.now(), usageCount: 0 }],
});
console.log(result.polishedText);
```

请求直接发往你配置的服务。在网页中使用时，API Key 对该网页可见，部分服务也会拦截浏览器请求（CORS）；可以用 `setHttpTransport()` 改由原生 HTTP 客户端发送 JSON 请求。

## 代码导览

| 文件 | 内容 |
| --- | --- |
| `src/promptBuilder.ts` | 基础提示词，可从这里开始修改 |
| `src/providers.ts` | 各家服务的请求、重试、回退与完整流程 |
| `src/aiConfig.ts` | 模型差异、词汇与语言提示 |
| `src/textFormatter.ts` | 词典拼写与中英文空格 |
| `src/audioEncoding.ts` | 转为 16 kHz 单声道 WAV 并增强较轻的人声（仅浏览器；其他环境原样发送录音） |

用 `npm test` 运行测试。测试使用模拟的接口响应，不需要 API Key。

## 范围

对各家服务的请求、模型设置和音频转换取自同版本的 Typenull App。不包含 App 的提示词、排版与词典规则、场景语气、界面、存储、账号、托管服务和手机键盘。

## 开源协议

[MIT](../LICENSE)
