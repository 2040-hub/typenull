import { describe, expect, it } from 'vitest';
import { buildPrompts, buildVerbatimSttPrompts, parseAskReply } from '../src/promptBuilder.js';
import { createDefaultSettings } from '../src/settings.js';
import type { DictionaryEntry } from '../src/types.js';

const settings = createDefaultSettings();
const dictionary: DictionaryEntry[] = [
  { id: '1', word: '太普闹', replacement: 'Typenull', source: 'manual', createdAt: 0, usageCount: 0 },
];

describe('prompts', () => {
  it('contain the transcript and the spellings of the dictionary', () => {
    const built = buildPrompts({ mode: 'dictate', settings, dictionary, rawTranscript: '测试一下' });
    expect(built.systemPrompt).toContain('Typenull');
    expect(built.userPrompt).toContain('测试一下');
    expect(buildVerbatimSttPrompts(settings, dictionary).systemPrompt).toContain('Typenull');
  });

  it('name the target language of a translation', () => {
    const built = buildPrompts({
      mode: 'translate', settings: { ...settings, activeTranslationTarget: 'Japanese' }, dictionary: [], rawTranscript: '你好',
    });
    expect(built.systemPrompt).toContain('Japanese');
  });

  it('ask for a marker only when a text is selected', () => {
    const base = { mode: 'ask' as const, settings, dictionary: [], rawTranscript: 'Make it polite' };
    const withText = buildPrompts({ ...base, selectedContext: 'send me the file' });
    expect(withText.systemPrompt).toContain('<edit>');
    expect(withText.userPrompt).toContain('send me the file');
    expect(buildPrompts(base).systemPrompt).not.toContain('<edit>');
  });
});

it('reads the marker of a reply', () => {
  expect(parseAskReply('<edit>\n  Hi  ')).toEqual({ text: 'Hi', isAnswer: false });
  expect(parseAskReply(' <ANSWER> Yes')).toEqual({ text: 'Yes', isAnswer: true });
  expect(parseAskReply('No marker')).toEqual({ text: 'No marker', isAnswer: false });
});
