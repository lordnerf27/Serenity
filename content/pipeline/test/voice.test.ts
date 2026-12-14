// The ElevenLabs provider, exercised against a stand-in fetch so no credits are spent and no
// key is needed. What is checked is the request it builds, the clip it writes, and the message
// it gives when the API refuses.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

import { durationSeconds, ffmpeg } from '../src/ffmpeg.ts';
import { elevenLabsFromEnv, elevenLabsVoice, voiceProvider } from '../src/voice.ts';

const API_KEY = 'test-key-not-a-real-one';
const VOICE_ID = 'voice123';

let dir: string;
/** One second of real audio, so the ffmpeg conversion in the provider has something to chew. */
let mp3: Blob;

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'serenity-voice-test-'));
  const file = path.join(dir, 'spoken.mp3');
  await ffmpeg(['-f', 'lavfi', '-i', 'sine=f=300:d=1', '-ac', '1', file]);
  mp3 = new Blob([await readFile(file)]);
});

after(async () => {
  await rm(dir, { recursive: true, force: true });
});

/** Records what it was called with and answers with the audio above. */
function recordingFetch(): { calls: { url: string; init: RequestInit }[]; impl: typeof fetch } {
  const calls: { url: string; init: RequestInit }[] = [];
  return {
    calls,
    impl: async (input, init) => {
      calls.push({ url: String(input), init: init ?? {} });
      return new Response(mp3, { status: 200 });
    },
  };
}

function headerOf(init: RequestInit, name: string): string | undefined {
  return (init.headers as Record<string, string> | undefined)?.[name];
}

test('sends the documented request: key header, voice in the path, format in the query', async () => {
  const fake = recordingFetch();
  const voice = elevenLabsVoice({ apiKey: API_KEY, voiceId: VOICE_ID, fetchImpl: fake.impl });

  await voice.synthesize('Settle in.', path.join(dir, 'one.wav'));

  assert.equal(fake.calls.length, 1);
  const { url, init } = fake.calls[0];
  assert.equal(
    url,
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
  );
  assert.equal(init.method, 'POST');
  assert.equal(headerOf(init, 'xi-api-key'), API_KEY);
  assert.equal(headerOf(init, 'content-type'), 'application/json');
  assert.deepEqual(JSON.parse(String(init.body)), {
    text: 'Settle in.',
    model_id: 'eleven_multilingual_v2',
  });
});

test('leaves voice_settings out unless they are asked for', async () => {
  const fake = recordingFetch();
  const voice = elevenLabsVoice({
    apiKey: API_KEY,
    voiceId: VOICE_ID,
    modelId: 'eleven_v3',
    outputFormat: 'wav_48000',
    voiceSettings: { stability: 0.7, speed: 0.9 },
    fetchImpl: fake.impl,
  });

  await voice.synthesize('Breathe out.', path.join(dir, 'two.wav'));

  const { url, init } = fake.calls[0];
  assert.ok(url.endsWith('?output_format=wav_48000'), url);
  assert.deepEqual(JSON.parse(String(init.body)), {
    text: 'Breathe out.',
    model_id: 'eleven_v3',
    voice_settings: { stability: 0.7, speed: 0.9 },
  });
});

test('writes a WAV clip of the right length', async () => {
  const fake = recordingFetch();
  const voice = elevenLabsVoice({ apiKey: API_KEY, voiceId: VOICE_ID, fetchImpl: fake.impl });
  const out = path.join(dir, 'clip.wav');

  await voice.synthesize('One minute.', out);

  const head = await readFile(out);
  assert.equal(head.subarray(0, 4).toString('ascii'), 'RIFF');
  // The source is one second; an mp3 round trip adds a few milliseconds of padding.
  assert.ok(Math.abs((await durationSeconds(out)) - 1) < 0.1);
});

test('the id names everything that changes the sound, and never the key', () => {
  const plain = elevenLabsVoice({ apiKey: API_KEY, voiceId: VOICE_ID });
  assert.equal(plain.id, `elevenlabs-eleven_multilingual_v2-${VOICE_ID}-mp3_44100_128`);

  const tuned = elevenLabsVoice({
    apiKey: API_KEY,
    voiceId: VOICE_ID,
    voiceSettings: { speed: 0.9, stability: 0.7 },
  });
  // Sorted by name, so the same settings always give the same id and the clip cache still hits.
  assert.equal(tuned.id, `${plain.id}-speed0.9-stability0.7`);
  assert.ok(!tuned.id.includes(API_KEY));
});

test('a refusal from the API becomes a message with the status and the reason', async () => {
  const voice = elevenLabsVoice({
    apiKey: API_KEY,
    voiceId: VOICE_ID,
    fetchImpl: async () => new Response('{"detail":"Invalid API key"}', { status: 401 }),
  });

  await assert.rejects(
    voice.synthesize('Hello.', path.join(dir, 'never.wav')),
    (error: Error) => {
      assert.match(error.message, /401/);
      assert.match(error.message, /Invalid API key/);
      assert.match(error.message, /key is probably wrong/);
      return true;
    },
  );
});

test('refuses a format the pipeline cannot read, naming the ones it can', () => {
  assert.throws(
    () => elevenLabsVoice({ apiKey: API_KEY, voiceId: VOICE_ID, outputFormat: 'pcm_24000' }),
    /Unsupported ELEVENLABS_OUTPUT_FORMAT "pcm_24000".*wav_48000/s,
  );
});

test('says which variables are missing rather than failing obscurely', () => {
  const saved = { ...process.env };
  delete process.env.ELEVENLABS_API_KEY;
  delete process.env.ELEVENLABS_VOICE_ID;
  try {
    assert.throws(elevenLabsFromEnv, /ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID/);
    assert.throws(() => voiceProvider('elevenlabs'), /ELEVENLABS_API_KEY/);
  } finally {
    process.env = saved;
  }
});

test('the placeholder voice still needs no environment at all', () => {
  assert.equal(voiceProvider('placeholder').id, 'placeholder-v1');
  assert.throws(() => voiceProvider('nope'), /Unknown voice "nope"/);
});
