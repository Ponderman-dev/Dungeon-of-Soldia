// PHASE 2 of the First Hero: HE SUMMONS HIS PARTY (user: 'go ahead with the summon animation, make them float'). One scene with all four, for the review page:
// the runes on his cape light up, a spark of each flies to the floor, black smoke gathers there and one of his party forms out of it from the hood down;
// all their eyes light up at the same moment. They float: legs fade out, body rises and sinks slowly, head a bit later, loose cloth waves.
// Usage: node scripts/art/boss-draw/first-hero-anims.mjs && node scripts/art/boss-draw/first-hero-summon.mjs -> docs/proposals/art-redraw/first-hero/summon.json
import fs from 'node:fs';
import { LAYERS } from './first-hero-looks.mjs';
import { PARTY, AURA, BLACK, FADE, KEEP, rnd, smoke, mix } from './first-hero-party.mjs';

const GREY = '332c3e', PALE = '483f54', RUNE = 'a0a5ff', LIT = 'eef0ff', EYE = 'e07a52', WAVES = 8;
const xy = (q) => q.split(',').map(Number), clamp = (v) => Math.max(0, Math.min(1, v)), third = (v) => Math.round(v * 3) / 3;
// pictures (Maps of 'x,y' -> colour) as one part, soles on 0, middle on 0
function part(maps) { const all = maps.flatMap((m) => [...m.keys()].map(xy)), xs = all.map((q) => q[0]), ys = all.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0 + 1, h = y1 - y0 + 1, pal = [...new Set(maps.flatMap((m) => [...m.values()]))];
  if (pal.length > 36) throw new Error('too many colours: ' + pal.length);
  const rows = (m) => Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => { const c = m.get(`${x0 + i},${y0 + j}`); return c ? pal.indexOf(c).toString(36) : '.'; }).join(''));
  return { x: x0 + w / 2 - 23.5, y: y0 + h / 2 - 41, w, h, art: { px: 1, palette: pal.map((c) => '0x' + c), rows: rows(maps[0]) }, frames: maps.slice(1).map(rows) }; }
const NONE = new Map();

// ---- the smoke he forms out of: it creeps in over the floor, climbs into a column, then thins out and drifts away
const CLOUD = 18;
const cloud = (step) => { const s = step / (CLOUD - 1), m = new Map();
  for (let i = 0; i < 34; i++) { const a = rnd(i + 200) * Math.PI * 2, late = rnd(i + 230) * 0.14, tx = 23 + (rnd(i + 260) - 0.5) * 22, ty = 39 - rnd(i + 290) * 27, go = clamp((s - late) / 0.26) ** 1.4, up = clamp((s - late - 0.12) / 0.3), gone = clamp((s - 0.46 - rnd(i + 320) * 0.22) / 0.3);
    if (s < late || gone >= 1) continue; const cx = 23 + Math.cos(a) * 27 * (1 - go) + (tx - 23) * go + (tx < 23 ? -1 : 1) * gone * 6, cy = 39 + Math.sin(a) * 8 * (1 - go) + (ty - 39) * up - gone * 7, r = (2 + 3 * go) * (1 - gone) ** 0.7;
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) { const w = Math.atan2(dy, dx), d = Math.hypot(dx, dy * 1.15), soft = r * (0.88 + 0.18 * Math.sin(w * 3 + i * 2 + s * 9)); if (r < 0.7 || d > soft) continue; const q = `${Math.round(cx) + dx},${Math.round(cy) + dy}`, v = Math.hypot(dx + 0.8, dy * 1.15 + 1.2) < soft * 0.4 && gone < 0.5 ? 1 : d < soft * 0.86 && gone < 0.5 ? 2 : gone < 0.75 ? 1 : 0; if (d < soft * 0.86 || !m.has(q)) m.set(q, d < soft * 0.86 ? v : 0); } } // each puff: black, a paler top, a soft edge
  for (const [q, v] of m) m.set(q, [PALE, GREY, BLACK][v]); return m; };

