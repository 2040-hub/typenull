import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EngineSettings, DictionaryEntry } from '../src/types.js';
import {
  buildSttVocabulary,
  claudeTuning,
  geminiGenerationConfig,
  geminiLanguageCodes,
  isGeminiTranscribeModel,
  isSinglePassActive,
  resolveClaudeModel,
  resolveDeepSeekModel,
} from '../src/aiConfig.js';
import { computeSpeechGain, encodeWavPcm16, mixToMono } from '../src/audioEncoding.js';
import { filterCorroboratedTerms, runDictationPipeline } from '../src/providers.js';
import { createDefaultSettings } from '../src/settings.js';

const entry = (word: string, source: 'auto' | 'manual', replacement?: string): DictionaryEntry => ({
  id: word,
  word,
  replacement,
  source,
  createdAt: 0,
  usageCount: 0,
});

function userSettings(sttModel: string): EngineSettings {
  const s = createDefaultSettings();
  s.ai.sttProvider = 'gemini';
  s.ai.llmProvider = 'deepseek';
  s.ai.stt.gemini = { ...s.ai.stt.gemini, apiKey: 'g-key', model: sttModel };
  s.ai.llm.deepseek = { ...s.ai.llm.deepseek, apiKey: 'd-key' };
  return s;
}

const generated = (text: string) => ({ candidates: [{ content: { parts: [{ text }] } }] });
const interaction = (text: string) => ({
  steps: [{ type: 'model_output', content: [{ type: 'text', text }] }],
});
const chat = (content: string) => ({ choices: [{ message: { content } }] });

interface Call {
  url: string;
  headers: Record<string, string>;
  body: any;
}

/** Serves queued responses in order and records every request. */
function mockFetch(responses: Array<{ status?: number; json: unknown }>): Call[] {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    calls.push({
      url,
      headers: init.headers as Record<string, string>,
      body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body,
    });
    const next = responses.shift();
    if (!next) throw new Error('unexpected request');
    return new Response(JSON.stringify(next.json), { status: next.status ?? 200 });
  });
  return calls;
}

