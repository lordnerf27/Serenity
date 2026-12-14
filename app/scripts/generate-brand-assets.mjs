// Draws the app icon, the Android adaptive-icon layers and the splash mark, and writes them as PNGs
// into assets/images. Run with `node scripts/generate-brand-assets.mjs` from `app/`.
//
// The mark (design §3, "a dim room at night, one warm lamp on"): an arched night window in soft
// lavender, a warm-gold crescent moon and three small stars inside it, on the app's deep indigo,
// with a low lamp glow from the lower left. Drawn here from shapes rather than kept as an exported
// image, so changing a colour or a proportion is an edit to this file and one command, and every
// size and variant stays in step.
//
// Each shape is a signed distance field, and a pixel's coverage is its distance to the edge
// clamped to one pixel, which gives clean anti-aliased edges with no supersampling. The PNG
// encoder is Node's own zlib; nothing here needs a package.

import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

import colors from '../src/theme/colors.js';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'images');

// ---------------------------------------------------------------------------------------------
// Colour

function hex(value) {
  const n = Number.parseInt(value.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const BG_TOP = hex(colors.bg.raised);
const BG_BOTTOM = hex(colors.bg.base);
const PANE_TOP = hex('#2b2440'); // the work-mode tint: the deepest lavender-indigo in the palette
const PANE_BOTTOM = hex(colors.bg.overlay);
const FRAME = hex(colors.accent.soft);
const MOON = hex(colors.warm.soft);
const STAR = hex(colors.text.primary);
const LAMP = hex(colors.warm.DEFAULT);
const WHITE = [255, 255, 255];

const mix = (a, b, t) => a.map((channel, i) => channel + (b[i] - channel) * t);
const clamp01 = (value) => Math.min(1, Math.max(0, value));

// ---------------------------------------------------------------------------------------------
// Shapes, in a 0–1 coordinate space; `px` converts a distance in that space to pixels.

const circle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;

function box(x0, y0, x1, y1) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const hx = (x1 - x0) / 2;
  const hy = (y1 - y0) / 2;
  return (x, y) => {
    const dx = Math.abs(x - cx) - hx;
    const dy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
  };
}

const union = (a, b) => (x, y) => Math.min(a(x, y), b(x, y));
const subtract = (a, b) => (x, y) => Math.max(a(x, y), -b(x, y));
const outline = (shape, width) => (x, y) => Math.abs(shape(x, y)) - width / 2;

/**
 * The mark, centred on (0.5, 0.5) and `size` tall in the unit square. Returns its shapes so each
 * output can fill them in its own colours.
 */
function mark(size) {
  const width = size * 0.72;
  const r = width / 2;
  const top = 0.5 - size / 2;
  const bottom = 0.5 + size / 2;
  const cx = 0.5;
  const springY = top + r; // where the arch's curve meets its straight sides

  const arch = union(circle(cx, springY, r), box(cx - r, springY, cx + r, bottom));
  const frameWidth = size * 0.045;
  const pane = (x, y) => arch(x, y) + frameWidth / 2; // inside edge of the frame

  const moonR = size * 0.17;
  const moonX = cx + r * 0.12;
  const moonY = springY + size * 0.02;
  const moonDisc = circle(moonX, moonY, moonR);
  const moon = subtract(moonDisc, circle(moonX + moonR * 0.48, moonY - moonR * 0.32, moonR * 0.86));

  const stars = [
    circle(cx - r * 0.5, springY - r * 0.28, size * 0.016),
    circle(cx - r * 0.18, springY + size * 0.24, size * 0.011),
    circle(cx + r * 0.52, springY + size * 0.33, size * 0.013),
  ].reduce(union);

  const sill = box(cx - r * 1.22, bottom - frameWidth * 0.2, cx + r * 1.22, bottom + frameWidth);

  return {
    pane,
    frame: union(outline(arch, frameWidth), sill),
    moon,
    moonDisc,
    stars,
    springY,
    bottom,
  };
}

// ---------------------------------------------------------------------------------------------
// Rendering

/** An RGBA canvas filled with `paint(x, y) -> [r, g, b, a]`, x and y in 0–1 at pixel centres. */
function render(size, paint) {
  const data = new Uint8Array(size * size * 4);
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const [r, g, b, a] = paint((col + 0.5) / size, (row + 0.5) / size);
      const i = (row * size + col) * 4;
      data[i] = Math.round(r);
      data[i + 1] = Math.round(g);
      data[i + 2] = Math.round(b);
      data[i + 3] = Math.round(a * 255);
    }
  }
  return { size, data };
}

