// A video of the long walkway (user, 2026-12-29: 'can u record the clips of the long walkway?'): the squad walks 181-185 and stops at the gate (186). Made from walk.mjs (not the game: these floors are samples).
// Run: node docs/proposals/floor-themes/walk-clip.mjs <out.mp4>            (needs ffmpeg)
//      node docs/proposals/floor-themes/walk-clip.mjs <out.png> 4 10 ...    stills at these seconds, side by side, to check first
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as L from './lib.mjs';
import { walk, entrance, FLOORS, half } from './walk.mjs';
import { partArt, artPixels, artSize } from '../../../src/systems/pixelArt.js';
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const { W, H } = L, Z = 3, FW = W * Z, FH = H * Z, FPS = 60, BG = 10; // BG = pictures of the floor per second
// AS IN THE GAME (user, on a slower first version with fades: 'walk how they usually walk in one line, same speed ... slide up like every floor ... getting smaller, keep that'):
// one line in the middle, speed / gap / hop / slide from combat.json `transition` and scenes/battle/walk.js. Only the size follows the road.
const T = L.json('combat').transition, V = T.walkSpeedPxPerSec, SLIDE = T.slideMs / 1000, SLOT_Y = 720, DOOR_X = 195, START = FH + 90, DOOR_Y = 190, FAR = 150, HOLD = 1.2, OPEN = 0.8;
const heroes = L.json('heroes'), sprite = (id) => { const cells = []; let low = -1e9; for (const p of Object.values(heroes.find((h) => h.id === id).parts)) { const a = partArt(p), { w, h } = artSize(a); artPixels(a).forEach((r, j) => r.forEach((c, i) => { if (c !== null) { const x = Math.round(p.x - w / 2) + i, y = Math.round(p.y - h / 2) + j; cells.push([x, y, Number(c)]); low = Math.max(low, y); } })); }
  const x0 = Math.min(...cells.map((c) => c[0])), y0 = Math.min(...cells.map((c) => c[1])), w = Math.max(...cells.map((c) => c[0])) - x0 + 1, h = low - y0 + 1, px = new Int32Array(w * h).fill(-1); for (const [x, y, c] of cells) px[(y - y0) * w + x - x0] = c; return { x0, w, h, px }; };
const SQUAD = ['knight', 'mage', 'archer'].map((id, i) => ({ s: sprite(id), slot: 65 + i * 130 }));
const roadScale = (y) => clamp(half(Math.max(52, y / Z)) / 31, 0.16, 1), roomScale = (y) => clamp(0.5 + 0.5 * ((y - DOOR_Y) / (SLOT_Y - DOOR_Y)), 0.5, 1.3); // y = feet, on screen
const length = (P) => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
// a hero on a path: where it is t seconds after it set off
const along = (P, t, fade) => { const all = length(P), gone = clamp(t * V, 0, all); let d = gone, i = 0; for (;;) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (d > l && i < P.length - 2) { d -= l; i++; continue; } const k = l ? d / l : 1, last = fade ? clamp((all - gone) / T.doorFadePx) : 1;
  return { x: P[i][0] + (P[i + 1][0] - P[i][0]) * k, y: P[i][1] + (P[i + 1][1] - P[i][1]) * k, hop: gone < all ? Math.abs(Math.sin((gone / T.stepLenPx) * Math.PI)) * T.stepHeight : 0, dark: (1 - last) * T.doorDarken, alpha: fade ? clamp(last * T.doorFadeLate) : 1, done: gone >= all }; } };
