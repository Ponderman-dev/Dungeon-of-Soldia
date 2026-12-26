// Morthul's crystal, its glow and the dragon barrier as moving review cards: node docs/proposals/skill-fx/crystal-cards.mjs <old enemies.json> <out.json>, then LOOKS=<out.json> (make-anim-review.mjs).
import fs from 'node:fs';
import * as fx from '../../../src/systems/bossFx.js';
import { body } from '../../../scripts/art/boss-draw/crystal.mjs';
const H = 40, W = 72, HH = 74, FY = 64, BG = [0x5e, 0x54, 0x6a], rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const frame = (behind, front) => { const g = Array.from({ length: HH }, () => Array(W).fill(null));
  const paint = (list) => { for (const [x, y, w, h, c, a] of list) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = Math.round(x) + i + W / 2, Y = Math.round(y) + j + FY; if (!g[Y] || X < 0 || X >= W) continue; const b = g[Y][X] || BG, k = rgb(c); g[Y][X] = b.map((v, n) => v + (k[n] - v) * a); } };
  paint(behind); paint(body.art.rows.flatMap((r, y) => [...r].flatMap((c, x) => c === '.' ? [] : [[x - 13, y - H, 1, 1, parseInt(body.art.palette[parseInt(c, 36)]), 1]]))); paint(front); return g; };
const pics = (n, ms, fn) => { const fr = Array.from({ length: n }, (_, i) => fn(i * ms)), near = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  return fr.map((g) => { const px = g.flat().filter(Boolean); let pal = Array.from({ length: 36 }, (_, i) => px[Math.floor((i + 0.5) * px.length / 36)]); // k-means, 36 colours a picture
    for (let it = 0; it < 14; it++) { const sum = pal.map(() => [0, 0, 0, 0]); let far = [0, null]; for (const p of px) { let b = 0, bd = 1e9; pal.forEach((q, i) => { const d = near(p, q); if (d < bd) { bd = d; b = i; } }); if (bd > far[0]) far = [bd, p]; sum[b][0] += p[0]; sum[b][1] += p[1]; sum[b][2] += p[2]; sum[b][3]++; }
      let used = false; pal = pal.map((q, i) => sum[i][3] ? [0, 1, 2].map((n) => sum[i][n] / sum[i][3]) : used ? q : (used = true, far[1] || q)); }
    const rows = g.map((r) => r.map((p) => { if (!p) return '.'; let b = 0, bd = 1e9; pal.forEach((q, i) => { const d = near(p, q); if (d < bd) { bd = d; b = i; } }); return b.toString(36); }).join(''));
    const hex = pal.map((q) => '0x' + q.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''));
    return { body: { x: 0, y: FY === 64 ? HH / 2 - FY : 0, w: W, h: HH, anchor: [W / 2, HH], art: { palette: hex, rows } } }; }); };
const opt = (label, idea, ms, p) => ({ label, idea, parts: p[0], film: { ms, pics: p } });
const old = JSON.parse(fs.readFileSync(process.argv[2]));
fs.writeFileSync(process.argv[3], JSON.stringify([{ id: 'phylactery', note: 'crystal_v2', name: "Morthul's crystal", zoom: 3, per: 1, verdict: true, peers: [{ name: 'Old crystal', zoom: 3, parts: { body: old.phylactery.parts.body }, alpha: 1 }], options: [
  opt('Crystal', 'Bigger and brighter, his soul as a skull inside, held by a bony hand.', 100, pics(24, 100, (t) => frame(fx.crystalGlowFx(H, t), fx.crystalShineFx(H, t)))),
  opt('Dragon barrier', 'While the dragon lives: 80% less damage to the crystal.', 100, pics(24, 100, (t) => frame(fx.crystalGlowFx(H, t), [...fx.crystalShineFx(H, t), ...fx.dragonBarrierFx(H, t)]))),
  opt('Barrier breaks', 'The moment the dragon falls.', 60, pics(24, 60, (t) => t < 500 ? frame(fx.crystalGlowFx(H, t), fx.dragonBarrierFx(H, t)) : frame(fx.crystalGlowFx(H, t), t < 1100 ? fx.barrierBreakFx(H, (t - 500) / 600) : []))),
] }]));
