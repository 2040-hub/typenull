export type DictationMode = 'dictate' | 'translate' | 'ask';

export type STTProviderId =
  | 'openai'
  | 'gemini'
  | 'groq'
  | 'deepgram'
  | 'custom';

export type LLMProviderId =
  | 'openai'
  | 'claude'
  | 'gemini'
  | 'deepseek'
  | 'custom';

export type UILanguage = 'en-US' | 'zh-CN';
export interface ProviderCredentials {
  apiKey: string;
  baseUrl?: string;
  model: string;
}

export interface AIConfig {
  sttProvider: STTProviderId;
  llmProvider: LLMProviderId;
  /** When sttProvider is 'gemini', return polished text from the STT call and skip the LLM */
  geminiSinglePass: boolean;
  /** Skip LLM polishing and only run deterministic formatter (ultra-fast / low-cost) */
  skipLlmPolish: boolean;
  requestTimeoutMs: number;
  stt: Record<STTProviderId, ProviderCredentials>;
  llm: Record<LLMProviderId, ProviderCredentials>;
}

export interface FormattingOptions {
  removeFillers: boolean;
  cjkLatinSpacing: boolean;
  autoAddDictionaryTerms: boolean;
}

/** Everything the engine needs to know. Create one with `createDefaultSettings()`. */
export interface EngineSettings {
  /** Language of the speaker's interface; with 'zh-CN', auto-detection expects mixed Chinese and English. */
  uiLanguage: UILanguage;
  dictationLanguage: string; // 'auto' or ISO code like 'zh', 'en', 'ja'
  activeTranslationTarget: string;
  formatting: FormattingOptions;
  ai: AIConfig;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  replacement?: string;
  hint?: string;
  source: 'auto' | 'manual';
  createdAt: number;
  usageCount: number;
}

export interface PipelineResult {
  rawText: string;
  polishedText: string;
  /** Ask mode: the text answers a question about the selection, which must therefore be kept. */
  answersSelection?: boolean;
  suggestedTerms: string[];
  sttProvider: STTProviderId;
  llmProvider?: LLMProviderId;
  estimatedCostUsd: number;
  latencyMs: number;
  /** Set when LLM polishing failed and the locally formatted transcript was used instead. */
  polishError?: string;
}
