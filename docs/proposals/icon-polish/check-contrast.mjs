// Lists polished icons where two neighbouring colours are hard to tell apart (the user's note: 'bright green over
// yellow bell'). A hint list, judge by eye: a highlight on its own colour is fine, a symbol on a body is not.
// Usage: node docs/proposals/icon-polish/check-contrast.mjs
import fs from 'node:fs';
const m = JSON.parse(fs.readFileSync(new URL('../../../scripts/art/item-icon-maps.json', import.meta.url), 'utf8')), P = m.polishPalette;
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
const out = [];
for (const [id, g] of Object.entries(m.polished)) {
  if (id === '_about') continue; const pairs = {};
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const a = g[y][x], b = (g[y + dy] || '')[x + dx];
    if (!b || a === '.' || b === '.' || a === 'o' || b === 'o' || a === b) continue;
    const k = [a, b].sort().join(''); pairs[k] = (pairs[k] || 0) + 1;
  }
  for (const [k, n] of Object.entries(pairs)) { const a = P[k[0]], b = P[k[1]], c = ratio(a, b); if (n >= 5 && c < 1.35 && dist(a, b) > 70) out.push(`${c.toFixed(2)} ${id} ${a} next to ${b} (${n} places)`); }
}
console.log(out.sort().join('\n') || 'nothing');
