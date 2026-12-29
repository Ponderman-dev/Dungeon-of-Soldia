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
const { W, H } = L, Z = 3, FW = W * Z, FH = H * Z, FPS = 30, BG = 10; // BG = pictures of the floor per second
const PARTS = [[181, 6], [182, 5.6], [183, 6], [184, 6.4], [185, 7.4], [186, 9]], TOTAL = PARTS.reduce((a, p) => a + p[1], 0);
const SPEED = 46, STEP = 21, HOP = 2, FADE = 0.7;
const heroes = L.json('heroes'), sprite = (id) => { const cells = []; let low = -1e9; for (const p of Object.values(heroes.find((h) => h.id === id).parts)) { const a = partArt(p), { w, h } = artSize(a); artPixels(a).forEach((r, j) => r.forEach((c, i) => { if (c !== null) { const x = Math.round(p.x - w / 2) + i, y = Math.round(p.y - h / 2) + j; cells.push([x, y, Number(c)]); low = Math.max(low, y); } })); }
  const x0 = Math.min(...cells.map((c) => c[0])), y0 = Math.min(...cells.map((c) => c[1])), w = Math.max(...cells.map((c) => c[0])) - x0 + 1, h = low - y0 + 1, px = new Int32Array(w * h).fill(-1); for (const [x, y, c] of cells) px[(y - y0) * w + x - x0] = c; return { x0, w, h, px }; };
const SQUAD = [['knight', 0, 0, 0], ['mage', -17, 22, 0.35], ['archer', 17, 22, 0.7]].map(([id, x, y, beat]) => ({ s: sprite(id), x, y, beat }));
// where the front hero is after t seconds: slower the further away it is (perspective)
const track = (n) => { const out = [[300, 0]]; let y = 300, gone = 0; for (let i = 0; i < 400; i++) { const k = n === 186 ? 1 : clamp(half(Math.max(56, y)) / 31, 0.12, 1), slow = n === 186 ? clamp((y - 170) / 14 + 0.12) : 1, v = y <= 170 && n === 186 ? 0 : (SPEED * k * slow) / FPS; y -= v; gone += v / k; out.push([y, gone]); } return out; };
const TRACKS = Object.fromEntries(PARTS.map(([n]) => [n, track(n)])); let bgKey = '', bg = null;
function frame(n, len, f) {
  const t = f / FPS, key = n + ':' + Math.floor(t * BG); if (key !== bgKey) { bgKey = key; const time = Math.floor(t * BG) / BG + 0.01; bg = n === 186 ? entrance(time, clamp((time - 5) / 1.6) ** 1.5) : walk(FLOORS[n], time); }
  const buf = Buffer.alloc(FW * FH * 3); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = bg.px[((y / Z) | 0) * W + ((x / Z) | 0)], o = (y * FW + x) * 3; buf[o] = c >> 16; buf[o + 1] = c >> 8; buf[o + 2] = c; }
  const [front, gone] = TRACKS[n][f], moving = n !== 186 || front > 170.2;
  for (const h of SQUAD) { const k0 = n === 186 ? 1 : clamp(half(Math.max(56, front)) / 31, 0.12, 1), y = front + h.y * k0, k = n === 186 ? 1 : clamp(half(clamp(y, 56, 400)) / 31, 0.12, 1), x = 65 + h.x * k0, z = Z * k, fx = Math.round(x * Z), fy = Math.round(y * Z), hop = moving ? Math.round(Math.abs(Math.sin((gone / STEP + h.beat) * Math.PI)) * HOP * z) : 0;
    for (let j = -2 * z; j <= 2 * z; j++) for (let i = -7 * z; i <= 7 * z; i++) if (Math.hypot(i / (7 * z), j / (2 * z)) < 1) { const X = fx + Math.round(i), Y = fy + Math.round(j); if (X >= 0 && Y >= 0 && X < FW && Y < FH) { const o = (Y * FW + X) * 3, once = Math.round(i) === Math.round(i - 1) ? 1 : 0.72; for (let q = 0; q < 3; q++) buf[o + q] *= once; } }
    const s = h.s, w = Math.round(s.w * z), hh = Math.round(s.h * z), left = fx + Math.round((s.x0 - 0.5) * z), top = fy - hh - hop + Math.round(z);
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const c = s.px[Math.floor(j * s.h / hh) * s.w + Math.floor(i * s.w / w)], X = left + i, Y = top + j; if (c < 0 || X < 0 || Y < 0 || X >= FW || Y >= FH) continue; const o = (Y * FW + X) * 3; buf[o] = c >> 16; buf[o + 1] = c >> 8; buf[o + 2] = c; } }
  const light = Math.min(clamp(t / FADE), clamp((len - t) / (n === 186 ? 1.2 : FADE))); if (light < 1) for (let i = 0; i < buf.length; i++) buf[i] *= light;
  return buf;
}
const at = (sec) => { for (const [n, len] of PARTS) { if (sec < len) return [n, len, Math.floor(sec * FPS)]; sec -= len; } const p = PARTS[PARTS.length - 1]; return [p[0], p[1], Math.floor(p[1] * FPS) - 40]; };
const [, , out, ...more] = process.argv, X264 = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(FPS)];
if (more[0] === 'part') { // one floor = one piece of video, all six at the same time
  const [n, len] = PARTS[+more[1]], ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${FW}x${FH}`, '-r', String(FPS), '-i', '-', '-vf', 'scale=iw*2:ih*2:flags=neighbor', '-threads', '1', ...X264, out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < Math.round(len * FPS); f++) if (!ff.stdin.write(frame(n, len, f))) await new Promise((r) => ff.stdin.once('drain', r));
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
} else if (more.length) {
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${FW}x${FH}`, '-i', '-', '-vf', `tile=${more.length}x1`, '-frames:v', '1', out], { input: Buffer.concat(more.map((s) => frame(...at(+s)))), maxBuffer: 1e9, stdio: ['pipe', 'inherit', 'inherit'] });
} else {
  const files = PARTS.map((_, i) => out.replace(/\.mp4$/, `.part${i}.mp4`)), todo = files.map((_, i) => i), me = fileURLToPath(import.meta.url);
  await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) { const i = todo.shift(); await new Promise((r) => spawn(process.execPath, [me, files[i], 'part', String(i)], { stdio: 'inherit' }).on('close', r)); } }));
  const list = out + '.txt'; fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n'));
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' }); for (const f of [...files, list]) fs.unlinkSync(f);
  console.log(out, TOTAL.toFixed(1) + ' s');
}
