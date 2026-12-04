// Checks WCAG contrast for every text/background pair the UI uses, in both themes.
// Reads the values straight from src/styles/tokens.css. Run: node scripts/contrast.mjs
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');

function block(selector) {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`No ${selector} block in tokens.css`);
  return css.slice(start, css.indexOf('\n}', start));
}

function readTokens(text) {
  return Object.fromEntries([...text.matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1], m[2]]));
}

const light = readTokens(block(':root'));
const dark = { ...light, ...readTokens(block(":root[data-theme='dark']")) };

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// [foreground, background, minimum]: 4.5 for text, 3 for control boundaries.
const PAIRS = [
  ...['--canvas', '--surface', '--surface-sunken', '--surface-raised'].flatMap((bg) => [
    ['--ink-1', bg, 4.5], ['--ink-2', bg, 4.5], ['--ink-3', bg, 4.5], ['--brand', bg, 4.5], ['--danger', bg, 4.5],
  ]),
  ['--ink-4', '--surface', 4.5],
  ['--line-control', '--surface', 3],
  ['--brand', '--brand-tint', 4.5],
  ['--danger', '--danger-tint', 4.5],
  ['--on-brand', '--brand-fill', 4.5],
  ['--on-brand', '--brand-fill-strong', 4.5],
  ['--on-brand', '--danger-fill', 4.5],
  ...['review', 'verified', 'progress', 'hold', 'resolved', 'dismissed'].flatMap((s) => [
    [`--status-${s}`, `--status-${s}-tint`, 4.5],
    [`--status-${s}`, '--surface', 4.5],
  ]),
];

let failed = 0;
for (const [name, tokens] of [['light', light], ['dark', dark]]) {
  for (const [fg, bg, min] of PAIRS) {
    if (!tokens[fg] || !tokens[bg]) throw new Error(`${name}: missing ${tokens[fg] ? bg : fg}`);
    const r = ratio(tokens[fg], tokens[bg]);
    if (r < min) {
      failed++;
      console.log(`FAIL ${name.padEnd(5)} ${fg} on ${bg}: ${r.toFixed(2)} < ${min}`);
    }
  }
}
console.log(failed ? `${failed} pairs below minimum` : `All ${PAIRS.length * 2} pairs pass in light and dark.`);
process.exit(failed ? 1 : 0);