/** How much of the pixel at (x, y) lies inside `shape`, for a canvas `size` pixels across. */
const coverage = (shape, x, y, size) => clamp01(0.5 - shape(x, y) * size);

/** Paints `color` over `under` ([r, g, b, a], straight alpha) with opacity `alpha`. */
function over(under, color, alpha) {
  const outA = alpha + under[3] * (1 - alpha);
  if (outA === 0) return [0, 0, 0, 0];
  const blend = (i) => (color[i] * alpha + under[i] * under[3] * (1 - alpha)) / outA;
  return [blend(0), blend(1), blend(2), outA];
}

/** A small, fixed film grain (design D28's shared treatment), the same on every run. */
function grain(x, y) {
  const n = Math.sin(x * 12_989.8 + y * 78_233.1) * 43_758.5453;
  return (n - Math.floor(n) - 0.5) * 6;
}

/** The night-room background: indigo falling to near-black, with the lamp's glow at lower left. */
function background(x, y) {
  let color = mix(BG_TOP, BG_BOTTOM, y);
  const glow = clamp01(1 - Math.hypot(x - 0.08, y - 0.98) / 0.62) ** 2 * 0.34;
  color = mix(color, LAMP, glow);
  const g = grain(x, y);
  return [color[0] + g, color[1] + g, color[2] + g, 1];
}

/** The mark in full colour over `under`. */
function paintMark(shapes, x, y, size, under) {
  let pixel = under;
  const t = clamp01((y - (shapes.springY - 0.1)) / (shapes.bottom - shapes.springY + 0.1));
  pixel = over(pixel, mix(PANE_TOP, PANE_BOTTOM, t), coverage(shapes.pane, x, y, size));
  // The moon's own faint glow on the glass, before the moon itself. Measured from the whole disc,
  // not the crescent, so the glow is one soft circle rather than a ring around the bite.
  const halo = clamp01(1 - Math.max(shapes.moonDisc(x, y), 0) / 0.09) ** 2 * 0.14;
  pixel = over(pixel, MOON, halo * coverage(shapes.pane, x, y, size));
  pixel = over(pixel, STAR, 0.85 * coverage(shapes.stars, x, y, size));
  pixel = over(pixel, MOON, coverage(shapes.moon, x, y, size));
  pixel = over(pixel, FRAME, coverage(shapes.frame, x, y, size));
  return pixel;
}

/** The mark as one flat colour on transparency — Android's themed icon. */
function paintSilhouette(shapes, x, y, size) {
  const a = Math.max(
    coverage(shapes.frame, x, y, size),
    coverage(shapes.moon, x, y, size),
    coverage(shapes.stars, x, y, size),
  );
  return [...WHITE, a];
}

// ---------------------------------------------------------------------------------------------
// PNG

function png({ size, data }) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let row = 0; row < size; row += 1) {
    raw[row * (size * 4 + 1)] = 0; // filter: none
    Buffer.from(data.buffer, row * size * 4, size * 4).copy(raw, row * (size * 4 + 1) + 1);
  }
  const chunk = (type, body) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(body.length);
    const typed = Buffer.concat([Buffer.from(type, 'ascii'), body]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(typed));
    return Buffer.concat([length, typed, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function write(name, image) {
  const path = join(OUT, name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, png(image));
  console.log(`wrote ${name} (${image.size}x${image.size})`);
}

// ---------------------------------------------------------------------------------------------
// Outputs

const SIZE = 1024;

// iOS and the store listing: full bleed, no transparency (Expo's app icon guide).
const iconMark = mark(0.64);
write(
  'icon.png',
  render(SIZE, (x, y) => paintMark(iconMark, x, y, SIZE, background(x, y))),
);

// Android adaptive icon: the launcher masks a 108dp layer to a shape and may show only its middle
// 66dp, so the mark is drawn smaller (0.46 of the layer) to stay inside that circle whatever the
// mask.
const adaptiveMark = mark(0.46);
write(
  'android-icon-foreground.png',
  render(SIZE, (x, y) => paintMark(adaptiveMark, x, y, SIZE, [0, 0, 0, 0])),
);
write('android-icon-background.png', render(SIZE, background));
write(
  'android-icon-monochrome.png',
  render(SIZE, (x, y) => paintSilhouette(adaptiveMark, x, y, SIZE)),
);

// Splash: the mark alone on transparency, over the splash's background colour.
const splashMark = mark(0.9);
write(
  'splash-icon.png',
  render(SIZE, (x, y) => paintMark(splashMark, x, y, SIZE, [0, 0, 0, 0])),
);
