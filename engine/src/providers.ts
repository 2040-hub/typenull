import type {
  EngineSettings,
  DictationMode,
  DictionaryEntry,
  LLMProviderId,
  PipelineResult,
  STTProviderId,
} from './types.js';
import {
  buildGeminiTranscribeBody,
  buildSttVocabulary,
  claudeTuning,
  geminiGenerationConfig,
  geminiLanguageCodes,
  isGeminiTranscribeModel,
  isGptTranscribeModel,
  isSinglePassActive,
  parseGeminiInteractionText,
  resolveClaudeModel,
  resolveDeepSeekModel,
  shouldDisableDeepSeekThinking,
  sttLanguageHints,
} from './aiConfig.js';
import { toSpeechWav } from './audioEncoding.js';
import {
  buildPrompts,
  buildSttPromptHint,
  buildVerbatimSttPrompts,
  parseAskReply,
} from './promptBuilder.js';
import { applyDictionaryReplacements, formatOutputText, stripLlmArtifacts } from './textFormatter.js';
import { performHttpJson } from './http.js';

export class ProviderError extends Error {
  readonly code:
    | 'MISSING_KEY'
    | 'AUTH_ERROR'
    | 'RATE_LIMIT'
    | 'TIMEOUT'
    | 'AUDIO_TOO_LARGE'
    | 'EMPTY_AUDIO'
    | 'NETWORK'
    | 'PROVIDER_ERROR';
  readonly retryable: boolean;

  constructor(
    message: string,
    code: ProviderError['code'],
    retryable = false
  ) {
    super(message);
    this.name = 'ProviderError';
    this.code = code;
    this.retryable = retryable;
  }
}

export const STT_PROVIDER_META: Record<
  STTProviderId,
  {
    name: string;
    defaultBaseUrl: string;
    defaultModel: string;
    models: string[];
    costPerMinUsd: number;
    requiresKey: boolean;
    description: string;
    descriptionZh: string;
  }
