import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DEFAULT_GAP_SECONDS, parseScript, spokenWordCount } from '../src/script.ts';

const FRONT = `---
id: stress-relief-01
title: Two-Minute Exhale
description: Three minutes of long, slow out-breaths.
theme: stress-relief
target_minutes: 3   # rounded
technique: long exhale
bed: rain-70
status: draft
---
`;

const body = (core: string) => `${FRONT}
## Arrive
Hello.
## Settle
Breathe.
## Core
${core}
## Return
Bye.
`;

test('reads front matter, with defaults and trailing comments', () => {
  const { meta } = parseScript(body('Rest.'));
  assert.equal(meta.id, 'stress-relief-01');
  assert.equal(meta.targetMinutes, 3);
  assert.equal(meta.status, 'draft');
  assert.equal(meta.outroSeconds, 20);
});

test('inserts the default gap between lines and keeps scripted pauses', () => {
  const { items } = parseScript(body('Rest.\n[8]\nStay.'));
  assert.deepEqual(items, [
    { kind: 'line', text: 'Hello.', section: 'Arrive' },
    { kind: 'pause', seconds: DEFAULT_GAP_SECONDS },
    { kind: 'line', text: 'Breathe.', section: 'Settle' },
    { kind: 'pause', seconds: DEFAULT_GAP_SECONDS },
    { kind: 'line', text: 'Rest.', section: 'Core' },
    { kind: 'pause', seconds: 8 },
    { kind: 'line', text: 'Stay.', section: 'Core' },
    { kind: 'pause', seconds: DEFAULT_GAP_SECONDS },
    { kind: 'line', text: 'Bye.', section: 'Return' },
  ]);
});

test('merges back-to-back pauses, drops comments and edge pauses', () => {
  const { items } = parseScript(`${FRONT}
## Arrive
[3]
Hello.
## Settle
Breathe.
[2]
[1.5]
<!-- not
spoken -->
## Core
Rest.
## Return
Bye.
[30]
`);
  assert.equal(items[0].kind, 'line');
  assert.deepEqual(items[3], { kind: 'pause', seconds: 3.5 });
  assert.equal(items.at(-1)?.kind, 'line');
  assert.equal(spokenWordCount({ meta: parseScript(body('x')).meta, items }), 4);
});

test('rejects scripts that break the format', () => {
  assert.throws(() => parseScript('## Arrive\nHi.'), /front matter/);
  assert.throws(() => parseScript(FRONT.replace('status: draft\n', '')), /missing "status"/);
  assert.throws(() => parseScript(FRONT.replace('draft', 'done') + '## Arrive\n'), /status/);
  assert.throws(() => parseScript(FRONT.replace(/description: .*/, `description: ${'x'.repeat(91)}`)), /longer than 90/);
  assert.throws(() => parseScript(body('Breathe in for 4.')), /numbers as words/);
  assert.throws(() => parseScript(body('*softly* rest.')), /Stage directions/);
  assert.throws(() => parseScript(body('Rest.').replace('## Settle', '## Middle')), /Unknown section/);
  assert.throws(() => parseScript(body('Rest.').replace('## Return\nBye.\n', '')), /exactly Arrive, Settle, Core, Return/);
  assert.throws(() => parseScript(`${FRONT}Too early.\n`), /before the first section/);
});
