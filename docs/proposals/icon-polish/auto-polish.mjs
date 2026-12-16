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
const skip = ['sharp_edge', 'heart_charm', 'lucky_coin', 'padded_vest', 'fire_bombs', 'ice_curse']; // were style v2 at OLD_COMMIT; their old drawings live in new-designs.mjs (OLD6)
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
// The user's rule (session 72 note): at least 1 pixel between the drawing and the frame, so 14 is the most.
function evenRows(g) { // g = cropped rows; returns rows with an even count, 14 at most
  const h = g.length; if (h % 2 === 0 && h <= 14) return g;
  const flip = [...g].reverse(); const same = g.reduce((n, r, y) => n + r.length - diff(r, flip[y]), 0) / (h * g[0].length);
  const mid = (h - 1) / 2, cost = (a, y) => Math.min(diff(a[y], a[y - 1]), diff(a[y], a[y + 1]));
  const dbl = (a, y) => [...a.slice(0, y + 1), a[y], ...a.slice(y + 1)], cut = (a, y) => [...a.slice(0, y), ...a.slice(y + 1)];
  const bestOf = (a, upTo) => { let best = 1, bc = 1e9; for (let y = 1; y < upTo; y++) { const c = cost(a, y) + Math.abs(y - (a.length - 1) / 2) * 0.01; if (c < bc) { bc = c; best = y; } } return [best, bc]; };
  if (same > 0.9) { // mirrored drawing: stay mirrored
    if (h < 15) return dbl(g, mid);
    const [y, c] = bestOf(g, Math.floor(mid)); if (c >= 1) evenRows.rough.push(evenRows.id); // cut a mirrored pair of lines
    const out = cut(cut(g, h - 1 - y), y);
    return h === 15 ? dbl(out, (out.length - 1) / 2) : out;
  }
  if (h < 15) { const [y, c] = bestOf(g, h - 1); if (c >= 1) evenRows.rough.push(evenRows.id); return dbl(g, y); }
  let out = g;
  while (out.length > 14) { const [y, c] = bestOf(out, out.length - 1); if (c >= 1) evenRows.rough.push(evenRows.id); out = cut(out, y); }
  return out;
}
// BY HAND where the automatic fit spoiled the drawing (eyes, emblems). In the OLD icon's own coordinates (hex) and
// digits: `set` = [x, y, digit] edits first, then cut / double whole rows and columns; `rows` = a full redraw.
const H = (s) => [...s].map((c) => parseInt(c, 16));
const BY_HAND = {
  mirror_buckler: { set: [[7, 1, '0'], [7, 13, '0'], [1, 7, '0'], [13, 7, '0']], cutRows: H('0e'), cutCols: H('0e'), dblRows: [7], dblCols: [7] }, // no nubs
  elites_badge: { cutRows: [8], cutCols: H('3b'), dblCols: [7] },
  quick_gloves: { cutCols: [3], dblRows: [11] },
  guardians_banner: { cutRows: H('3a'), dblCols: [3] },
  // recheck of the 51 shrunk icons: these came out wonky from cutting lines, so they are drawn again at 14x14
  frost_charm: { body: ['.....11.....', '.1...11...1.', '..1..11..1..', '...1.11.1...', '....1111....', '111112211111', '111112211111', '....1111....', '...1.11.1...', '..1..11..1..', '.1...11...1.', '.....11.....'] },
  thousand_cuts: { body: ['1....11....1', '.1...11...1.', '..1..11..1..', '...1.11.1...', '....1111....', '111112211111', '111112211111', '....1111....', '...1.11.1...', '..1..11..1..', '.1...11...1.', '1....11....1'] },
  brawlers_streak: { body: ['11.22.33....', '.11.22.33...', '..11.22.33..', '...11.22.33.', '....11.22.33', '....11.22.33', '...11.22.33.', '..11.22.33..', '.11.22.33...', '11.22.33....'] },
  scholars_bookmark: { rows: ['......00......', '.....0110.....', '.000001100000.', '02222211222220', '02444211244420', '02222211222220', '02444211244420', '02222211222220', '02444211244420', '02222211222220', '05555511555550', '.000001100000.', '.....0610.....', '......00......'] }, // no spine column: both pages the same width
  giantslayers_brand: { body: ['......1.11.1', '......112211', '......111111', '............', '........34..', '.......34...', '......34..5.', '.....34.....', '.1..34.....2', '..134.......', '.6.1......5.', '6...1.......'] }, // whole crown (it was cut off by the edge)
  sucker_punch_glove: { rows: ['.0....0000....', '010..022220...', '.01002222220..', '.000232222220.', '01102322222240', '.0002222222240', '.010222222240.', '010.022222240.', '.0...0555550..', '.....0566650..', '.....0666660..', '......00000...'] }, // the glove keeps its size, the impact star is smaller
  bloodlust_mask: { rows: ['..0........0..', '.010......010.', '.021000000120.', '02222222222220', '02200222200220', '02203222203220', '02222222222220', '.022221122220.', '.021000000120.', '.020404404020.', '..0200000020..', '...02222220...', '....010000....', '.....0........'] },
  frozen_demon_head: { rows: ['.0..........0.', '010...00...010', '020.003300.020', '02103333330120', '02333311333320', '02133333133120', '.033333333330.', '03314333314330', '.034433334430.', '.033333333330.', '.033334433330.', '..0333333330..', '..0343443430..', '...00000000...'] },
};
// `body` = a redraw WITHOUT its outline: the outline ('0') is added on every empty pixel next to the drawing.
function outlined(body) {
  const w = body[0].length + 2, at = (x, y) => (body[y - 1] && body[y - 1][x - 1] && body[y - 1][x - 1] !== '.' ? body[y - 1][x - 1] : null);
  return Array.from({ length: body.length + 2 }, (_, y) => Array.from({ length: w }, (_, x) => at(x, y) || (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1) ? '0' : '.')).join(''));
}
// user note: 'all the bombs too oval' -> one true round ball (10 wide, 10 tall) + the fuse, the same for the four bombs
const BOMB = { body: ['......21..', '.....3....', '...4444...', '..444444..', '.45544444.', '4454444444', '4444444444', '4444444444', '4444444444', '.44444444.', '..444444..', '...4444...'] };
for (const id of ['ice_bomb', 'electric_bomb', 'dark_bomb', 'poison_bombs']) BY_HAND[id] = BOMB;
// user notes 'spotters lens wonky', 'heart of the beast wonky too': a cut column bent the round lens and the heart
BY_HAND.spotters_lens = { body: ['..11111.....', '.1122211....', '113342211...', '122242221...', '124424421...', '122242221...', '112242211...', '.11222155...', '..11111.55..', '.........55.', '..........55', '...........5'] };
BY_HAND.heart_of_the_beast = { body: ['.111....111.', '12211..13111', '121113113111', '111113113111', '111131131131', '111131131131', '.1131131131.', '..13113111..', '...113111...', '....1311....', '.....11.....', '.....11.....'] };
function byHand(a, spec) {
  if (spec.body) spec = { rows: outlined(spec.body) };
  let g = spec.rows ? spec.rows.map((r) => [...r]) : a.rows.map((r) => [...r]);
  for (const [x, y, d] of spec.set || []) g[y][x] = d;
  const pick = (n, cut = [], dbl = []) => [...Array(n).keys()].flatMap((i) => (cut.includes(i) ? [] : dbl.includes(i) ? [i, i] : [i]));
  if (!spec.rows) { const ys = pick(16, spec.cutRows, spec.dblRows), xs = pick(16, spec.cutCols, spec.dblCols); g = ys.map((y) => xs.map((x) => g[y][x])); }
  return g.map((r) => r.map((ch) => (ch === '.' ? '.' : letterOf[a.palette[parseInt(ch, 36)].slice(2)])));
}
evenRows.rough = [];
const icons = {};
for (const [id, a] of Object.entries(old)) {
  if (skip.includes(id)) continue;
  evenRows.id = id;
  let g = BY_HAND[id] ? byHand(a, BY_HAND[id]) : a.rows.map((r) => [...r].map((ch) => (ch === '.' ? '.' : letterOf[a.palette[parseInt(ch, 36)].slice(2)])));
  const b = box(g); g = g.slice(b.y0, b.y1 + 1).map((r) => r.slice(b.x0, b.x1 + 1));
  if (!BY_HAND[id]) { g = evenRows(g); g = T90(evenRows(T90(g))); }
  if (g.length % 2 || g[0].length % 2 || g.length > 14 || g[0].length > 14) throw new Error(`${id}: ${g[0].length}x${g.length}`);
  const w = g[0].length, h = g.length, l = (16 - w) / 2, t = (16 - h) / 2;
  const outRows = Array.from({ length: 16 }, () => Array(16).fill('.'));
  g.forEach((r, y) => r.forEach((ch, x) => { outRows[y + t][x + l] = ch; }));
  icons[id] = outRows.map((r) => r.join(''));
}
fs.writeFileSync(process.argv[2], JSON.stringify({ palette: pal, icons }, null, 1));
console.log('check by eye (a line was doubled that is not a copy of its neighbour):', [...new Set(evenRows.rough)].join(','));
console.log(Object.keys(icons).length, 'icons,', Object.keys(pal).length, 'colours (old icons used', Object.keys(count).length + ')');
