// Text-to-speech providers. Each turns one spoken line into one WAV clip.
import { ffmpeg, SAMPLE_RATE } from './ffmpeg.ts';

export interface VoiceProvider {
  /** Recorded in track metadata and in the clip cache key; change it when the voice or its settings change. */
  id: string;
  synthesize(text: string, outFile: string): Promise<void>;
}

const WORDS_PER_MINUTE = 110;

/**
 * Speech-shaped noise lasting as long as the line would take to say. Lets the whole
 * pipeline run, and timing be checked, without a paid voice API.
 */
const placeholder: VoiceProvider = {
  id: 'placeholder-v1',
  async synthesize(text, outFile) {
    const seconds = Math.max(0.5, (text.split(/\s+/).length / WORDS_PER_MINUTE) * 60);
    await ffmpeg([
      '-f', 'lavfi', '-i', `anoisesrc=color=pink:sample_rate=${SAMPLE_RATE}:duration=${seconds.toFixed(3)}:seed=7`,
      '-af', 'bandpass=f=900:width_type=h:w=1400,tremolo=f=4:d=0.7,volume=6dB',
      '-ac', '1', '-c:a', 'pcm_s24le', outFile,
    ]);
  },
};

const providers: Record<string, VoiceProvider> = { placeholder };

export function voiceProvider(name: string): VoiceProvider {
  const provider = providers[name];
  if (!provider) throw new Error(`Unknown voice "${name}"; available: ${Object.keys(providers).join(', ')}`);
  return provider;
}
