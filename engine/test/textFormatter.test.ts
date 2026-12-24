import { describe, expect, it } from 'vitest';
import { applyCjkLatinSpacing, applyDictionaryReplacements, formatOutputText, stripLlmArtifacts } from '../src/textFormatter.js';
import type { DictionaryEntry } from '../src/types.js';

const entry = (word: string, replacement?: string): DictionaryEntry => ({
  id: word, word, replacement, source: 'manual', createdAt: 0, usageCount: 0,
});
const options = { removeFillers: true, cjkLatinSpacing: true, autoAddDictionaryTerms: false };

describe('text formatting', () => {
  it('puts spaces between Chinese and English, but not into addresses or code', () => {
    expect(applyCjkLatinSpacing('用Claude写3个API')).toBe('用 Claude 写 3 个 API');
    expect(applyCjkLatinSpacing('写信给me@example.com')).toBe('写信给me@example.com');
    expect(applyCjkLatinSpacing('运行`a变b`吧')).toBe('运行`a变b`吧');
  });

  it('applies dictionary spellings to whole words outside addresses', () => {
    const dictionary = [entry('太普闹', 'Typenull'), entry('DeepSeek'), entry('cost', '$& $1')];
    expect(applyDictionaryReplacements('太普闹 deepseek deepseeker https://x.io/deepseek cost', dictionary)).toBe(
      'Typenull DeepSeek deepseeker https://x.io/deepseek $& $1'
    );
  });

  it('removes quotation marks around a reply, and fillers only without an LLM', () => {
    expect(stripLlmArtifacts(' "Hi there." ')).toBe('Hi there.');
    expect(formatOutputText('um, hello', options, false)).toBe('hello');
    expect(formatOutputText('嗯，今天开会', options, false)).toBe('今天开会');
    expect(formatOutputText('um, hello', options, true)).toBe('um, hello');
  });
});
