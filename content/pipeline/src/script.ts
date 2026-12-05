// Parses a track script written in the format of docs/content/BIBLE.md §3.

export const SECTIONS = ['Arrive', 'Settle', 'Core', 'Return'] as const;
export type Section = (typeof SECTIONS)[number];

/** Silence between two spoken lines when the script gives no pause marker. */
export const DEFAULT_GAP_SECONDS = 1.5;

export interface ScriptMeta {
  id: string;
  title: string;
  /** One line for the app's track page, at most 90 characters. */
  description: string;
  theme: string;
  targetMinutes: number;
  technique: string;
  bed: string;
  status: 'draft' | 'approved' | 'recorded';
  /** Music after the last word; sleep tracks use 60 or more. */
  outroSeconds: number;
}

export type ScriptItem =
  | { kind: 'line'; text: string; section: Section }
  | { kind: 'pause'; seconds: number };

export interface Script {
  meta: ScriptMeta;
  /** Spoken lines and the silences between them, in order. Starts and ends with a line. */
  items: ScriptItem[];
}

const PAUSE = /^\[(\d+(?:\.\d+)?)\]$/;
const STATUSES = ['draft', 'approved', 'recorded'];
const MAX_DESCRIPTION = 90;

export function parseScript(source: string): Script {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error('Script must start with a --- front matter block');
  const meta = parseMeta(match[1]);
  const body = match[2].replace(/<!--[\s\S]*?-->/g, '');

  const items: ScriptItem[] = [];
  const seen: Section[] = [];
  let section: Section | undefined;

  for (const [index, raw] of body.split(/\r?\n/).entries()) {
    const line = raw.trim();
    const where = `line ${index + 1} of the script body`;
    if (line === '') continue;

    if (line.startsWith('## ')) {
      const name = line.slice(3).trim();
      if (!isSection(name)) throw new Error(`Unknown section "${name}" (${where}); use ${SECTIONS.join(', ')}`);
      section = name;
      seen.push(name);
      continue;
    }

    const pause = PAUSE.exec(line);
    if (pause) {
      const seconds = Number.parseFloat(pause[1]);
      if (seconds <= 0) throw new Error(`Pause must be longer than 0 seconds (${where})`);
      const last = items.at(-1);
      if (last?.kind === 'pause') last.seconds += seconds;
      else items.push({ kind: 'pause', seconds });
      continue;
    }

    if (!section) throw new Error(`Spoken line before the first section heading (${where})`);
    if (/\d/.test(line)) throw new Error(`Write numbers as words (${where}): "${line}"`);
    if (/[*_[\]]/.test(line)) throw new Error(`Stage directions or stray markup are not spoken (${where}): "${line}"`);
    if (items.at(-1)?.kind === 'line') items.push({ kind: 'pause', seconds: DEFAULT_GAP_SECONDS });
    items.push({ kind: 'line', text: line, section });
  }

  if (seen.join() !== SECTIONS.join()) {
    throw new Error(`Sections must be exactly ${SECTIONS.join(', ')} in that order; found ${seen.join(', ') || 'none'}`);
  }
  while (items[0]?.kind === 'pause') items.shift();
  while (items.at(-1)?.kind === 'pause') items.pop();
  return { meta, items };
}

export function spokenWordCount(script: Script): number {
  return script.items.reduce(
    (count, item) => (item.kind === 'line' ? count + item.text.split(/\s+/).length : count),
    0,
  );
}

function parseMeta(block: string): ScriptMeta {
  const fields = new Map<string, string>();
  for (const raw of block.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, '').trim();
    if (line === '') continue;
    const colon = line.indexOf(':');
    if (colon < 1) throw new Error(`Front matter line is not "key: value": "${raw}"`);
    fields.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  const required = (key: string): string => {
    const value = fields.get(key);
    if (!value) throw new Error(`Front matter is missing "${key}"`);
    return value;
  };
  const positiveNumber = (key: string, value: string): number => {
    const number = Number(value);
    if (!(number > 0)) throw new Error(`Front matter "${key}" must be a positive number`);
    return number;
  };

  const description = required('description');
  if (description.length > MAX_DESCRIPTION) throw new Error(`Front matter "description" is longer than ${MAX_DESCRIPTION} characters`);

  const status = required('status');
  if (!STATUSES.includes(status)) throw new Error(`Front matter "status" must be one of ${STATUSES.join(', ')}`);
  return {
    id: required('id'),
    title: required('title'),
    description,
    theme: required('theme'),
    targetMinutes: positiveNumber('target_minutes', required('target_minutes')),
    technique: required('technique'),
    bed: required('bed'),
    status: status as ScriptMeta['status'],
    outroSeconds: positiveNumber('outro_seconds', fields.get('outro_seconds') ?? '20'),
  };
}

function isSection(name: string): name is Section {
  return (SECTIONS as readonly string[]).includes(name);
}
