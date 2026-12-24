import type { DictionaryEntry, FormattingOptions } from './types.js';

const CJK = '\\u4e00-\\u9fff\\u3400-\\u4dbf\\u3040-\\u30ff\\uac00-\\ud7af';
const CJK_THEN_LATIN = new RegExp(`([${CJK}])([A-Za-z0-9])`, 'g');
const LATIN_THEN_CJK = new RegExp(`([A-Za-z0-9%])([${CJK}])`, 'g');
/** Code, web addresses and email addresses stay as they are. */
const PROTECTED = /(```[\s\S]*?```|`[^`\n]+`|https?:\/\/[\x21-\x7e]+|[\w.+-]+@[\w-]+\.[\w.-]+)/;

function outsideProtected(text: string, change: (part: string) => string): string {
  // split() with a capture group puts the protected parts at the odd positions
  return text.split(PROTECTED).map((part, i) => (i % 2 ? part : change(part))).join('');
}

/** Puts a space between Chinese, Japanese or Korean characters and Latin letters or digits. */
export function applyCjkLatinSpacing(text: string): string {
  return outsideProtected(text, (part) => part.replace(CJK_THEN_LATIN, '$1 $2').replace(LATIN_THEN_CJK, '$1 $2'));
}

/** Writes dictionary terms as they are spelled there, whatever their capitals were. */
export function applyDictionaryReplacements(text: string, dictionary: DictionaryEntry[] = []): string {
  return outsideProtected(text, (part) => {
    for (const { word, replacement } of dictionary) {
      const term = word.trim();
      if (!term) continue;
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      part = part.replace(new RegExp(`(?<![A-Za-z0-9_])${escaped}(?![A-Za-z0-9_])`, 'gi'), () => replacement?.trim() || term);
    }
    return part;
  });
}

/** Removes quotation marks around the whole reply, which some models add. */
export function stripLlmArtifacts(text: string): string {
  return text.trim().replace(/^"([^"]*)"$/, '$1').trim();
}

/** Clean-up after the LLM, or of the plain transcript when there is no LLM. */
export function formatOutputText(
  input: string,
  options: FormattingOptions,
  isLlmPolished = true,
  dictionary: DictionaryEntry[] = []
): string {
  let text = stripLlmArtifacts(input);
  if (!isLlmPolished && options.removeFillers) {
    text = text.replace(/\b(?:um+|uh+)\b[,.]?\s*/gi, '').replace(/[嗯呃]+[，、\s]*/g, '');
  }
  text = applyDictionaryReplacements(text, dictionary);
  return (options.cjkLatinSpacing ? applyCjkLatinSpacing(text) : text).trim();
}
