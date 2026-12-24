import type { EngineSettings, DictationMode, DictionaryEntry, UILanguage } from './types.js';

/**
 * Pure helpers that decide *how* a dictation is recognized (model quirks, vocabulary biasing,
 * language hints).
 */

/** Dedicated Gemini speech-to-text models (`gemini-transcribe-1`, `gemini-3.5-transcribe`, ...). */
export function isGeminiTranscribeModel(model: string): boolean {
  const m = model.trim().toLowerCase().replace(/^models\//, '');
  return /^gemini-.*transcribe/.test(m) && !m.includes('live');
}

/** OpenAI's `gpt-transcribe` takes `keywords[]` / `languages[]` instead of `language`. */
export function isGptTranscribeModel(model: string): boolean {
  return /^gpt-transcribe(?:-|$)/i.test(model.trim());
}

function isOfficialDeepSeekUrl(baseUrl?: string): boolean {
  const url = (baseUrl ?? '').trim();
  return !url || /^https:\/\/api\.deepseek\.com(?:\/|$)/i.test(url);
}

/**
 * DeepSeek retired `deepseek-chat` / `deepseek-reasoner` on 2026-07-24. Proxies may still map
 * those names, so only requests to the official endpoint are rewritten.
 */
export function resolveDeepSeekModel(model: string, baseUrl?: string): string {
  const m = model.trim();
  return isOfficialDeepSeekUrl(baseUrl) && /^deepseek-(?:chat|reasoner)$/i.test(m)
    ? 'deepseek-flash'
    : m;
}

/** Hybrid DeepSeek models think by default, which only adds latency when polishing dictation. */
export function shouldDisableDeepSeekThinking(model: string, baseUrl?: string): boolean {
  return isOfficialDeepSeekUrl(baseUrl) && /^deepseek-(?:flash|v\d)/i.test(model.trim());
}

/**
 * Claude models that Anthropic has retired, mapped to the current model of the same tier. Proxies
 * may still serve the old names, so only requests to the official endpoint are rewritten.
 */
export function resolveClaudeModel(model: string, baseUrl?: string): string {
  const m = model.trim();
  const url = (baseUrl ?? '').trim();
  if (url && !/^https:\/\/api\.anthropic\.com(?:\/|$)/i.test(url)) return m;
  const tier =
    /^claude-3(?:-[57])?-(opus|sonnet|haiku)(?:-|$)/i.exec(m)?.[1] ??
    /^claude-(opus|sonnet)-4(?:-[01])?(?:-\d{8})?$/i.exec(m)?.[1] ??
    /^claude-(sonnet)-4-5(?:-\d{8})?$/i.exec(m)?.[1];
  switch (tier?.toLowerCase()) {
    case 'opus':
      return 'claude-opus-5-6';
    case 'sonnet':
      return 'claude-sonnet-5-6';
    case 'haiku':
      return 'claude-haiku-5-5';
    default:
      return m;
  }
}

/**
 * Claude 5+ thinks by default, which only adds latency when polishing dictation. Low effort keeps
 * that short; Haiku can also switch it off. Older models do not all know these fields.
 */
export function claudeTuning(model: string): Record<string, unknown> {
  const m = model.trim().toLowerCase();
  if (Number(/claude-[a-z]+-(\d+)/.exec(m)?.[1] ?? 0) < 5) return {};
  return {
    output_config: { effort: 'low' },
    ...(m.includes('haiku') ? { thinking: { type: 'disabled' } } : {}),
  };
}

/**
 * Gemini 3+ expects the default temperature and uses `thinkingLevel`; older models take a low
 * temperature. Flash-Lite already defaults to minimal thinking.
 */
export function geminiGenerationConfig(model: string, temperature: number): Record<string, unknown> {
  const m = model.trim().toLowerCase().replace(/^models\//, '');
  const major = Number(/^gemini-(\d+)/.exec(m)?.[1] ?? 0);
  if (major < 3) return { temperature };
  return m.includes('lite') ? {} : { thinkingConfig: { thinkingLevel: 'low' } };
}

export function isLlmReady(settings: EngineSettings): boolean {
  const id = settings.ai.llmProvider;
  return id === 'custom' || Boolean(settings.ai.llm[id]?.apiKey?.trim());
}

/**
 * Whether the STT request itself returns polished text, i.e. the configured LLM is NOT called.
 * Without a usable LLM key, Gemini falls back to single-pass rather than failing.
 */
export function isSinglePassActive(settings: EngineSettings, mode: DictationMode): boolean {
  if (settings.ai.sttProvider !== 'gemini') return false;
  // Transcribe models only follow their own "smart" cleanup, never translation / ask prompts
  if (isGeminiTranscribeModel(settings.ai.stt.gemini.model) && mode !== 'dictate') return false;
  if (settings.ai.geminiSinglePass) return true;
  const wantsRaw = settings.ai.skipLlmPolish && mode === 'dictate';
  return !wantsRaw && !isLlmReady(settings);
}

/** Manual entries first: auto-learned terms may themselves be past misrecognitions. */
export function rankDictionary(dictionary: DictionaryEntry[]): DictionaryEntry[] {
  return [
    ...dictionary.filter((d) => d.source === 'manual'),
    ...dictionary.filter((d) => d.source !== 'manual'),
  ];
}

/** Gemini accepts at most 1,000 `custom_vocabulary` terms. */
export const GEMINI_VOCABULARY_LIMIT = 1000;
/** Auto-learned terms were never confirmed by the user, so only the newest few may bias recognition. */
const AUTO_VOCABULARY_LIMIT = 100;

/** Terms for native vocabulary biasing (Gemini `custom_vocabulary`, OpenAI `keywords[]`). */
export function buildSttVocabulary(
  dictionary: DictionaryEntry[],
  limit = GEMINI_VOCABULARY_LIMIT
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  let autoTerms = 0;
  for (const d of rankDictionary(dictionary)) {
    if (d.source !== 'manual' && ++autoTerms > AUTO_VOCABULARY_LIMIT) break;
    // OpenAI rejects the entire request when a keyword contains <, > or a line break
    const term = (d.replacement?.trim() || d.word || '').replace(/[<>\r\n]+/g, ' ').trim();
    const key = term.toLowerCase();
    if (!term || term.length > 80 || seen.has(key)) continue;
    seen.add(key);
    out.push(term);
    if (out.length >= limit) break;
  }
  return out;
}

const GEMINI_LOCALES: Record<string, string> = {
  zh: 'cmn-Hans-CN',
  yue: 'yue-Hant-HK',
  en: 'en-US',
  ja: 'ja-JP',
  ko: 'ko-KR',
  fr: 'fr-FR',
  de: 'de-DE',
  es: 'es-419',
  it: 'it-IT',
  pt: 'pt-BR',
  ru: 'ru-RU',
  vi: 'vi-VN',
  th: 'th-TH',
  id: 'id-ID',
};

/**
 * Expected languages (ISO-639-1). Non-English speakers routinely mix in English terms, so English
 * is always included; an empty list means auto-detect. With "auto", a Chinese interface means mixed
 * Chinese-English speech: without that hint short English words are often heard as Chinese.
 */
export function sttLanguageHints(dictationLanguage: string, uiLanguage?: UILanguage): string[] {
  const lang = (dictationLanguage || 'auto').trim().toLowerCase().split(/[-_]/)[0] ?? '';
  if (!lang || lang === 'auto') return uiLanguage === 'zh-CN' ? ['zh', 'en'] : [];
  return lang === 'en' ? ['en'] : [lang, 'en'];
}

export function geminiLanguageCodes(dictationLanguage: string, uiLanguage?: UILanguage): string[] {
  const hints = sttLanguageHints(dictationLanguage, uiLanguage);
  const codes = hints.map((h) => GEMINI_LOCALES[h]).filter((c): c is string => Boolean(c));
  // An unmapped primary language must not degrade into an English-only hint
  return codes.length === hints.length ? codes : [];
}

/** Body for the Gemini Interactions API; `store: false` keeps the audio out of Google's history. */
export function buildGeminiTranscribeBody(params: {
  model: string;
  base64Audio: string;
  mimeType: string;
  smart: boolean;
  vocabulary: string[];
  languageCodes: string[];
}): Record<string, unknown> {
  const config: Record<string, unknown> = { mode: params.smart ? 'smart' : 'verbatim' };
  if (params.vocabulary.length > 0) config.custom_vocabulary = params.vocabulary;
  if (params.languageCodes.length > 0) config.language_codes = params.languageCodes;
  return {
    model: params.model.trim().replace(/^models\//, ''),
    store: false,
    input: [{ type: 'audio', data: params.base64Audio, mime_type: params.mimeType }],
    generation_config: { transcription_config: config },
  };
}

interface GeminiInteractionResponse {
  steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
}

export function parseGeminiInteractionText(body: string): string {
  const parsed = JSON.parse(body) as GeminiInteractionResponse;
  return (parsed.steps ?? [])
    .filter((s) => !s.type || s.type === 'model_output')
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === 'text')
    .map((c) => c.text ?? '')
    .join('')
    .trim();
}