> = {
  openai: {
    name: 'OpenAI Transcribe',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-transcribe',
    // The gpt-4o-* and whisper-1 models shut down on 2027-02-26
    models: ['gpt-transcribe', 'gpt-4o-transcribe', 'gpt-4o-mini-transcribe', 'whisper-1'],
    costPerMinUsd: 0.0045,
    requiresKey: true,
    description: 'High accuracy multilingual speech recognition with custom vocabulary prompts.',
    descriptionZh: '高准确度的多语言语音识别，支持自定义词汇提示。',
  },
  gemini: {
    name: 'Google Gemini Transcribe',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-transcribe-1',
    models: ['gemini-transcribe-1', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'],
    costPerMinUsd: 0.0032,
    requiresKey: true,
    description:
      'Use gemini-transcribe-1 for the best accuracy: a dedicated speech model with code-switching and dictionary biasing. General Flash / Flash-Lite chat models mishear more.',
    descriptionZh: '专用语音识别模型，中英混说准确率高，支持词典提示；通用 Flash 模型的误识别较多。',
  },
  groq: {
    name: 'Groq Whisper (Ultra-Fast)',
    defaultBaseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'whisper-large-v3-turbo',
    models: ['whisper-large-v3-turbo', 'whisper-large-v3'],
    costPerMinUsd: 0.00067,
    requiresKey: true,
    description: 'Sub-second Whisper inference at a fraction of a cent per minute.',
    descriptionZh: '亚秒级 Whisper 识别，每分钟成本不到一美分。',
  },
  deepgram: {
    name: 'Deepgram Nova',
    defaultBaseUrl: 'https://api.deepgram.com/v1',
    defaultModel: 'nova-3',
    models: ['nova-3', 'nova-2'],
    costPerMinUsd: 0.0043,
    requiresKey: true,
    description: 'Enterprise-grade low-latency speech-to-text with smart formatting.',
    descriptionZh: '低延迟的企业级语音识别，支持智能排版。',
  },
  custom: {
    name: 'Custom OpenAI-Compatible STT',
    defaultBaseUrl: 'http://localhost:8000/v1',
    defaultModel: 'whisper-1',
    models: ['whisper-1', 'FunAudioLLM/SenseVoiceSmall'],
    costPerMinUsd: 0,
    requiresKey: false,
    description: 'Connect local Whisper, Faster-Whisper, SiliconFlow, or any OpenAI-compatible endpoint.',
    descriptionZh: '连接本地 Whisper、Faster-Whisper、硅基流动或任意兼容 OpenAI 的接口。',
  },
};

export const LLM_PROVIDER_META: Record<
  LLMProviderId,
  {
    name: string;
    defaultBaseUrl: string;
    defaultModel: string;
    models: string[];
    costPer1kTokensUsd: number;
    description: string;
    descriptionZh: string;
  }
> = {
  openai: {
    name: 'OpenAI (ChatGPT)',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o', 'gpt-4.1'],
    costPer1kTokensUsd: 0.0003,
    description: 'Fast, reliable editing, filler removal, and multilingual translation.',
    descriptionZh: '快速稳定的润色、去语气词与多语言翻译。',
  },
  claude: {
    name: 'Anthropic (Claude)',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-haiku-5-5',
    models: ['claude-haiku-5-5', 'claude-sonnet-5-6', 'claude-opus-5-6'],
    costPer1kTokensUsd: 0.0002,
    description: 'Exceptional prose naturalness, tone matching, and nuanced self-correction.',
    descriptionZh: '文笔自然，擅长把握语气和口误自纠。',
  },
  gemini: {
    name: 'Google (Gemini)',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-3.5-flash-lite',
    models: ['gemini-3.5-flash-lite', 'gemini-3.8-flash'],
    costPer1kTokensUsd: 0.0002,
    description: 'Blazing fast and cost-effective across 100+ languages.',
    descriptionZh: '速度极快、性价比高，支持 100 多种语言。',
  },
  deepseek: {
    name: 'DeepSeek',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-flash',
    models: ['deepseek-flash', 'deepseek-v4-pro'],
    costPer1kTokensUsd: 0.0002,
    description: 'Outstanding Chinese & English bilingual polishing at ultra-low API cost.',
    descriptionZh: '中英双语润色效果出色，API 成本极低。',
  },
  custom: {
    name: 'Custom OpenAI-Compatible LLM',
    defaultBaseUrl: 'http://localhost:11434/v1',
    defaultModel: 'qwen2.5:7b',
    models: ['qwen2.5:7b', 'llama3.2', 'deepseek-ai/DeepSeek-V3'],
    costPer1kTokensUsd: 0,
    description: 'Ollama, OpenRouter, SiliconFlow, LM Studio, or any OpenAI-compatible API.',
    descriptionZh: 'Ollama、OpenRouter、硅基流动、LM Studio 或任意兼容 OpenAI 的接口。',
  },
};

const MAX_AUDIO_BYTES = 24 * 1024 * 1024; // 24 MB safety limit
/** Gemini caps the whole request at 20 MB; base64 adds a third on top of the audio. */
const MAX_GEMINI_INLINE_BYTES = 14 * 1024 * 1024;
const MAX_TIMEOUT_MS = 120_000;

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

function classifyHttpError(status: number, body: string, providerLabel: string): ProviderError {
  let detail = body.slice(0, 220);
  try {
    const parsed = JSON.parse(body) as { error?: { message?: string } | string; message?: string };
    if (typeof parsed.error === 'string') detail = parsed.error;
    else if (parsed.error?.message) detail = parsed.error.message;
    else if (parsed.message) detail = parsed.message;
  } catch {
    // Keep raw snippet
  }

  if (status === 401 || status === 403) {
    return new ProviderError(
      `${providerLabel} authentication failed (${status}). Check your API key. ${detail}`,
      'AUTH_ERROR',
      false
    );
  }
  if (status === 429) {
    return new ProviderError(
      `${providerLabel} rate limit exceeded (429). Please retry in a moment. ${detail}`,
      'RATE_LIMIT',
      true
    );
  }
  if (status >= 500) {
    return new ProviderError(
      `${providerLabel} server error (${status}). ${detail}`,
      'PROVIDER_ERROR',
      true
    );
  }
  return new ProviderError(
    `${providerLabel} request failed (${status}): ${detail}`,
    'PROVIDER_ERROR',
    false
  );
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const isRetryable =
        err instanceof ProviderError
          ? err.retryable
          : err instanceof Error && err.name === 'AbortError';
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 450 * Math.pow(2, attempt)));
    }
  }
  throw lastErr;
}

