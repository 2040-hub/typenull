// Transcribes a recording, or takes text, and prints the polished result.
//   GEMINI_API_KEY=... DEEPSEEK_API_KEY=... node examples/dictate.mjs recording.wav
//   DEEPSEEK_API_KEY=... node examples/dictate.mjs --text "um let's meet at four tomorrow"
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { createDefaultSettings, runDictationPipeline } from '../dist/index.js';

const MIME = { '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.webm': 'audio/webm' };

const [first, ...rest] = process.argv.slice(2);
if (!first || (first === '--text' && rest.length === 0)) {
  console.error('Usage: node examples/dictate.mjs <recording> | --text "<words>"');
  process.exit(1);
}

const settings = createDefaultSettings();
settings.ai.sttProvider = 'gemini';
settings.ai.stt.gemini.apiKey = process.env.GEMINI_API_KEY ?? '';
settings.ai.llmProvider = 'deepseek';
settings.ai.llm.deepseek.apiKey = process.env.DEEPSEEK_API_KEY ?? '';

const input =
  first === '--text'
    ? { rawTranscriptOverride: rest.join(' ') }
    : { audioBlob: new Blob([await readFile(first)], { type: MIME[extname(first).toLowerCase()] ?? 'audio/webm' }) };

const result = await runDictationPipeline({ ...input, mode: 'dictate', settings, dictionary: [] });
if (result.polishError) console.error(`Not polished: ${result.polishError}`);
console.log(result.polishedText);
