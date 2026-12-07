// Text-to-speech providers. Each turns one spoken line into one WAV clip.
import { randomUUID } from 'node:crypto';
import { rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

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

/** What the provider needs to speak. Only the first two have no default. */
export interface ElevenLabsConfig {
  apiKey: string;
  /** The voice to speak in. Chosen with real ears in MED-49; there is no sensible default. */
  voiceId: string;
  modelId?: string;
  outputFormat?: string;
  /** Left out of the request entirely when undefined, so the account's own defaults apply. */
  voiceSettings?: ElevenLabsVoiceSettings;
  /** Overridable for tests, and for the regional API hosts the docs list. */
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

/** Field names and defaults as documented on the convert page. */
export interface ElevenLabsVoiceSettings {
  stability?: number;
  similarity_boost?: number;
  style?: number;
  speed?: number;
  use_speaker_boost?: boolean;
}

const DEFAULT_BASE_URL = 'https://api.elevenlabs.io';
const DEFAULT_MODEL_ID = 'eleven_multilingual_v2';
const DEFAULT_OUTPUT_FORMAT = 'mp3_44100_128';

/** The `mp3_*` and `wav_*` members of the documented `output_format` enum. */
const SUPPORTED_FORMATS = new Set([
  'mp3_22050_32', 'mp3_24000_48', 'mp3_44100_32', 'mp3_44100_64',
  'mp3_44100_96', 'mp3_44100_128', 'mp3_44100_192',
  'wav_8000', 'wav_16000', 'wav_22050', 'wav_24000',
  'wav_32000', 'wav_44100', 'wav_48000',
]);

/**
 * ElevenLabs. Facts below are from the current API reference
 * (https://elevenlabs.io/docs/api-reference/text-to-speech/convert, read 2026-12-07),
 * not from memory:
 *
 * - `POST {base}/v1/text-to-speech/{voice_id}`, key in the `xi-api-key` header.
 * - `output_format` is a **query** parameter, not a body field. Its default is `mp3_44100_128`.
 * - In the body only `text` is required; `model_id` defaults to `eleven_multilingual_v2`.
 * - Tier gates, verbatim: "MP3 with 192kbps bitrate requires you to be subscribed to Creator
 *   tier or above" and "PCM and WAV formats with 44.1kHz sample rate requires you to be
 *   subscribed to Pro tier or above."
 *
 * The default here is the API's own default, `mp3_44100_128`, because it is the one format the
 * docs gate behind no tier at all — a build must not fail on Ibrahim's plan. Once we know the
 * plan, `ELEVENLABS_OUTPUT_FORMAT=wav_48000` is the one to try: lossless, and already at this
 * pipeline's sample rate. Only `mp3_*` and `wav_*` are accepted, because the `pcm_*` formats are
 * raw samples and the docs do not state their bit depth, so ffmpeg could not be told how to read
 * them without a guess.
 */
export function elevenLabsVoice(config: ElevenLabsConfig): VoiceProvider {
  const modelId = config.modelId ?? DEFAULT_MODEL_ID;
  const outputFormat = config.outputFormat ?? DEFAULT_OUTPUT_FORMAT;
  const baseUrl = (config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
  const send = config.fetchImpl ?? fetch;

  if (config.apiKey.trim() === '') {
    throw new Error('ELEVENLABS_API_KEY is empty. Put the key in content/pipeline/.env.');
  }
  if (config.voiceId.trim() === '') {
    throw new Error('ELEVENLABS_VOICE_ID is empty. Put the voice id in content/pipeline/.env.');
  }
  if (!SUPPORTED_FORMATS.has(outputFormat)) {
    throw new Error(
      `Unsupported ELEVENLABS_OUTPUT_FORMAT "${outputFormat}". ` +
        `Use one of: ${[...SUPPORTED_FORMATS].join(', ')}.`,
    );
  }

  return {
    // The cache key for every clip, and what lands in the track's metadata. Everything that
    // changes how a line sounds is in it; the key never is.
    id: `elevenlabs-${modelId}-${config.voiceId}-${outputFormat}${settingsSuffix(config.voiceSettings)}`,

    async synthesize(text, outFile) {
      const url = `${baseUrl}/v1/text-to-speech/${encodeURIComponent(config.voiceId)}?output_format=${encodeURIComponent(outputFormat)}`;
      const response = await send(url, {
        method: 'POST',
        headers: { 'xi-api-key': config.apiKey, 'content-type': 'application/json' },
        body: JSON.stringify({
          text,
          model_id: modelId,
          ...(config.voiceSettings === undefined ? {} : { voice_settings: config.voiceSettings }),
        }),
      });

      if (!response.ok) throw new Error(await failureMessage(response));

      // Written to a temp file first: the response is an mp3 or wav stream, and the pipeline
      // caches clips as 48 kHz mono WAV, so ffmpeg has to convert it either way.
      const downloaded = path.join(tmpdir(), `serenity-voice-${randomUUID()}.${outputFormat.split('_')[0]}`);
      try {
        await writeFile(downloaded, new Uint8Array(await response.arrayBuffer()));
        await ffmpeg(['-i', downloaded, '-ar', String(SAMPLE_RATE), '-ac', '1', '-c:a', 'pcm_s24le', outFile]);
      } finally {
        await rm(downloaded, { force: true });
      }
    },
  };
}

/**
 * The failing status, and the response body, which is where ElevenLabs puts the reason.
 *
 * The docs document only the 422 validation shape, so the body is passed through as text rather
 * than parsed into a field that may not exist. The notes on 401 and 429 are inferred from normal
 * HTTP meaning, not from the docs, and are phrased as "probably" for that reason.
 */
async function failureMessage(response: Response): Promise<string> {
  const body = await response.text().catch(() => '');
  const hint =
    response.status === 401 || response.status === 403
      ? ' The key is probably wrong or lacks text-to-speech permission.'
      : response.status === 429
        ? ' Probably the rate limit or the credit quota.'
        : '';
  return `ElevenLabs returned ${response.status} ${response.statusText}.${hint}\n${body.slice(0, 1000)}`;
}

/** Only present when voice settings were given, so default builds keep the short, readable id. */
function settingsSuffix(settings: ElevenLabsVoiceSettings | undefined): string {
  if (settings === undefined) return '';
  const parts = Object.entries(settings)
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}${String(value)}`);
  return parts.length === 0 ? '' : `-${parts.join('-')}`;
}

/** Reads the configuration from the environment, which `build-track` fills from `.env`. */
export function elevenLabsFromEnv(): VoiceProvider {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (apiKey === undefined || voiceId === undefined) {
    throw new Error(
      'The elevenlabs voice needs ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID.\n' +
        'Put them in content/pipeline/.env (which git ignores), one per line, as NAME=value.',
    );
  }
  return elevenLabsVoice({
    apiKey,
    voiceId,
    modelId: process.env.ELEVENLABS_MODEL_ID,
    outputFormat: process.env.ELEVENLABS_OUTPUT_FORMAT,
    voiceSettings: voiceSettingsFromEnv(),
  });
}

function voiceSettingsFromEnv(): ElevenLabsVoiceSettings | undefined {
  const settings: ElevenLabsVoiceSettings = {
    stability: numberFromEnv('ELEVENLABS_STABILITY'),
    similarity_boost: numberFromEnv('ELEVENLABS_SIMILARITY_BOOST'),
    style: numberFromEnv('ELEVENLABS_STYLE'),
    speed: numberFromEnv('ELEVENLABS_SPEED'),
    use_speaker_boost: booleanFromEnv('ELEVENLABS_USE_SPEAKER_BOOST'),
  };
  // The undefined members are left in place: `JSON.stringify` drops them, so the request carries
  // only the settings that were actually given.
  return Object.values(settings).some((value) => value !== undefined) ? settings : undefined;
}

/** Throws rather than ignoring a typo: a silently dropped setting would be blamed on the voice. */
function numberFromEnv(name: string): number | undefined {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === '') return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new Error(`${name} must be a number, not "${raw}".`);
  return value;
}

function booleanFromEnv(name: string): boolean | undefined {
  const raw = process.env[name]?.trim().toLowerCase();
  if (raw === undefined || raw === '') return undefined;
  if (raw === 'true' || raw === 'false') return raw === 'true';
  throw new Error(`${name} must be true or false, not "${process.env[name]}".`);
}

/**
 * Built on demand rather than at import: the elevenlabs provider reads the environment and
 * throws when a key is missing, which must not happen to someone building with --voice placeholder.
 */
const providers: Record<string, () => VoiceProvider> = {
  placeholder: () => placeholder,
  elevenlabs: elevenLabsFromEnv,
};

export function voiceProvider(name: string): VoiceProvider {
  const build = providers[name];
  if (!build) throw new Error(`Unknown voice "${name}"; available: ${Object.keys(providers).join(', ')}`);
  return build();
}
