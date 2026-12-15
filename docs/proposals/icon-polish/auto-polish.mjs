// POLISH THE OLD ITEM ICONS (session 72): a first automatic pass over the old drawings, then hand fixes.
// Per icon: (1) near-identical old colours merge into one shared set (the more used one wins, see `palette` in the output),
// (2) an odd width / height is made even by doubling the middle column / row of a mirrored drawing, or by
// removing a column / row that is an exact copy of its neighbour (else doubling the one most like its neighbour), (3) moved to the exact centre.
// Output: { palette: { letter: colour }, icons: { id: [16 rows of letters, 'o' = outline] } } for review.
// Usage: node docs/proposals/icon-polish/auto-polish.mjs <out.json>
import fs from 'node:fs';
import { execSync } from 'node:child_process';
const root = new URL('../../../', import.meta.url).pathname;
const style = JSON.parse(fs.readFileSync(root + 'scripts/art/item-icon-maps.json', 'utf8'));
const OLD_COMMIT = '7d2a95d';
const old = JSON.parse(execSync(`git -C ${root} show ${OLD_COMMIT}:src/data/itemIcons.json`, { maxBuffer: 1e8 }));
const skip = Object.keys(style.maps);
const T = 14; // old colours closer than this (RGB distance) become one: the more used colour wins
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
// The polish palette is built from the OLD colours themselves (so the icons keep their look), its own letter space.
const pal = { o: style.outline };
const count = {};
for (const [id, a] of Object.entries(old)) if (!skip.includes(id)) for (const r of a.rows) for (const ch of r) if (ch !== '.') { const c = a.palette[parseInt(ch, 36)].slice(2); count[c] = (count[c] || 0) + 1; }
const FREE = [...'abcdefghijklmnpqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%*+=?@^~<>'];
const letterOf = {};
for (const c of Object.keys(count).sort((a, b) => count[b] - count[a])) {
  let best = null, bd = 1e9;
  for (const [k, v] of Object.entries(pal)) { const d = dist(c, v); if (d < bd) { bd = d; best = k; } }
  if (c === '000000' || bd <= T) letterOf[c] = c === '000000' ? 'o' : best;
  else { const k = FREE.shift(); if (!k) throw new Error('out of letters'); pal[k] = c; letterOf[c] = k; }
}
const box = (g) => { let x0 = 99, x1 = -1, y0 = 99, y1 = -1; g.forEach((r, y) => r.forEach((ch, x) => { if (ch !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } })); return { x0, x1, y0, y1 }; };
const T90 = (g) => g[0].map((_, x) => g.map((r) => r[x])); // swap rows and columns
const diff = (a, b) => a.reduce((n, ch, i) => n + (ch !== b[i] ? 1 : 0), 0);
function evenRows(g) { // g = cropped rows; returns rows with an even count
  if (g.length % 2 === 0) return g;
  const flip = [...g].reverse(); const same = g.reduce((n, r, y) => n + r.length - diff(r, flip[y]), 0) / (g.length * g[0].length);
  const mid = (g.length - 1) / 2;
  if (same > 0.9 && g.length < 16) return [...g.slice(0, mid + 1), g[mid], ...g.slice(mid + 1)];
  let best = 1, bc = 1e9;
  for (let y = 1; y < g.length - 1; y++) { const c = Math.min(diff(g[y], g[y - 1]), diff(g[y], g[y + 1])) + Math.abs(y - mid) * 0.01; if (c < bc) { bc = c; best = y; } }
  // remove a line only when it is an exact copy of its neighbour (nothing is lost); otherwise double the best one
  if (bc >= 1) evenRows.rough.push(evenRows.id);
  return g.length >= 15 && bc < 1 ? [...g.slice(0, best), ...g.slice(best + 1)] : [...g.slice(0, best + 1), g[best], ...g.slice(best + 1)];
}
evenRows.rough = [];
const icons = {};
for (const [id, a] of Object.entries(old)) {
  if (skip.includes(id)) continue;
  evenRows.id = id;
  let g = a.rows.map((r) => [...r].map((ch) => (ch === '.' ? '.' : letterOf[a.palette[parseInt(ch, 36)].slice(2)])));
  const b = box(g); g = g.slice(b.y0, b.y1 + 1).map((r) => r.slice(b.x0, b.x1 + 1));
  g = evenRows(g); g = T90(evenRows(T90(g)));
  const w = g[0].length, h = g.length, l = (16 - w) / 2, t = (16 - h) / 2;
  const outRows = Array.from({ length: 16 }, () => Array(16).fill('.'));
  g.forEach((r, y) => r.forEach((ch, x) => { outRows[y + t][x + l] = ch; }));
  icons[id] = outRows.map((r) => r.join(''));
}
fs.writeFileSync(process.argv[2], JSON.stringify({ palette: pal, icons }, null, 1));
console.log('check by eye (a line was doubled that is not a copy of its neighbour):', [...new Set(evenRows.rough)].join(','));
console.log(Object.keys(icons).length, 'icons,', Object.keys(pal).length, 'colours (old icons used', Object.keys(count).length + ')');
