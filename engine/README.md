# Typenull Engine

A basic version of the AI engine behind [Typenull](https://typenull.app): it turns a recording, or raw spoken text, into clean text with your own API keys. TypeScript, no runtime dependencies, for Node.js 20+ and browsers.

English | [简体中文](README_cn.md)

> **This is not the engine of the apps.** The requests to the AI providers are the same, but the prompts and formatting here are simple ones. The Typenull apps use tuned prompts and more formatting rules, which are not open source, so expect better results from the apps.

## What it does

1. **Transcribes** the audio word for word with the speech model you choose. Your dictionary and expected languages are passed in the form each provider supports.
2. **Polishes** the transcript with the LLM you choose: fixes punctuation and clear mistakes, and leaves out fillers.
3. **Formats** the result with fixed rules: dictionary spelling and spaces between Chinese and English. URLs, emails and code stay as they are.

If polishing fails during dictation, you get the locally formatted transcript and `polishError` instead of an exception.

There are three modes: `dictate`, `translate`, and `ask`, which edits a selected text or answers a question about it.

| | Providers |
| --- | --- |
| **Speech to text** | OpenAI, Google Gemini, Groq, Deepgram, any OpenAI-compatible endpoint |
| **LLM** | OpenAI, Anthropic Claude, Google Gemini, DeepSeek, any OpenAI-compatible endpoint such as Ollama |

## Try it

The engine is not published on npm. Clone the repository and build it:

```bash
git clone https://github.com/2040-hub/typenull && cd typenull/engine
npm install
npm run build

DEEPSEEK_API_KEY=... node examples/dictate.mjs --text "um let's meet at four tomorrow"
GEMINI_API_KEY=... DEEPSEEK_API_KEY=... node examples/dictate.mjs recording.wav
```

## Use it in code

```ts
import { createDefaultSettings, runDictationPipeline } from 'typenull-engine';

const settings = createDefaultSettings();
settings.uiLanguage = 'zh-CN'; // expect mixed Chinese and English
settings.ai.sttProvider = 'gemini';
settings.ai.stt.gemini.apiKey = '...';
settings.ai.llmProvider = 'custom'; // Ollama at http://localhost:11434/v1 by default
settings.ai.llm.custom.model = 'qwen2.5:7b';

const result = await runDictationPipeline({
  audioBlob, // a Blob with the right MIME type
  mode: 'dictate',
  settings,
  dictionary: [{ id: '1', word: 'Typenull', source: 'manual', createdAt: Date.now(), usageCount: 0 }],
});
console.log(result.polishedText);
```

Requests go straight to the provider you configure. In a web page your API key is visible to that page, and some providers block browser requests (CORS); `setHttpTransport()` lets you send JSON requests through a native HTTP client instead.

## Where to look

| File | Content |
| --- | --- |
| `src/promptBuilder.ts` | The basic prompts; start here to adapt them |
| `src/providers.ts` | Requests to each provider, retries, fallbacks, and the pipeline |
| `src/aiConfig.ts` | Differences between models, vocabulary and language hints |
| `src/textFormatter.ts` | Dictionary spelling and Chinese–English spacing |
| `src/audioEncoding.ts` | 16 kHz mono WAV with quiet speech boosted (browsers only; elsewhere the recording is sent unchanged) |

Run the tests with `npm test`. They use mocked responses and need no API keys.

## Scope

The provider requests, model settings and audio conversion are taken from the Typenull app of the same version. Not included: the app's prompts, formatting and dictionary rules, tones for different contexts, interface, storage, accounts, the hosted service and the mobile keyboards.

## License

[MIT](../LICENSE)