// ---- one of the party as parts that move apart from each other
const FORM = 11; // steps of coming out of the smoke
function member(id) {
  const P = PARTY[id], ink = { ...LAYERS.COLOURS, ...P.cloth }, fires = 'zFfW', eyes = [];
  const flat = (layers, want = () => true) => { const m = new Map(); for (const layer of layers) layer[2].forEach((r, j) => [...r].forEach((c, i) => { const Y = layer[1] + j; if (c === '.' || Y > 40) return; const q = `${layer[0] + i},${Y}`; m.delete(q); if (want(layer, c, Y)) m.set(q, ink[c]); })); return m; };
  const low = (layer, c, Y) => P.legs.includes(layer) && Y >= FADE, fire = (c) => id === 'mage' && fires.includes(c);
  const tail = flat(P.tail), head = flat(P.head), body = flat(P.layers.filter((l) => !P.tail.includes(l) && !P.head.includes(l)), (l, c, Y) => !low(l, c, Y) && !fire(c)), fade = new Map();
  for (const [q, c] of flat(P.legs, low)) { const [X, Y] = xy(q); if (rnd(X * 13 + Y * 57) < (KEEP[Y] ?? 1)) fade.set(q, mix(c, BLACK, Math.min(0.9, Math.ceil((Y - FADE + 1) / 2) * 0.24))); }
  for (const layer of P.head) layer[2].forEach((r, j) => [...r].forEach((c, i) => { if (c === 'y') eyes.push([layer[0] + i, layer[1] + j]); }));
  const moved = (m, f) => new Map([...m].map(([q, c]) => { const [x, y] = xy(q), [dx, dy] = f(x, y); return [`${x + Math.round(dx)},${y + Math.round(dy)}`, c]; }));
  const waves = (m, f) => Array.from({ length: WAVES }, (_, k) => moved(m, (x, y) => f(x, y, (k / WAVES) * Math.PI * 2)));
  const hang = (y, from, long, amp, ph) => { const u = Math.max(0, (y - from) / long); return [amp * u * Math.sin(ph - u * 2.6), 0]; };
  const parts = { smoke: part([NONE, ...Array.from({ length: AURA }, (_, k) => smoke(k, false))]) };
  if (tail.size) parts.tail = part([NONE, ...waves(tail, id === 'archer' ? (x, y, ph) => hang(y, 22, 12, 1.9, ph) : (x, y, ph) => { const u = Math.max(0, (16 - x) / 20); return [0, 2.4 * u * Math.sin(ph - u * 4)]; })]);
  parts.fade = part([NONE, ...waves(fade, (x, y, ph) => hang(y, 30, 10, 1.8, ph + 1))]);
  parts.body = part([NONE, body]); parts.head = part([NONE, head]);
  if (id === 'mage') { const f = flat(P.layers, (l, c) => fire(c)), lick = (flip, up) => { const m = new Map(); for (const [q, c] of f) { const [x, y] = xy(q), mid = x < 20 ? 9 : 37, top = x < 20 ? 2 : 22; m.set(`${flip && y <= top ? 2 * mid - x : x},${y <= top ? y - up : y}`, c); if (up && y === top) m.set(`${x},${y}`, c); } return m; }; parts.fire = part([NONE, lick(false, 0), lick(true, 1), lick(true, 0), lick(false, 1)]); }
  // coming out of the smoke: everything of him down to a ragged line, black at the line, eyes still dark
  const whole = new Map([...tail, ...body, ...head]), top = Math.min(...[...whole.keys()].map((q) => xy(q)[1])), dark = new Set(eyes.map((q) => q.join(',')));
  const formed = (m, n) => { const line = top + ((n + 1) / FORM) * (47 - top), out = new Map(); for (const [q, c] of m) { const [x, y] = xy(q), left = line - y - rnd(x * 7 + (y >> 1) * 3) * 6; if (left > 0) out.set(q, n < FORM - 1 && left < 4 ? (left < 2 ? BLACK : GREY) : dark.has(q) ? '14151d' : c); } return out; };
  parts.form = part([NONE, ...Array.from({ length: FORM }, (_, n) => formed(whole, n))]); parts.formLow = part([NONE, ...Array.from({ length: FORM }, (_, n) => formed(fade, n))]);
  const glare = (far) => { const m = new Map(); for (const [x, y] of eyes) for (let d = -far; d <= far; d++) m.set(`${x + d},${y}`, m.get(`${x + d},${y}`) || EYE); for (const [x, y] of eyes) m.set(`${x},${y}`, 'fff0dc'); return m; };
  parts.eyes = part([NONE, glare(3), glare(1)]);
  parts.mist = part([NONE, ...Array.from({ length: AURA }, (_, k) => smoke(k, true))]);
  const sign = (c, far) => { const m = new Map(); P.rune.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') m.set(`${21 + i},${35 + j}`, c); })); for (const a of [20, 65, 115, 160, 200, 245, 295, 340]) for (let k = -7; k <= 7; k++) { const w = ((a + k) * Math.PI) / 180; m.set(`${Math.round(23 + Math.cos(w) * far)},${Math.round(38 + Math.sin(w) * far * 0.42)}`, c); } return m; };
  parts.sign = part([NONE, sign(RUNE, 9), sign(LIT, 11), sign(RUNE, 13)]);
  parts.cloud = part([NONE, ...Array.from({ length: CLOUD }, (_, k) => cloud(k))]);
  // who is seen at time t: born = the rune touches the floor, eyesAt = all their eyes light up (null = he is simply there)
  const at = (t, shift, born = -99999, eyesAt = -99999) => { const age = t - born, o = {}, ph = t / 3200 + shift, bob = (ms) => third(-3 + 1.5 * Math.sin(((t - ms) / 3200 + shift) * Math.PI * 2)), rise = clamp((age - 1000) / 900), y = third(bob(0) * rise), beat = (n, ms) => Math.floor((((t / ms + shift) % 1) + 1) % 1 * n) + 1, live = t >= eyesAt;
    o.sign = [0, 0, age < 0 || age > 620 ? 0 : age < 90 ? 1 : age < 220 ? 2 : 3]; o.cloud = [0, 0, age < 120 || age >= 120 + CLOUD * 90 ? 0 : Math.floor((age - 120) / 90) + 1];
    const n = Math.floor((age - 620) / 80); o.form = [0, y, live || n < 0 ? 0 : Math.min(FORM, n + 1)]; o.formLow = [...o.form];
    o.smoke = [0, 0, age > 1300 ? beat(AURA, 1320) : 0]; o.mist = [0, 0, age > 1300 ? beat(AURA, 1320) : 0];
    for (const p of ['tail', 'fade']) if (parts[p]) o[p] = [0, y, live ? beat(WAVES, 1600) : 0]; o.body = [0, y, live ? 1 : 0]; o.head = [0, live ? third((bob(0) + 2 * bob(260)) / 3) : y, live ? 1 : 0];
    if (parts.fire) o.fire = [0, y, live ? beat(4, 440) : 0]; o.eyes = [0, o.head[1], live && t < eyesAt + 260 ? (t < eyesAt + 140 ? 1 : 2) : 0]; return o; };
  return { parts, at };
}

// ---- THE SCENE: he stands behind, his party in front of him
const HERO = [0, -34], SPOT = { archer: [-45, -2, 0], rogue: [45, -2, 0.36], mage: [0, 7, 0.68] }, CAPE_RUNE = { archer: [13, -26], rogue: [22, -31], mage: [31, -30] };
const him = JSON.parse(fs.readFileSync('docs/proposals/art-redraw/first-hero/anims.json'));
const value = (keys, t) => { let v = 0; for (const k of keys || []) if (k.t <= t) v = k.v; return v; };
const people = Object.fromEntries(Object.keys(SPOT).map((id) => [id, member(id)]));
const star = [NONE, new Map([['23,40', LIT], ['22,40', RUNE], ['24,40', RUNE], ['23,39', RUNE], ['23,41', RUNE]]), new Map([['23,40', RUNE], ['23,39', RUNE]]), new Map([['23,40', '666bb4']])];
const parts = {}, clips = {};
for (const id of Object.keys(SPOT)) for (const k of [3, 2, 1]) parts[`${id}_spark${k}`] = part(star); // behind him: a spark never crosses his face
for (const [n, p] of Object.entries(him.parts)) parts['him_' + n] = { ...p, x: p.x + HERO[0], y: p.y + HERO[1] };
for (const id of Object.keys(SPOT)) { for (const [n, p] of Object.entries(people[id].parts)) parts[id + '_' + n] = { ...p, x: p.x + SPOT[id][0], y: p.y + SPOT[id][1] }; }
function scene(length, heroClip, runes, eyesAt) { // runes = when each rune lets go of its spark
  const tracks = {}, put = (name, t, x, y, f) => { const T = (tracks[name] ||= { x: [], y: [], frame: [] }); for (const [k, v] of [['x', x], ['y', y], ['frame', f]]) { if (!T[k].length || T[k].at(-1).v !== v) T[k].push({ t, v, ease: 'hold' }); } }, FLY = 320;
  for (let t = 0; t <= length; t += 20) { const h = him.anims[heroClip], ht = t % h.length; for (const n of Object.keys(him.parts)) { const T = h.tracks[n] || {}; put('him_' + n, t, value(T.x, ht), value(T.y, ht), value(T.frame, ht)); }
    if (t % 40) continue;
    for (const id of Object.keys(SPOT)) { const s = runes?.[id]; for (const [n, [x, y, f]] of Object.entries(people[id].at(t, SPOT[id][2], runes ? s + FLY : undefined, runes ? eyesAt : undefined))) put(`${id}_${n}`, t, x, y, f);
      for (const k of [1, 2, 3]) { const u = runes ? (t - s - (k - 1) * 40) / FLY : -1, on = u >= 0 && u <= 1, [ax, ay] = CAPE_RUNE[id], [bx, by] = SPOT[id]; put(`${id}_spark${k}`, t, on ? Math.round(ax + (bx - ax) * u ** 1.5) : 0, on ? Math.round(HERO[1] + ay + (by - HERO[1] - ay) * u ** 1.5 - Math.sin(u * Math.PI) * 12) : 0, on ? k : 0); } } }
  return { length, tracks }; }
clips.idle = scene(9600, 'idle');
clips.summon = scene(him.anims.summon.length, 'summon', { archer: 760, rogue: 1360, mage: 1960 }, 4200);
clips.summon_2 = scene(him.anims.summon_2.length, 'summon_2', { archer: 1300, rogue: 1300, mage: 1300 }, 3500);
// only the pictures these clips use, cut to what is drawn (his other moves are not needed here)
for (const [n, p] of Object.entries(parts)) { const used = [...new Set([0, ...Object.values(clips).flatMap((c) => (c.tracks[n]?.frame || []).map((k) => k.v))])].sort((a, b) => a - b), pics = used.map((f) => (f ? p.frames[f - 1] : p.art.rows)); let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (const rows of pics) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } }));
  if (x1 < 0) { delete parts[n]; for (const c of Object.values(clips)) delete c.tracks[n]; continue; }
  const cut = pics.map((rows) => rows.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1))); parts[n] = { x: p.x + (x0 + x1 + 1 - p.w) / 2, y: p.y + (y0 + y1 + 1 - p.h) / 2, w: x1 - x0 + 1, h: y1 - y0 + 1, art: { ...p.art, rows: cut[0] }, frames: cut.slice(1) };
  for (const c of Object.values(clips)) for (const k of c.tracks[n]?.frame || []) k.v = used.indexOf(k.v); }
fs.writeFileSync('docs/proposals/art-redraw/first-hero/summon.json', JSON.stringify({ id: 'first_hero_summon', name: 'He summons his party', boss: true, solo: true, below: 12, note: 'Phase 2. Idle = all four together, his party floating. Summon = one rune, one friend at a time. Summon 2 = one slam, all three at once.', height: 80, bodyWidth: 120, parts, anims: clips }));