const audioBlob = new Blob([new Uint8Array(2000)], { type: 'audio/mp4' });
const run = (settings: EngineSettings, extra: Partial<Parameters<typeof runDictationPipeline>[0]> = {}) =>
  runDictationPipeline({ audioBlob, mode: 'dictate', settings, dictionary: [], ...extra });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('dictation pipeline', () => {
  it('transcribes verbatim with Gemini, then polishes with DeepSeek', async () => {
    const calls = mockFetch([{ json: generated('嗯 今天开会') }, { json: chat('今天开会。') }]);
    const res = await run(userSettings('gemini-3.5-flash-lite'));

    expect(calls).toHaveLength(2);
    expect(calls[0]?.url).toContain('gemini-3.5-flash-lite:generateContent');
    expect(calls[0]?.url).not.toContain('g-key');
    expect(calls[0]?.headers['x-goog-api-key']).toBe('g-key');
    expect(calls[0]?.body.systemInstruction.parts[0].text).toContain('word for word');
    expect(calls[1]?.url).toContain('/chat/completions');
    expect(calls[1]?.body.model).toBe('deepseek-flash');
    expect(calls[1]?.body.thinking).toEqual({ type: 'disabled' });
    expect(res.rawText).toBe('嗯 今天开会');
    expect(res.polishedText).toBe('今天开会。');
    expect(res.llmProvider).toBe('deepseek');
  });

  it('uses the Interactions API with vocabulary and language hints for transcribe models', async () => {
    const calls = mockFetch([{ json: interaction('打开 Typenull') }, { json: chat('打开 Typenull。') }]);
    const settings = userSettings('gemini-transcribe-1');
    settings.dictationLanguage = 'zh';
    await run(settings, { dictionary: [entry('Typenull', 'manual')] });

    expect(calls[0]?.url).toMatch(/\/v1beta\/interactions$/);
    expect(calls[0]?.body.store).toBe(false);
    expect(calls[0]?.body.input[0]).toMatchObject({ type: 'audio', mime_type: 'audio/m4a' });
    expect(calls[0]?.body.generation_config.transcription_config).toEqual({
      mode: 'verbatim',
      custom_vocabulary: ['Typenull'],
      language_codes: ['cmn-Hans-CN', 'en-US'],
    });
  });

  it('retries 5xx responses', async () => {
    vi.useFakeTimers();
    const calls = mockFetch([
      { status: 503, json: { error: { message: 'overloaded' } } },
      { json: interaction('你好') },
      { json: chat('你好') },
    ]);
    const pending = run(userSettings('gemini-transcribe-1'));
    await vi.runAllTimersAsync();
    expect((await pending).polishedText).toBe('你好');
    expect(calls).toHaveLength(3);
  });

  it('keeps the transcript when polishing fails, is empty, or answers the dictation', async () => {
    const settings = userSettings('gemini-transcribe-1');
    const bad = [
      { status: 400, json: { error: { message: 'Model Not Exist' } } },
      { json: chat('') },
      { json: chat('当然可以！'.repeat(60)) },
    ];
    for (const response of bad) {
      mockFetch([{ json: interaction('明天天气怎么样') }, response]);
      const res = await run(settings);
      expect(res.polishedText).toBe('明天天气怎么样');
      expect(res.polishError).toBeTruthy();
      expect(res.llmProvider).toBeUndefined();
    }
  });

  it('still fails translation when the LLM fails', async () => {
    mockFetch([{ json: interaction('你好') }, { status: 400, json: { error: 'bad' } }]);
    await expect(run(userSettings('gemini-transcribe-1'), { mode: 'translate' })).rejects.toThrow('bad');
  });

  it('edits a selection, answers questions about it, and leaves the text format alone', async () => {
    const settings = userSettings('gemini-transcribe-1');
    const ask = { mode: 'ask' as const, selectedContext: 'const a  = 1' };

    let calls = mockFetch([{ json: interaction('改成 let') }, { json: chat('<edit>\nlet a  = 1') }]);
    const edited = await run(settings, ask);
    expect(edited.polishedText).toBe('let a  = 1');
    expect(edited.answersSelection).toBe(false);
    expect(calls[1]?.body.messages[1].content).toContain('const a  = 1');

    mockFetch([{ json: interaction('这是什么意思') }, { json: chat('<answer>声明一个常量。</answer>') }]);
    const answered = await run(settings, ask);
    expect(answered.polishedText).toBe('声明一个常量。');
    expect(answered.answersSelection).toBe(true);

    calls = mockFetch([{ json: interaction('改成 let') }, { json: chat('<edit>') }]);
    await expect(run(settings, ask)).rejects.toThrow('empty');
    expect(calls).toHaveLength(2);
  });

  it('retries an empty reply once and explains a request without a text', async () => {
    const settings = userSettings('gemini-transcribe-1');
    const ask = { mode: 'ask' as const, selectedContext: 'hi' };

    let calls = mockFetch([{ json: interaction('润色一下') }, { json: chat('') }, { json: chat('<edit>\nHello') }]);
    expect((await run(settings, ask)).polishedText).toBe('Hello');
    expect(calls).toHaveLength(3);

    calls = mockFetch([{ json: interaction('润色一下') }, { json: chat('') }]);
    await expect(run(settings, { mode: 'ask' })).rejects.toThrow('No text to work on');
    expect(calls).toHaveLength(2);
  });

  it('surfaces blocked Gemini responses instead of reporting silence', async () => {
    mockFetch([{ json: { promptFeedback: { blockReason: 'SAFETY' } } }]);
    await expect(run(userSettings('gemini-3.5-flash-lite'))).rejects.toThrow('SAFETY');
  });

  it('sends keywords[] and languages[] to gpt-transcribe, never language', async () => {
    const calls = mockFetch([{ json: { text: 'hi' } }, { json: chat('hi') }]);
    const settings = userSettings('unused');
    settings.ai.sttProvider = 'openai';
    settings.ai.stt.openai.apiKey = 'o-key';
    settings.dictationLanguage = 'zh';
    await run(settings, { dictionary: [entry('A<b>\nc', 'manual')] });
    const form = calls[0]?.body as FormData;
    expect(form.get('model')).toBe('gpt-transcribe');
    expect(form.getAll('languages[]')).toEqual(['zh', 'en']);
    expect(form.getAll('keywords[]')).toEqual(['A b c']);
    expect(form.has('language')).toBe(false);
  });
});