/**
 * POSTs JSON and returns the response body. Failures are classified inside the retry loop, so
 * 429 / 5xx responses and dropped connections are actually retried.
 */
async function postJson(
  url: string,
  headers: Record<string, string>,
  payload: unknown,
  timeoutMs: number,
  label: string
): Promise<string> {
  const body = JSON.stringify(payload);
  return withRetry(async () => {
    let res: { status: number; body: string };
    try {
      res = await performHttpJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body,
        timeoutMs,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const timedOut =
        (err instanceof Error && err.name === 'AbortError') || /timed? ?out|deadline/i.test(message);
      throw timedOut
        ? new ProviderError(`${label} request timed out.`, 'TIMEOUT', false)
        : new ProviderError(`Network error connecting to ${label}: ${message}`, 'NETWORK', true);
    }
    if (res.status < 200 || res.status >= 300) {
      throw classifyHttpError(res.status, res.body, label);
    }
    return res.body;
  });
}

function parseJson<T>(body: string, label: string): T {
  try {
    return JSON.parse(body) as T;
  } catch {
    throw new ProviderError(`${label} returned an unreadable response.`, 'PROVIDER_ERROR', false);
  }
}

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string; thought?: boolean }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { totalTokenCount?: number };
}

/** Extracts the answer (without thought summaries) and surfaces blocked responses as errors. */
function readGeminiText(parsed: GeminiGenerateResponse, label: string): string {
  const candidate = parsed.candidates?.[0];
  const text = (candidate?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? '')
    .join('')
    .trim();
  const reason = parsed.promptFeedback?.blockReason ?? candidate?.finishReason;
  if (!text && reason && reason !== 'STOP') {
    throw new ProviderError(`${label} returned no text (${reason}).`, 'PROVIDER_ERROR', false);
  }
  return text;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function extensionForMime(mime: string): string {
  if (mime.includes('mp4') || mime.includes('m4a')) return 'm4a';
  if (mime.includes('ogg')) return 'ogg';
  if (mime.includes('wav')) return 'wav';
  if (mime.includes('mpeg') || mime.includes('mp3')) return 'mp3';
  return 'webm';
}

/**
 * Transcribes an audio Blob using the configured STT provider.
 */
export async function transcribeAudio(
  audioBlob: Blob,
  settings: EngineSettings,
  dictionary: DictionaryEntry[],
  mode: DictationMode,
  selectedContext?: string,
): Promise<{ text: string; alreadyPolished: boolean; costUsd: number }> {
  if (audioBlob.size === 0) {
    throw new ProviderError('Recorded audio is empty.', 'EMPTY_AUDIO', false);
  }
  if (audioBlob.size > MAX_AUDIO_BYTES) {
    throw new ProviderError(
      'Audio exceeds 24 MB limit. Try a shorter recording.',
      'AUDIO_TOO_LARGE',
      false
    );
  }

  const providerId = settings.ai.sttProvider;
  const creds = settings.ai.stt[providerId];
  const meta = STT_PROVIDER_META[providerId];
  if (meta.requiresKey && !creds.apiKey.trim()) {
    throw new ProviderError(
      `Missing API key for ${meta.name}.`,
      'MISSING_KEY',
      false
    );
  }

  const baseUrl = trimTrailingSlash(creds.baseUrl?.trim() || meta.defaultBaseUrl);
  const model = creds.model.trim() || meta.defaultModel;
  const timeoutMs = settings.ai.requestTimeoutMs || 30_000;

  // 1. Gemini: dedicated transcribe models (Interactions API) or general multimodal models
  if (providerId === 'gemini') {
    const audio = await toSpeechWav(audioBlob, MAX_GEMINI_INLINE_BYTES);
    if (audio.size > MAX_GEMINI_INLINE_BYTES) {
      throw new ProviderError(
        'Recording is too long for Gemini. Try a shorter recording.',
        'AUDIO_TOO_LARGE',
        false
      );
    }
    const base64Audio = await blobToBase64(audio);
    const containerMime = (audio.type || 'audio/webm').split(';')[0] || 'audio/webm';
    const mimeType = containerMime === 'audio/mp4' ? 'audio/m4a' : containerMime;
    const singlePass = isSinglePassActive(settings, mode);
    const headers = { 'x-goog-api-key': creds.apiKey.trim() };
    // Long dictations need more than the default timeout: allow 1 s per 64 KB (2 s of WAV audio)
    const audioTimeoutMs = Math.min(
      MAX_TIMEOUT_MS,
      Math.max(timeoutMs, 15_000 + Math.round(audio.size / 64))
    );
    const costUsd = meta.costPerMinUsd * 0.5;

    if (isGeminiTranscribeModel(model)) {
      const label = 'Gemini Transcribe';
      const body = await postJson(
        `${baseUrl}/interactions`,
        headers,
        buildGeminiTranscribeBody({
          model,
          base64Audio,
          mimeType,
          smart: singlePass,
          vocabulary: buildSttVocabulary(dictionary),
          languageCodes: geminiLanguageCodes(settings.dictationLanguage, settings.uiLanguage),
        }),
        audioTimeoutMs,
        label
      );
      let text: string;
      try {
        text = parseGeminiInteractionText(body);
      } catch {
        throw new ProviderError(`${label} returned an unreadable response.`, 'PROVIDER_ERROR', false);
      }
      return { text, alreadyPolished: singlePass, costUsd };
    }

    const prompts = singlePass
      ? buildPrompts({ mode, settings, dictionary, selectedContext })
      : buildVerbatimSttPrompts(settings, dictionary);
    const body = await postJson(
      `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`,
      headers,
      {
        systemInstruction: { parts: [{ text: prompts.systemPrompt }] },
        contents: [
          {
            role: 'user',
            parts: [{ inlineData: { mimeType, data: base64Audio } }, { text: prompts.userPrompt }],
          },
        ],
        generationConfig: geminiGenerationConfig(model, 0),
      },
      audioTimeoutMs,
      'Gemini Audio'
    );
    const text = readGeminiText(
      parseJson<GeminiGenerateResponse>(body, 'Gemini Audio'),
      'Gemini Audio'
    );
    return { text, alreadyPolished: singlePass, costUsd };
  }

  // 2. Deepgram Nova
  if (providerId === 'deepgram') {
    const langParam =
      settings.dictationLanguage && settings.dictationLanguage !== 'auto'
        ? `&language=${encodeURIComponent(settings.dictationLanguage)}`
        : '&detect_language=true';
    const url = `${baseUrl}/listen?model=${encodeURIComponent(model)}&smart_format=true${langParam}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Token ${creds.apiKey.trim()}`,
          'Content-Type': audioBlob.type || 'audio/webm',
        },
        body: audioBlob,
        signal: controller.signal,
      });
      const bodyText = await response.text();
      if (!response.ok) {
        throw classifyHttpError(response.status, bodyText, 'Deepgram');
      }
      const parsed = JSON.parse(bodyText) as {
        results?: { channels?: Array<{ alternatives?: Array<{ transcript?: string }> }> };
      };
      const text = parsed.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() ?? '';
      return { text, alreadyPolished: false, costUsd: meta.costPerMinUsd * 0.5 };
    } catch (err) {
      if (err instanceof ProviderError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ProviderError('Deepgram request timed out.', 'TIMEOUT', true);
      }
      throw new ProviderError(
        `Network error connecting to Deepgram: ${err instanceof Error ? err.message : String(err)}`,
        'NETWORK',
        true
      );
    } finally {
      clearTimeout(timer);
    }
  }

  // 3. OpenAI / Groq / Custom OpenAI-Compatible multipart/form-data Whisper endpoint
  const url = `${baseUrl}/audio/transcriptions`;
  const label = meta.name;
  const formData = new FormData();
  const ext = extensionForMime(audioBlob.type || 'audio/webm');
  formData.append('file', audioBlob, `recording.${ext}`);
  formData.append('model', model);
  if (isGptTranscribeModel(model)) {
    // gpt-transcribe rejects `language` alongside `languages[]`, and has native keyword biasing
    for (const code of sttLanguageHints(settings.dictationLanguage, settings.uiLanguage)) {
      formData.append('languages[]', code);
    }
    for (const term of buildSttVocabulary(dictionary, 100)) formData.append('keywords[]', term);
  } else {
    if (settings.dictationLanguage && settings.dictationLanguage !== 'auto') {
      formData.append('language', settings.dictationLanguage);
    }
    const sttPrompt = buildSttPromptHint(dictionary);
    if (sttPrompt) {
      formData.append('prompt', sttPrompt);
    }
  }

  const headers: Record<string, string> = {};
  if (creds.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${creds.apiKey.trim()}`;
  }

  return withRetry(async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
        signal: controller.signal,
      });
      const bodyText = await response.text();
      if (!response.ok) {
        throw classifyHttpError(response.status, bodyText, label);
      }
      const parsed = JSON.parse(bodyText) as { text?: string };
      return {
        text: (parsed.text ?? '').trim(),
        alreadyPolished: false,
        costUsd: meta.costPerMinUsd * 0.5,
      };
    } catch (err) {
      if (err instanceof ProviderError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ProviderError(`${label} request timed out.`, 'TIMEOUT', true);
      }
      throw new ProviderError(
        `Network error connecting to ${label}: ${err instanceof Error ? err.message : String(err)}`,
        'NETWORK',
        true
      );
    } finally {
      clearTimeout(timer);
    }
  });
}

/**
 * Polishes, edits, or translates text via the selected LLM provider
 * (ChatGPT, Claude, Gemini, DeepSeek, or Custom OpenAI-compatible).
 */
export async function polishWithLlm(
  rawText: string,
  settings: EngineSettings,
  dictionary: DictionaryEntry[],
  mode: DictationMode,
  selectedContext?: string,
): Promise<{ text: string; costUsd: number }> {
  const providerId = settings.ai.llmProvider;
  const creds = settings.ai.llm[providerId];
  const meta = LLM_PROVIDER_META[providerId];

  if (providerId !== 'custom' && !creds.apiKey.trim()) {
    throw new ProviderError(
      `Missing API key for ${meta.name}.`,
      'MISSING_KEY',
      false
    );
  }

  const baseUrl = trimTrailingSlash(creds.baseUrl?.trim() || meta.defaultBaseUrl);
  const configuredModel = creds.model.trim() || meta.defaultModel;
  const model =
    providerId === 'deepseek'
      ? resolveDeepSeekModel(configuredModel, baseUrl)
      : providerId === 'claude'
        ? resolveClaudeModel(configuredModel, baseUrl)
        : configuredModel;
  const timeoutMs = settings.ai.requestTimeoutMs || 30_000;

  const { systemPrompt, userPrompt } = buildPrompts({
    mode,
    settings,
    dictionary,
    rawTranscript: rawText,
    selectedContext,
  });

  // 1. Anthropic Claude Messages API
  if (providerId === 'claude') {
    const url = `${baseUrl}/messages`;
    const payload = {
      model,
      max_tokens: 8192,
      // No temperature: current Claude models refuse it
      ...claudeTuning(model),
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    };

    const body = await postJson(
      url,
      {
        'x-api-key': creds.apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      payload,
      timeoutMs,
      'Anthropic Claude'
    );

    const parsed = parseJson<{
      content?: Array<{ type?: string; text?: string }>;
      stop_reason?: string;
      usage?: { input_tokens?: number; output_tokens?: number };
    }>(body, 'Anthropic Claude');
    // Text before a refusal is incomplete, and a second try does not help
    if (parsed.stop_reason === 'refusal') {
      throw new ProviderError('Anthropic Claude declined this text.', 'PROVIDER_ERROR', false);
    }
    const text =
      parsed.content
        ?.filter((block) => block.type === 'text')
        .map((block) => block.text ?? '')
        .join('')
        .trim() ?? '';
    const tokens = (parsed.usage?.input_tokens ?? 300) + (parsed.usage?.output_tokens ?? 150);
    return { text, costUsd: (tokens / 1000) * meta.costPer1kTokensUsd };
  }

  // 2. Google Gemini GenerateContent API
  if (providerId === 'gemini') {
    const body = await postJson(
      `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`,
      { 'x-goog-api-key': creds.apiKey.trim() },
      {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: geminiGenerationConfig(model, 0.2),
      },
      timeoutMs,
      'Google Gemini'
    );
    const parsed = parseJson<GeminiGenerateResponse>(body, 'Google Gemini');
    const text = readGeminiText(parsed, 'Google Gemini');
    const tokens = parsed.usageMetadata?.totalTokenCount ?? 400;
    return { text, costUsd: (tokens / 1000) * meta.costPer1kTokensUsd };
  }

  // 3. OpenAI / DeepSeek / Custom OpenAI-Compatible Chat Completions
  const url = `${baseUrl}/chat/completions`;
  const headers: Record<string, string> = {};
  if (creds.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${creds.apiKey.trim()}`;
  }

  const payload = {
    model,
    temperature: 0.2,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    ...(providerId === 'deepseek' && shouldDisableDeepSeekThinking(model, baseUrl)
      ? { thinking: { type: 'disabled' } }
      : {}),
  };

  const label = meta.name;
  const body = await postJson(url, headers, payload, timeoutMs, label);
  const parsed = parseJson<{
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { total_tokens?: number };
  }>(body, label);
  const text = parsed.choices?.[0]?.message?.content?.trim() ?? '';
  const tokens = parsed.usage?.total_tokens ?? 400;
  return { text, costUsd: (tokens / 1000) * meta.costPer1kTokensUsd };
}

