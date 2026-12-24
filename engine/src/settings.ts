import { LLM_PROVIDER_META, STT_PROVIDER_META } from './providers.js';
import type { EngineSettings, LLMProviderId, ProviderCredentials, STTProviderId } from './types.js';

function defaultCredentials<Id extends string>(
  meta: Record<Id, { defaultBaseUrl: string; defaultModel: string }>
): Record<Id, ProviderCredentials> {
  const ids = Object.keys(meta) as Id[];
  return Object.fromEntries(
    ids.map((id) => [id, { apiKey: '', baseUrl: meta[id].defaultBaseUrl, model: meta[id].defaultModel }])
  ) as Record<Id, ProviderCredentials>;
}

/** Default settings, without any API keys. */
export function createDefaultSettings(): EngineSettings {
  return {
    uiLanguage: 'en-US',
    dictationLanguage: 'auto',
    activeTranslationTarget: 'English (US)',
    formatting: { removeFillers: true, cjkLatinSpacing: true, autoAddDictionaryTerms: true },
    ai: {
      sttProvider: 'openai',
      llmProvider: 'openai',
      geminiSinglePass: false,
      skipLlmPolish: false,
      requestTimeoutMs: 30_000,
      stt: defaultCredentials<STTProviderId>(STT_PROVIDER_META),
      llm: defaultCredentials<LLMProviderId>(LLM_PROVIDER_META),
    },
  };
}
