/** 16 kHz mono is what speech models downsample to internally. */
const TARGET_RATE = 16_000;
const DECODE_TIMEOUT_MS = 8_000;
const TARGET_PEAK = 0.9;
const MAX_GAIN = 8;
/** Below this peak the clip is effectively silence; amplifying it only invites hallucinations. */
const MIN_PEAK = 0.01;

/** Averages channels to mono, ignoring channels that carry no signal. */
export function mixToMono(channels: Float32Array[]): Float32Array {
  const live = channels.filter((ch) => ch.some((v) => Math.abs(v) > 1e-4));
  const used = live.length > 0 ? live : channels.slice(0, 1);
  const first = used[0];
  if (!first) return new Float32Array(0);
  if (used.length === 1) return first;
  const out = new Float32Array(first.length);
  for (const ch of used) {
    for (let i = 0; i < out.length; i++) out[i] = (out[i] ?? 0) + (ch[i] ?? 0) / used.length;
  }
  return out;
}

/** Gain that lifts quiet speech to a healthy level. Never attenuates. */
export function computeSpeechGain(samples: Float32Array): number {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i] ?? 0));
  if (peak < MIN_PEAK) return 1;
  return Math.min(MAX_GAIN, Math.max(1, TARGET_PEAK / peak));
}

export function encodeWavPcm16(samples: Float32Array, sampleRate: number, gain = 1): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const ascii = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  ascii(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, (samples[i] ?? 0) * gain));
    view.setInt16(44 + i * 2, Math.round(v * 32767), true);
  }
  return buffer;
}

/**
 * Re-encodes a recording as 16 kHz mono WAV with level normalization, so STT receives the same
 * clean format whichever container the WebView recorded (webm / mp4 / ogg).
 * Returns the original blob when decoding is unavailable or the WAV would exceed `maxBytes`.
 */
export async function toSpeechWav(blob: Blob, maxBytes: number): Promise<Blob> {
  if (typeof OfflineAudioContext === 'undefined') return blob;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const encoded = await blob.arrayBuffer();
    // decodeAudioData resamples to the context rate with proper anti-aliasing
    const ctx = new OfflineAudioContext(1, 1, TARGET_RATE);
    const audio = await Promise.race([
      ctx.decodeAudioData(encoded),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Audio decode timed out')), DECODE_TIMEOUT_MS);
      }),
    ]);
    if (audio.length === 0 || 44 + audio.length * 2 > maxBytes) return blob;
    const mono = mixToMono(
      Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i))
    );
    const wav = encodeWavPcm16(mono, audio.sampleRate, computeSpeechGain(mono));
    return new Blob([wav], { type: 'audio/wav' });
  } catch {
    return blob;
  } finally {
    clearTimeout(timer);
  }
}