/**
 * Extracts potential domain/proper-noun terms (e.g., CamelCase, Acronyms, tech terms)
 * that aren't in the user's dictionary yet.
 */
export function detectCandidateDictionaryTerms(
  text: string,
  existingDictionary: DictionaryEntry[]
): string[] {
  const existing = new Set(existingDictionary.map((d) => d.word.toLowerCase()));
  const matches = text.match(/\b(?:[A-Z][a-z]+[A-Z][A-Za-z0-9]*|[A-Z]{3,6}|0x[A-Za-z0-9]{2,})\b/g) ?? [];
  const unique = new Set<string>();
  const stopwords = new Set(['THE', 'AND', 'FOR', 'YOU', 'ARE', 'NOT', 'BUT', 'ALL', 'WPM', 'USD']);
  for (const m of matches) {
    if (!existing.has(m.toLowerCase()) && !stopwords.has(m)) {
      unique.add(m);
    }
  }
  return Array.from(unique).slice(0, 3);
}

/**
 * Keeps only terms that an earlier dictation already contained. A one-off misrecognition must not
 * enter the dictionary, where it would bias every later recognition towards the same mistake.
 */
export function filterCorroboratedTerms(terms: string[], earlierTexts: string[]): string[] {
  return terms.filter((term) => {
    // Detected terms consist of letters and digits only
    const re = new RegExp(`(?<![A-Za-z0-9_])${term}(?![A-Za-z0-9_])`);
    return earlierTexts.some((text) => re.test(text));
  });
}