describe('single-pass', () => {
  it('keeps single-pass for users without an LLM key', () => {
    const s = userSettings('gemini-3.5-flash-lite');
    s.ai.llm.deepseek.apiKey = '';
    expect(isSinglePassActive(s, 'dictate')).toBe(true);
    s.ai.skipLlmPolish = true;
    expect(isSinglePassActive(s, 'dictate')).toBe(false);
  });

  it('never routes translate / ask through a transcribe model alone', () => {
    const s = userSettings('gemini-transcribe-1');
    s.ai.geminiSinglePass = true;
    expect(isSinglePassActive(s, 'dictate')).toBe(true);
    expect(isSinglePassActive(s, 'translate')).toBe(false);
  });
});

describe('Claude', () => {
  function claudeSettings(model: string): EngineSettings {
    const s = createDefaultSettings();
    s.ai.llmProvider = 'claude';
    s.ai.llm.claude = { ...s.ai.llm.claude, apiKey: 'c-key', model };
    return s;
  }
  const run = (settings: EngineSettings) =>
    runDictationPipeline({ rawTranscriptOverride: 'um hello there', mode: 'dictate', settings, dictionary: [] });

  it('sends only fields that the default model accepts and skips thinking blocks', async () => {
    const calls = mockFetch([
      { json: { content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'Hello there.' }], stop_reason: 'end_turn' } },
    ]);
    const res = await run(claudeSettings(''));
    expect(res.polishedText).toBe('Hello there.');
    expect(res.polishError).toBeUndefined();
    expect(calls[0]?.body).toMatchObject({
      model: 'claude-haiku-5-5',
      output_config: { effort: 'low' },
      thinking: { type: 'disabled' },
    });
    expect(calls[0]?.body).not.toHaveProperty('temperature');
  });

  it('keeps the transcript when Claude declines, without a second request', async () => {
    const calls = mockFetch([{ json: { content: [{ type: 'text', text: 'Hel' }], stop_reason: 'refusal' } }]);
    const res = await run(claudeSettings('claude-sonnet-5-6'));
    expect(res.rawText).toBe('um hello there');
    expect(res.polishedText).not.toBe('Hel');
    expect(res.polishError).toContain('declined');
    expect(calls).toHaveLength(1);
  });

  it('replaces retired models only, and only at the official address', () => {
    const cases: Array<[string, string]> = [
      ['claude-3-5-haiku-latest', 'claude-haiku-5-5'],
      ['claude-3-haiku-20240307', 'claude-haiku-5-5'],
      ['claude-3-7-sonnet-latest', 'claude-sonnet-5-6'],
      ['claude-sonnet-4-20250514', 'claude-sonnet-5-6'],
      ['claude-sonnet-4-5', 'claude-sonnet-5-6'],
      ['claude-opus-4-1-20250805', 'claude-opus-5-6'],
      ['claude-opus-4-5', 'claude-opus-4-5'],
      ['claude-opus-4-8', 'claude-opus-4-8'],
      ['claude-sonnet-4-6', 'claude-sonnet-4-6'],
      ['claude-haiku-4-5-20251001', 'claude-haiku-4-5-20251001'],
      ['claude-sonnet-5', 'claude-sonnet-5'],
    ];
    for (const [from, to] of cases) expect(resolveClaudeModel(from, 'https://api.anthropic.com/v1')).toBe(to);
    expect(resolveClaudeModel('claude-3-5-haiku-latest', 'https://proxy.example/v1')).toBe('claude-3-5-haiku-latest');
  });

  it('shortens thinking only on models that support it', () => {
    expect(claudeTuning('claude-haiku-4-5')).toEqual({});
    expect(claudeTuning('claude-opus-4-8')).toEqual({});
    expect(claudeTuning('claude-opus-5-6')).toEqual({ output_config: { effort: 'low' } });
  });
});