const gap = T.lineGapPx / V, ROAD = [[DOOR_X, START], [DOOR_X, FAR]], ROAD_T = length(ROAD) / V + 2 * gap;
const IN = SQUAD.map((h) => [[DOOR_X, START], [DOOR_X, SLOT_Y + 70], [h.slot, SLOT_Y]]), IN_T = Math.max(...IN.map((p, i) => length(p) / V + i * gap));
const GO = IN_T + HOLD + OPEN, OUT = SQUAD.map((h) => [[h.slot, SLOT_Y], [DOOR_X, SLOT_Y - 120], [DOOR_X, DOOR_Y]]), toLine = OUT.map((p) => length(p.slice(0, 2))), base = Math.max(...toLine.map((l, i) => l - i * T.lineGapPx)), wait = toLine.map((l, i) => (base - l + i * T.lineGapPx) / V), OUT_T = Math.max(...OUT.map((p, i) => wait[i] + length(p) / V));
const PARTS = [181, 182, 183, 184, 185, 186].map((n) => [n, Math.round((n === 186 ? GO + OUT_T + 0.8 : ROAD_T + 0.1 + SLIDE) * FPS)]), TOTAL = PARTS.reduce((a, p) => a + p[1], 0);
const cache = {}, floor = (n, time, open) => { const key = Math.floor(time * BG) + '/' + open.toFixed(2); if (!cache[n] || cache[n].key !== key) cache[n] = { key, C: n === 186 ? entrance(Math.floor(time * BG) / BG + 0.01, open) : walk(FLOORS[n], Math.floor(time * BG) / BG + 0.01) }; return cache[n].C; };
function frame(g) {
  let part = 0, f = g; while (part < PARTS.length - 1 && f >= PARTS[part][1]) f -= PARTS[part++][1]; f = Math.min(f, PARTS[part][1] - 1);
  const [n, len] = PARTS[part], t = f / FPS, now = g / FPS, buf = Buffer.alloc(FW * FH * 3), sliding = n === 186 ? 0 : clamp((t - (len / FPS - SLIDE)) / SLIDE), down = Math.round((0.5 - Math.cos(sliding * Math.PI) / 2) * FH);
  const open = n === 186 ? Math.round(clamp((t - IN_T - HOLD) / OPEN) ** 1.4 * 24) / 24 : 0, A = floor(n, now, open), B = down ? floor(n + 1, now, 0) : null;
  for (let y = 0; y < FH; y++) { const C = y < down ? B : A, row = (((y < down ? y - down + FH : y - down) / Z) | 0) * W; for (let x = 0; x < FW; x++) { const c = C.px[row + ((x / Z) | 0)], o = (y * FW + x) * 3; buf[o] = c >> 16; buf[o + 1] = c >> 8; buf[o + 2] = c; } }
  if (sliding) return buf; // everyone has gone on by now
  const show = SQUAD.map((h, i) => ({ s: h.s, scale: n === 186 ? roomScale : roadScale, ...(n !== 186 ? along(ROAD, t - i * gap, true) : t < GO ? along(IN[i], t - i * gap, false) : along(OUT[i], t - GO - wait[i], true)) })).sort((a, b) => a.y - b.y);
  for (const h of show) { if (h.alpha <= 0) continue; const k = h.scale(h.y), z = Z * k, fx = Math.round(h.x), fy = Math.round(h.y), rx = 7 * z, ry = 2 * z;
    for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const X = fx + i, Y = fy + j; if (Math.hypot(i / rx, j / ry) < 1 && X >= 0 && Y >= 0 && X < FW && Y < FH) { const o = (Y * FW + X) * 3; for (let q = 0; q < 3; q++) buf[o + q] *= 1 - 0.28 * h.alpha; } }
    const s = h.s, w = Math.max(1, Math.round(s.w * z)), hh = Math.max(1, Math.round(s.h * z)), left = fx + Math.round((s.x0 - 0.5) * z), top = fy - hh - Math.round(h.hop * Math.min(1, k)) + Math.round(z), lit = 1 - h.dark;
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const c = s.px[Math.floor(j * s.h / hh) * s.w + Math.floor(i * s.w / w)], X = left + i, Y = top + j; if (c < 0 || X < 0 || Y < 0 || X >= FW || Y >= FH) continue; const o = (Y * FW + X) * 3; [c >> 16, (c >> 8) & 255, c & 255].forEach((v, q) => { buf[o + q] = v * lit * h.alpha + buf[o + q] * (1 - h.alpha); }); } }
  return buf;
}
const [, , out, ...more] = process.argv, X264 = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(FPS)];
if (more[0] === 'part') { // one floor = one piece of video, all six at the same time
  const first = PARTS.slice(0, +more[1]).reduce((a, p) => a + p[1], 0), len = PARTS[+more[1]][1], ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${FW}x${FH}`, '-r', String(FPS), '-i', '-', '-vf', 'scale=iw*2:ih*2:flags=neighbor', '-threads', '1', ...X264, out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < len; f++) if (!ff.stdin.write(frame(first + f))) await new Promise((r) => ff.stdin.once('drain', r));
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
} else if (more.length) {
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${FW}x${FH}`, '-i', '-', '-vf', `tile=${more.length}x1`, '-frames:v', '1', out], { input: Buffer.concat(more.map((s) => frame(Math.round(+s * FPS)))), maxBuffer: 1e9, stdio: ['pipe', 'inherit', 'inherit'] });
} else {
  const files = PARTS.map((_, i) => out.replace(/\.mp4$/, `.part${i}.mp4`)), todo = files.map((_, i) => i), me = fileURLToPath(import.meta.url);
  await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) { const i = todo.shift(); await new Promise((r) => spawn(process.execPath, [me, files[i], 'part', String(i)], { stdio: 'inherit' }).on('close', r)); } }));
  const list = out + '.txt'; fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n'));
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' }); for (const f of [...files, list]) fs.unlinkSync(f);
  console.log(out, (TOTAL / FPS).toFixed(1) + ' s');
}