/**
 * True when "polished" dictation is far longer than what was said, meaning the LLM answered or
 * elaborated on the transcript instead of editing it.
 */
export function isRunawayPolish(rawText: string, polishedText: string): boolean {
  return polishedText.length > rawText.length * 2.5 + 80;
}

function missingTextError(settings: EngineSettings): ProviderError {
  return new ProviderError(
    settings.uiLanguage === 'zh-CN'
      ? '没有要处理的文字：请先选中或粘贴它，再说一次。'
      : 'No text to work on. Select or paste it, then try again.',
    'PROVIDER_ERROR',
    false
  );
}

/**
 * End-to-end voice dictation / translation / ask pipeline.
 */
export async function runDictationPipeline(params: {
  audioBlob?: Blob;
  rawTranscriptOverride?: string;
  mode: DictationMode;
  settings: EngineSettings;
  dictionary: DictionaryEntry[];
  selectedContext?: string;
  onStageChange?: (stage: 'transcribing' | 'polishing') => void;
}): Promise<PipelineResult> {
  const start = performance.now();
  const {
    audioBlob,
    rawTranscriptOverride,
    mode,
    settings,
    dictionary,
    selectedContext,
    onStageChange,
  } = params;

  let rawText = (rawTranscriptOverride ?? '').trim();
  let alreadyPolished = false;
  let totalCost = 0;

  if (!rawText && audioBlob) {
    onStageChange?.('transcribing');
    const stt = await transcribeAudio(
      audioBlob,
      settings,
      dictionary,
      mode,
      selectedContext,
    );
    rawText = stt.text;
    alreadyPolished = stt.alreadyPolished;
    totalCost += stt.costUsd;
  }

  if (!rawText) {
    throw new ProviderError('No speech detected in the recording.', 'EMPTY_AUDIO', false);
  }

  let polishedText = rawText;
  let usedLlm: LLMProviderId | undefined;
  let polishError: string | undefined;

  const shouldPolishWithLlm =
    !alreadyPolished && (!settings.ai.skipLlmPolish || mode !== 'dictate');

  if (shouldPolishWithLlm) {
    onStageChange?.('polishing');
    const polish = () =>
      polishWithLlm(rawText, settings, dictionary, mode, selectedContext);
    try {
      let llm = await polish();
      totalCost += llm.costUsd;
      if (!llm.text) {
        // Without a text to work on, a request like "polish this" has no possible answer
        if (mode === 'ask' && !selectedContext?.trim()) throw missingTextError(settings);
        // Models occasionally return nothing at all; a second try usually helps
        llm = await polish();
        totalCost += llm.costUsd;
      }
      if (!llm.text) {
        throw new ProviderError('The LLM returned an empty response.', 'PROVIDER_ERROR', false);
      }
      if (mode === 'dictate' && isRunawayPolish(rawText, llm.text)) {
        throw new ProviderError(
          'The LLM answered the dictation instead of editing it.',
          'PROVIDER_ERROR',
          false
        );
      }
      polishedText = llm.text;
      usedLlm = settings.ai.llmProvider;
    } catch (err) {
      // A good transcript must not be lost to a polishing failure. Translate / Ask have no
      // meaningful fallback, so those still fail.
      if (mode !== 'dictate') throw err;
      polishError = err instanceof Error ? err.message : String(err);
    }
  }

  const hasSelection = Boolean(selectedContext?.trim());
  let answersSelection = false;
  let finalFormatted: string;
  if (mode === 'ask') {
    const reply = parseAskReply(polishedText);
    answersSelection = hasSelection && reply.isAnswer;
    // The text may be code, a list or an email: dictation clean-up would damage it
    finalFormatted = applyDictionaryReplacements(stripLlmArtifacts(reply.text), dictionary);
    if (!finalFormatted) {
      throw new ProviderError('The LLM returned an empty response.', 'PROVIDER_ERROR', false);
    }
  } else {
    finalFormatted = formatOutputText(
      polishedText,
      settings.formatting,
      alreadyPolished || Boolean(usedLlm),
      dictionary
    );
  }

  // Terms are learned from the user's own speech, not from what the assistant wrote
  const suggestedTerms = settings.formatting.autoAddDictionaryTerms && mode !== 'ask'
    ? detectCandidateDictionaryTerms(finalFormatted, dictionary)
    : [];

  return {
    rawText,
    polishedText: finalFormatted,
    answersSelection,
    suggestedTerms,
    sttProvider: settings.ai.sttProvider,
    llmProvider: usedLlm,
    estimatedCostUsd: totalCost,
    latencyMs: Math.round(performance.now() - start),
    polishError,
  };
}

/**
 * Tests connectivity to an LLM provider with a tiny ping request.
 */
export async function testLlmConnection(
  providerId: LLMProviderId,
  settings: EngineSettings
): Promise<{ ok: boolean; latencyMs: number; message: string }> {
  const start = performance.now();
  const testSettings: EngineSettings = {
    ...settings,
    ai: { ...settings.ai, llmProvider: providerId },
  };
  try {
    const res = await polishWithLlm('Hello, testing Typenull connection.', testSettings, [], 'dictate');
    return {
      ok: Boolean(res.text),
      latencyMs: Math.round(performance.now() - start),
      message: `Connected (${Math.round(performance.now() - start)} ms)`,
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Math.round(performance.now() - start),
      message: err instanceof Error ? err.message : String(err),
    };
  }
}