describe('model and vocabulary helpers', () => {
  it('leaves DeepSeek model names alone behind a proxy', () => {
    expect(resolveDeepSeekModel('deepseek-chat', 'https://api.deepseek.com/v1')).toBe('deepseek-flash');
    expect(resolveDeepSeekModel('deepseek-chat', 'https://proxy.example/v1')).toBe('deepseek-chat');
  });

  it('detects transcribe models and picks supported generation settings', () => {
    expect(isGeminiTranscribeModel('models/gemini-3.5-transcribe')).toBe(true);
    expect(isGeminiTranscribeModel('gemini-transcribe-live-1')).toBe(false);
    expect(isGeminiTranscribeModel('gemini-3.8-flash')).toBe(false);
    expect(geminiGenerationConfig('gemini-2.5-pro', 0)).toEqual({ temperature: 0 });
    expect(geminiGenerationConfig('gemini-3.5-flash-lite', 0)).toEqual({});
    expect(geminiGenerationConfig('gemini-3.8-flash', 0)).toEqual({
      thinkingConfig: { thinkingLevel: 'low' },
    });
  });

  it('puts manual terms before auto-learned ones and removes duplicates', () => {
    expect(
      buildSttVocabulary([entry('MISHEARD', 'auto'), entry('太普闹', 'manual', 'Typenull'), entry('typenull', 'auto')])
    ).toEqual(['Typenull', 'MISHEARD']);
  });

  it('sends a large manual dictionary but only the newest auto-learned terms', () => {
    const manual = Array.from({ length: 400 }, (_, i) => entry(`Manual${i}`, 'manual'));
    const auto = Array.from({ length: 400 }, (_, i) => entry(`Auto${i}`, 'auto'));
    const vocabulary = buildSttVocabulary([...auto, ...manual]);
    expect(vocabulary).toHaveLength(500);
    expect(vocabulary[0]).toBe('Manual0');
    expect(vocabulary).toContain('Auto99');
    expect(vocabulary).not.toContain('Auto100');
  });

  it('auto-detects when the language is unset or unknown', () => {
    expect(geminiLanguageCodes('auto')).toEqual([]);
    expect(geminiLanguageCodes('xx')).toEqual([]);
    expect(geminiLanguageCodes('zh-CN')).toEqual(['cmn-Hans-CN', 'en-US']);
  });

  it('hints Chinese plus English for auto-detect with a Chinese interface', () => {
    expect(geminiLanguageCodes('auto', 'zh-CN')).toEqual(['cmn-Hans-CN', 'en-US']);
    expect(geminiLanguageCodes('auto', 'en-US')).toEqual([]);
    expect(geminiLanguageCodes('ja', 'zh-CN')).toEqual(['ja-JP', 'en-US']);
  });

  it('learns a term only when an earlier dictation already contained it', () => {
    expect(filterCorroboratedTerms(['OrbStack', 'KUBE'], ['用 OrbStack 跑', 'KUBERNETES'])).toEqual([
      'OrbStack',
    ]);
  });
});

describe('audio encoding', () => {
  it('writes a valid PCM16 WAV and clamps overflow', () => {
    const view = new DataView(encodeWavPcm16(new Float32Array([0, 0.5, -2]), 16000));
    expect(view.byteLength).toBe(50);
    expect(view.getUint32(24, true)).toBe(16000);
    expect(view.getUint32(40, true)).toBe(6);
    expect([44, 46, 48].map((o) => view.getInt16(o, true))).toEqual([0, 16384, -32767]);
  });

  it('boosts quiet speech but not silence, and ignores dead channels', () => {
    expect(computeSpeechGain(new Float32Array([0.3, -0.45]))).toBeCloseTo(2);
    expect(computeSpeechGain(new Float32Array([0.02]))).toBe(8);
    expect(computeSpeechGain(new Float32Array([0.001]))).toBe(1);
    expect(computeSpeechGain(new Float32Array([1]))).toBe(1);
    const voice = new Float32Array([0.5, -0.5]);
    expect(mixToMono([new Float32Array(2), voice])).toBe(voice);
  });
});
