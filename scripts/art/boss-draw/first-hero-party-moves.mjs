// THE MOVES OF THE FIRST HERO'S PARTY (user: 'start party moves'): normal hits (`attack`: quick, small) for all three; skills: archer = power shot + rain of arrows, magician = violet fireball + fire circle, rogue = double cut
// + strike out of the smoke. Every move has a second version (_2). Gestures only, no gameplay yet; what flies is drawn in the part `fx`.
// RULES: they face the player, seen from above, upright, middle never moves sideways (only the rogue, while he is smoke); they float, so no steps at all.
// Usage: node scripts/art/boss-draw/first-hero-party-moves.mjs   -> docs/proposals/art-redraw/first-hero/party-<id>.json
import fs from 'node:fs';
import { member, part, xy, NONE, CLOUD, FORM } from './first-hero-party-rig.mjs';
import { rnd, BLACK, AURA } from './first-hero-party.mjs';

const flip = ([x, y, rows]) => { const w = Math.max(...rows.map((r) => r.length)), swap = { a: 'c', c: 'a' }; return [47 - x - w, y, rows.map((r) => [...r.padEnd(w, '.')].reverse().map((c) => swap[c] || c).join(''))]; };
const move = ([x, y, rows], dx, dy) => [x + dx, y + dy, rows];
const COL = { W: 'eef0ff', t: 'a0a5ff', m: '6468b8', z: '6248a4', F: '9478d6', f: 'c4b4f0', H: 'ece8ff', k: '1f1b28', g: '332c3e' };
const clamp = (v) => Math.max(0, Math.min(1, v));

// ---- typed arms
const ARCHER = {
  reach: [9, 13, ['.ddd....', 'dbdbd...', '.dabcd..', '.dabcd..', '..ddddd.', '..dnnnNd', '...dnnNd']],
  pull: [12, 22, ['.dnNd.......', 'dnnNd.......', 'dabbcdddd...', '.dabbabdbd..', '..dddcddbd..', '......dddd..']],
  hold: [21, 25, ['......dnnNd', '.....dnnNd.', '....dabcd..', '...dabbcd..', '..dabbcd...', '..dabcd....', '.dddcd.....', 'dbdbd......', 'dbdbd......', '.ddd.......']],
  upBow: [21, 1, ['.ddd..........', 'dbdbdd........', '.dddabdd......', '....dabbd.....', '.....dabbd....', '......dabbd...', '.......dabcd..', '........dabcd.', '........dabcd.', '........ddddd.', '........dnnNd.', '........dnnNd.', '........dnnNd.', '........dnnNd.', '.......dnnNd..', '.......dnnNd..', '.......dnnNd..', '........ddd...']],
  upPull: [9, 14, ['.....dddd', '..dddabbc', '.dabbbcdd', '.ddddddd.', '..dnnNd..', '..dnnNd..']],
};
const MAGE = {
  up: [28, 10, ['.......ddd..', '......dbdbd.', '......dabcd.', '.....GgwgGe.', '....eGgwGRe.', '...eurrrrRe.', '..eurrurRRe.', '.eurrurRRe..', 'eurrrrRRe...', 'errrRRee....', 'eRRee.......']],
  front: [27, 22, ['eurrrRe....', '.eurrrRe...', '.eurrurRe..', '..eurrurRe.', '..eGgwwgGe.', '...QQQQQQ..', '...dabbcd..', '...dbdbdbd.', '....ddddd..']],
};
const ROGUE = {
  up: [6, 12, ['..ddd.......', '.dbdbd......', '.ddabcd.....', '..dabcd.....', '..dabbcd....', '...ddddd....', '...dnnNd....', '....dnnNddd.', '....ddabdabd', '.....dabbccd', '......ddbcd.']],
  cross: [12, 21, ['...d.........', '..dad.dd.....', '.ddabdabd....', '.dabbbccd....', '..dnnnNd.....', '...dnnNdd....', '....dabbcd...', '.....dabbcdd.', '......ddabdbd', '........dbdbd', '.........ddd.']],
};

// ---- drawing helpers for what flies: Maps of 'x,y' -> colour
const canvas = () => { const m = new Map(); return { m, dot: (x, y, c) => m.set(`${Math.round(x)},${Math.round(y)}`, COL[c]) }; };
// a glowing arrow, tip at x, y, flying along dx, dy, with a tail of light
const arrow = (o, x, y, dx, dy, tail = 0, len = 11) => { const L = Math.hypot(dx, dy), u = dx / L, v = dy / L, side = Math.abs(v) > Math.abs(u) ? [1, 0] : [0, 1];
  for (let k = len + tail; k > len; k--) { const c = k > len + tail * 0.55 ? 'm' : 't'; o.dot(x - u * k, y - v * k, c); if (k < len + tail * 0.4) { o.dot(x - u * k + side[0], y - v * k + side[1], 'm'); o.dot(x - u * k - side[0], y - v * k - side[1], 'm'); } }
  for (let k = len; k >= 0; k--) o.dot(x - u * k, y - v * k, k < 4 ? 'W' : 't'); for (const s of [-1, 1]) { o.dot(x - u * 2 + side[0] * s, y - v * 2 + side[1] * s, 'W'); o.dot(x - u * 3 + side[0] * s * 2, y - v * 3 + side[1] * s * 2, 't'); for (const k of [len - 1, len - 3]) { o.dot(x - u * (k + 1) + side[0] * s, y - v * (k + 1) + side[1] * s, 't'); o.dot(x - u * (k + 2) + side[0] * s * 2, y - v * (k + 2) + side[1] * s * 2, 'm'); } } };
const line = (o, x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) o.dot(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c); };
// violet fire: a tongue standing on x, y, `high` tall, `wide` across; k = flicker
const flame = (o, x, y, high, wide, k) => { for (let q = 0; q <= high; q++) { const u = q / high, w = (wide / 2) * (u < 0.3 ? 0.65 + u * 1.2 : 1.01 * (1 - (u - 0.3) / 0.7) ** 0.8), cx = x + Math.sin(u * 4 - k * 1.7) * u * wide * 0.28; for (let d = -Math.round(w); d <= Math.round(w); d++) { const e = Math.abs(d) / (w + 0.5) + u * 0.45; o.dot(cx + d, y - q, e < 0.35 ? 'H' : e < 0.62 ? 'f' : e < 0.95 ? 'F' : 'z'); } } };
// a ball of it, flying along dx, dy: licks and sparks stay behind
const ball = (o, x, y, r, k, dx = 0, dy = 0) => { const L = Math.hypot(dx, dy) || 1, u = dx / L, v = dy / L;
  if (dx || dy) for (let q = Math.round(r * 4); q > 0; q--) { const w = r * (1 - q / (r * 4)) ** 0.8, sway = Math.sin(q * 0.8 - k * 2) * 1.1; for (let d = -Math.round(w); d <= Math.round(w); d++) if (rnd(q * 7 + d * 3 + k) > q / (r * 5)) o.dot(x - u * q - v * (d + sway), y - v * q + u * (d + sway), q > r * 2.4 ? 'z' : Math.abs(d) < w * 0.5 ? 'f' : 'F'); }
  for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) { const a = Math.atan2(j, i), d = Math.hypot(i, j), edge = r * (0.92 + 0.14 * Math.sin(a * 5 + k * 2.1)); if (d <= edge) o.dot(x + i, y + j, d < r * 0.42 ? 'H' : d < r * 0.68 ? 'f' : d < r * 0.9 ? 'F' : 'z'); } };
// a cut: a piece of a ring, thick in the middle, age 0..2
const cut = (o, cx, cy, rx, ry, from, to, turned, age, ends = 0.76) => { const lo = Math.min(from, to), T = (turned * Math.PI) / 180, tail = age * 0.3; for (let y = -10; y < 80; y++) for (let x = -30; x < 78; x++) { const ux = (x - cx) * Math.cos(T) + (y - cy) * Math.sin(T), uy = -(x - cx) * Math.sin(T) + (y - cy) * Math.cos(T), X = ux / rx, Y = uy / ry; let a = (Math.atan2(Y, X) * 180) / Math.PI; while (a < lo) a += 360; const p = (a - from) / (to - from), d = Math.hypot(X, Y); if (p < tail || p > 1) continue; const thick = 0.4 * (1 - age * 0.3) * Math.sin(((p - tail) / (1 - tail)) * Math.PI * ends) ** 0.8; if (d > 0.985 || d < 1 - thick) continue; o.dot(x, y, age < 2 && d < 1 - thick * 0.15 && d > 1 - thick * 0.6 ? 'W' : 't'); } };

// ---- STUNNED and DEATH (user: 'also death and stun animation'). Eyes never change while he is stunned.
const GREY = '332c3e', PALE = '483f54', ENDS = 14;
const ARMS = { archer: (l) => (l[0] === 13 && l[1] === 25) || (l[0] === 27 && l[1] === 22), mage: (l) => l[1] === 23 && l[2].length === 11, rogue: (l) => l[1] === 21 && l[2].length === 11 };
const WEAPON = { archer: (l) => l[2].length === 32, mage: (l) => (l[0] === 8 && l[1] === 9) || (l[0] === 4 && l[1] === 1), rogue: (l) => l[1] === 29 && l[2].length === 9 };
const slump = (id, bare) => (own) => own.filter((l) => !bare || !WEAPON[id](l)).map((l) => (ARMS[id](l) || WEAPON[id](l) ? move(l, 0, 3) : l)); // arms and weapon hang
// him turning back into smoke, step n. 1: from the feet up, his head goes last. 2: he crumbles from the outside in and drifts up, the two eyes stay a moment longer
const ending = (whole, eyes, kind, n) => { const out = new Map(), eye = new Set(eyes.map((q) => q.join(','))), u = (n + 1) / ENDS;
  for (const [q, c] of whole) { const [x, y] = xy(q);
    if (kind === 1) { const left = 48 - u * 48 - y - rnd(x * 7 + (y >> 1) * 3) * 6 + 3; if (left > 0) out.set(q, left < 2 ? BLACK : left < 4 ? GREY : c); else if (left > -9 && rnd(x * 5 + y * 11) < 0.16) out.set(`${x + (x < 23 ? -1 : 1) * Math.round(-left / 3)},${y + Math.round(left / 2)}`, left > -5 ? GREY : PALE); }
    else { if (eye.has(q)) continue; const clump = rnd((x >> 1) * 13 + (y >> 1) * 29), age = u * 1.35 - 0.05 - (0.5 * clump + 0.5 * (1 - Math.min(1, Math.hypot((x - 23) / 22, (y - 16) / 26)))); if (age < 0) out.set(q, age > -0.07 ? BLACK : c); else if (age < 0.36 && rnd(x * 3 + y * 17) > age * 2.6) out.set(`${x + Math.round((x < 23 ? -1 : 1) * age * 12)},${y - Math.round(age * 26)}`, age < 0.13 ? BLACK : age < 0.25 ? GREY : PALE); } }
  if (kind === 2 && u < 1) for (const q of eye) out.set(q, whole.get(q)); return out; };
const lie = (rows) => Array.from({ length: Math.max(...rows.map((r) => r.length)) }, (_, j) => rows.map((r) => r[j] || '.').join('')); // the staff lying down = the same pixels a quarter turn round
const DOWN = { archer: (own) => { const [x, y, rows] = lying(own, false); return [[x, y + 6, rows]]; }, mage: (own) => own.filter(WEAPON.mage).map((l) => [1 + l[1], 30 + l[0], lie(l[2])]), rogue: (own) => own.filter(WEAPON.rogue).map((l) => [l[0], 34, l[2]]) };
// what he held: slips out of his hands, lands with a small hop, lies there until he is gone and then crumbles too
const dropped = (o, t, M, own, id, y) => { const from = own.filter(WEAPON[id]), a = t - 420, u = clamp(a / 220), fly = a < 220, put = fly ? from : DOWN[id](own), dy = fly ? Math.round(3 + y + u * u * (id === 'rogue' ? 6 : 7)) : a < 300 ? -1 : 0, rot = clamp((t - 1950) / 420);
  for (const l of put) l[2].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.' || (id === 'mage' && 'zFfW'.includes(ch))) return; const X = l[0] + i, Y = l[1] + j + dy, w = rnd(X * 7 + (Y >> 1) * 5); if (rot > w) return; o.m.set(`${X},${Y}`, rot > w - 0.25 && rot > 0 ? BLACK : M.ink[ch]); })); };
const stunned = (id) => (t) => { const w = (ms, every = 1600) => Math.sin(((t - ms) / every) * Math.PI * 2), slip = t % 1600 < 90 ? 0.67 : 0, y = Math.round((4 + slip + 0.8 * w(0)) * 3) / 3, k = Math.floor(t / 80);
  return { arms: 'slump', y, head: y + 3 + Math.round(w(500) * 3) / 3, headX: Math.round(1.67 * w(100) * 3) / 3, calm: true, fx: (o) => { if (id === 'mage' && k % 5 !== 2) flame(o, 9, 7 + Math.round(bob(t) + y), k % 5 === 4 ? 1 : 3, 2, k); } }; };
const dying = (id, kind) => (t, M, own) => { const y = pick(t, [[0, 0], [40, -1.67], [140, -1], [240, 1], [420, 2], [640, 2.67], [760, 2], [900, 3]]), n = Math.floor((t - 1000) / (kind === 1 ? 85 : 95)), shake = t > 640 && t < 1000 ? (Math.floor(t / 60) % 2 ? 0.33 : -0.33) : 0;
  return { arms: t < 420 ? 'slump' : 'bare', y: y + shake, head: pick(t, [[0, 0], [40, -2.33], [180, 0], [300, 2], [460, 4]]) + (t >= 460 ? y - 2 : 0) + shake, ...(n >= 0 ? { end: n < ENDS - (kind === 1 ? 1 : 0) ? n + 1 + (kind - 1) * ENDS : 0 } : {}), ...(kind === 1 && t > 940 ? { cloud: 13 + (t - 940) / 170 } : {}), fx: (o) => { if (id === 'mage' && t < 520) flame(o, 9, 7 + Math.round(bob(t) + y), t < 40 ? 5 : t < 200 ? 7 : t < 360 ? 3 : 1, t < 200 ? 4 : 2, Math.floor(t / 80)); if (t >= 420 && t < 2380) dropped(o, t, M, own, id, y + bob(420)); } }; };

// ---- the rig of one of them with body pictures per pose and effects
function rig(id, bodies, clips) {
  bodies = { ...bodies, slump: slump(id, false), bare: slump(id, true) }; clips = { ...clips, stunned: [3200, stunned(id)], death: [2700, dying(id, 1)], death_2: [2800, dying(id, 2)] };
  const M = member(id), own = M.P.layers.filter((l) => !M.P.tail.includes(l) && !M.P.head.includes(l)), names = Object.keys(bodies), low = (l, c, Y) => M.P.legs.includes(l) && Y >= 32;
  const idle = M.parts.body.art, pics = names.map((n) => M.flat(bodies[n](own), (l, c, Y) => !low(l, c, Y) && !(id === 'mage' && 'zFfW'.includes(c))));
  const still = M.flat(own, (l, c, Y) => !low(l, c, Y) && !(id === 'mage' && 'zFfW'.includes(c)));
  M.parts.body = part([NONE, still, ...pics]); const hanging = M.P.head.map((l) => move(l, 0, 2)), corpse = new Map([...M.tail, ...pics[names.indexOf('bare')], ...M.flat(hanging)]), eyesDown = M.eyes.map(([x, y]) => [x, y + 2]);
  const ends = (m, eyes) => part([NONE, ...[1, 2].flatMap((kind) => Array.from({ length: ENDS }, (_, n) => ending(m, eyes, kind, n)))]);
  const fxList = ['none'], fxPics = [NONE], anims = {};
  const need = (key, draw) => { let i = fxList.indexOf(key); if (i < 0) { i = fxList.length; fxList.push(key); fxPics.push(draw()); } return i; };
  const film = (length, f, loop) => { const T = {}, put = (n, t, x, y, fr) => { const q = (T[n] ||= { x: [], y: [], frame: [] }); for (const [k, v] of [['x', x], ['y', y], ['frame', fr]]) if (!q[k].length || q[k].at(-1).v !== v) q[k].push({ t, v, ease: 'hold' }); };
    for (let t = 0; t <= length; t += 20) { const p = f(t, M, own) || {}, s = M.at(t, 0), gone = p.form !== undefined, dy = p.y || 0, [X, Y] = p.at || [0, 0];
      if (p.arms) { s.body[2] = names.indexOf(p.arms) + 2; if (s.fire) s.fire[2] = 0; }
      for (const n of ['body', 'tail', 'fade', 'fire']) if (s[n]) s[n][1] += dy; s.head[1] += p.head ?? dy; s.head[0] += p.headX || 0; s.end = [0, 0, 0]; s.endLow = [0, 0, 0]; if (p.calm) for (const n of ['smoke', 'mist']) s[n][2] = Math.floor(((t % 1600) / 1600) * AURA) + 1;
      if (p.end !== undefined) { const y = s.body[1]; for (const n of Object.keys(s)) s[n][2] = 0; s.end = [0, y, p.end]; s.endLow = [0, y, p.end]; }
      if (gone) { for (const n of ['body', 'tail', 'fade', 'fire', 'head', 'eyes', 'smoke', 'mist']) if (s[n]) s[n][2] = 0; s.form = [0, -3, p.form]; s.formLow = [0, -3, p.form]; }
      if (p.cloud !== undefined && p.cloud >= 0 && p.cloud < CLOUD) s.cloud = [0, 0, Math.floor(p.cloud) + 1];
      for (const [n, [x, y, fr]] of Object.entries(s)) put(n, t, x + X, y + Y, fr);
      if (t % 40 === 0) { const o = canvas(); p.fx?.(o); const key = o.m.size ? JSON.stringify([...o.m]) : 'none'; put('fx', t, X, Y, need(key, () => o.m)); } }
    return { length, tracks: T }; };
  anims.idle = film(9600, () => ({})); for (const [n, [length, f]] of Object.entries(clips)) anims[n] = film(length, f);
  const parts = { endLow: ends(M.fade, []), end: ends(corpse, eyesDown), ...M.parts, fx: part(fxPics) };
  for (const [n, p] of Object.entries(parts)) { const used = [...new Set([0, ...Object.values(anims).flatMap((c) => (c.tracks[n]?.frame || []).map((k) => k.v))])].sort((a, b) => a - b); if (used.length < 2) { delete parts[n]; for (const c of Object.values(anims)) delete c.tracks[n]; continue; } const all = used.map((f) => (f ? p.frames[f - 1] : p.art.rows)); parts[n] = { ...p, art: { ...p.art, rows: all[0] }, frames: all.slice(1) }; for (const c of Object.values(anims)) for (const k of c.tracks[n]?.frame || []) k.v = used.indexOf(k.v); }
  return { parts, anims }; }
const pick = (t, list) => { let v = list[0][1]; for (const [a, x] of list) if (t >= a) v = x; return v; };

// ================= ARCHER =================
const isBow = (l) => l[2].length === 32, layer = (own, test) => own.find(test);
const lying = (own, up) => { const [, , rows] = layer(own, isBow); const w = rows[0].length, out = Array.from({ length: w }, (_, j) => Array.from({ length: rows.length }, (_, i) => { const c = rows[i][j]; return c === 't' ? '.' : c; }).join('')); return up ? [7, -1, out.reverse()] : [7, 30, out]; }; // the bow lying across in front of him / held up over his head
const without = (own, ...idx) => own.filter((l) => !idx.includes(l));
const archerBody = (hand, bowArm, bow) => (own) => { const L = own.find((l) => l[0] === 13 && l[1] === 25), B = own.find((l) => l[0] === 27 && l[1] === 22), W = layer(own, isBow), pads = own.slice(-2); const rest = without(own, L, B, W, ...pads); return [...rest, ...(bow === 'up' ? [lying(own, true)] : []), ...(hand ? [hand] : [L]), ...(bow === 'side' ? [W, B] : bow === 'up' ? [bowArm] : [lying(own, false), bowArm]), ...pads]; };
const string = (o, y, pull, up, dy) => { const Y = y + dy, tip = up ? 9 : 31; line(o, 8, tip + dy, 22, (pull ?? tip) + dy, 't'); line(o, 24, (pull ?? tip) + dy, 38, tip + dy, 't'); };
const bob = (t) => Math.round((-3 + 1.5 * Math.sin((t / 3200) * Math.PI * 2)) * 3) / 3; // the same float as the rig's, so what he holds stays in his hand
const shot = (dirs) => (t) => { const arms = pick(t, [[0, null], [80, 'reach'], [320, 'nock'], [440, 'draw'], [820, 'loose'], [1180, null]]), y = pick(t, [[0, 0], [80, 0.67], [320, 0], [440, -1], [820, 2], [900, 1.67], [1060, 0.67], [1180, 0]]), dy = Math.round(bob(t) + y);
  return { arms, y, head: pick(t, [[0, 0], [140, 0.67], [360, 0], [480, -1], [820, 1.33], [860, 2], [940, 1.67], [1100, 0.67], [1220, 0]]), fx: (o) => { if (arms === 'nock' || arms === 'draw') { const p = arms === 'draw' ? 24 : 29; string(o, 0, p, false, dy); const glow = t > 560; for (const [a] of dirs) arrow(o, 23 + a * 15, (arms === 'draw' ? 39 : 42) + dy, a, 1, 0, 14); if (glow) { const q = Math.floor(t / 80) % 2; for (const [a] of dirs) for (const [i, j] of q ? [[-3, 0], [3, 0], [0, 3], [-2, -3], [2, -3]] : [[-2, 1], [2, 1], [0, 2], [-4, -2], [4, -2]]) o.dot(23 + a * 15 + i, 39 + dy + j, q ? 't' : 'W'); } }
    if (arms === 'loose') { if (t < 900) string(o, 0, 31 + (t < 860 ? 2 : -1), false, dy); else string(o, 0, 31, false, dy); const f = (t - 820) / 40; if (f < 6) for (const [a] of dirs) arrow(o, 23 + a * (18 + f * 10), 42 + f * 10, a, 1, 6 + f * 2.5); } } }; };
// NORMAL HIT: a short pull, one plain arrow (no glow); the second version lets two go, one after the other
const quickShot = (looses, end) => (t) => { let arms = null, y = 0, since = 0; if (t >= 60 && t < end) { arms = 'nock'; y = 0.33; for (const l of looses) { if (t >= l - 120) { arms = 'draw'; y = -0.67; } if (t >= l) { arms = 'loose'; y = t < l + 80 ? 1 : 0.67; since = l; } if (l !== looses.at(-1) && t >= l + 120) { arms = 'nock'; y = 0.33; } } } const dy = Math.round(bob(t) + y);
  return { arms, y, head: y * 0.5, fx: (o) => { if (arms === 'nock' || arms === 'draw') { string(o, 0, arms === 'draw' ? 25 : 29, false, dy); arrow(o, 23, (arms === 'draw' ? 38 : 42) + dy, 0, 1, 0, 12); } if (arms === 'loose') string(o, 0, 31 + (t - since < 40 ? 1 : 0), false, dy); for (const l of looses) { const f = (t - l) / 40; if (f >= 0 && f < 5) arrow(o, 23, 42 + f * 12, 0, 1, 3 + f); } } }; };
const RAIN = Array.from({ length: 13 }, (_, i) => [-14 + ((i * 29) % 75), 50 + rnd(i + 5) * 20, i]);
const rain = (when) => (t) => { const arms = pick(t, [[0, null], [80, 'reach'], [320, 'upNock'], [440, 'upDraw'], [860, 'upLoose'], [1240, null]]), y = pick(t, [[0, 0], [80, 0.67], [320, 1], [440, 2], [860, -1], [960, -0.67], [1160, 0], [1240, 0]]), dy = Math.round(bob(t) + y);
  return { arms, y, fx: (o) => { if (arms === 'upNock' || arms === 'upDraw') { string(o, 0, arms === 'upDraw' ? 12 : 10, true, dy); arrow(o, 23, (arms === 'upDraw' ? -8 : -11) + dy, 0, -1, 0, 14); if (t > 600) for (const [i, j] of Math.floor(t / 80) % 2 ? [[-3, 0], [3, 0], [0, -3]] : [[-2, -1], [2, -1], [0, -2], [-4, 2], [4, 2]]) o.dot(23 + i, -8 + dy + j, 'W'); }
    if (arms === 'upLoose') { string(o, 0, 9, true, dy); const f = (t - 860) / 40; if (f < 4) arrow(o, 23, -12 - f * 9, 0, -1, 6 + f * 2); }
    for (const [x, floor, i] of RAIN) { const hit = when(i, x), a = t - hit; if (a < -420 || a > 440) continue;
      if (a < 0) { const w = 1 - clamp(-a / 420); for (const s of [-1, 1]) { o.dot(x + s * (7 - 4 * w), floor, 'm'); o.dot(x + s * (6 - 4 * w), floor, 't'); o.dot(x + s * (4 - 3 * w), floor + 1, 'm'); o.dot(x + s * (4 - 3 * w), floor - 1, 'm'); } if (a >= (Math.abs(x - 23) < 24 ? -80 : -160)) arrow(o, x, floor + (a / 40) * 13, 0, 1, 9); }
      else if (a < 320) { arrow(o, x, floor, 0, 1, 0, a < 240 ? 9 : 6); if (a < 160) { const r = 3 + a / 25; for (const w of [0.2, 1, 2.1, 2.9, 3.6, 5.8]) o.dot(x + Math.cos(w) * r, floor + Math.sin(w) * r * 0.45 - (a < 80 ? 1 : 0), a < 80 ? 'W' : 't'); } }
      else for (const k of [2, 5]) o.dot(x, floor - k - (a - 320) / 40, 'm'); } } }; };
const archer = rig('archer', { reach: archerBody(ARCHER.reach, null, 'side'), nock: archerBody(ARCHER.pull, ARCHER.hold, 'front'), draw: archerBody(ARCHER.pull, ARCHER.hold, 'front'), loose: (own) => archerBody(null, ARCHER.hold, 'front')(own), upNock: archerBody(ARCHER.upPull, ARCHER.upBow, 'up'), upDraw: archerBody(ARCHER.upPull, ARCHER.upBow, 'up'), upLoose: archerBody(null, ARCHER.upBow, 'up') },
  { attack: [800, quickShot([280], 620)], attack_2: [1050, quickShot([260, 520], 860)], power_shot: [1500, shot([[0]])], power_shot_2: [1500, shot([[-0.45], [0], [0.45]])], arrow_rain: [2900, rain((i) => 1420 + i * 75)], arrow_rain_2: [2900, rain((i, x) => 1420 + (x + 14) * 13)] });

// ================= MAGICIAN =================
const mageBody = (left, right, lift = 0) => (own) => { const head = own.find((l) => l[0] === 4 && l[1] === 1), staff = own.find((l) => l[0] === 8 && l[1] === 9), L = own.find((l) => l[0] === 7 && l[1] === 23), Rr = own.find((l) => l !== L && l[1] === 23 && l[2].length === L[2].length), fire = own.find((l) => l[1] === 20 && l[0] === 34), rest = without(own, head, staff, L, Rr, fire), mantle = rest.pop(); return [...rest, move(staff, 0, lift), move(head, 0, lift), left || L, right || Rr, mantle]; };
const staffFire = (o, t, lift, dy, big = 0) => flame(o, 9, 4 + lift + dy, 5 + big, 3 + big * 0.6, Math.floor(t / 80));
const HAND_UP = [36, 9], HAND_FRONT = [33, 33];
const fireball = (many) => (t) => { const last = many ? 1100 : 760, arms = pick(t, [[0, null], [100, 'up'], [760, 'front'], ...(many ? [[850, 'up'], [930, 'front'], [1020, 'up'], [1100, 'front']] : []), [last + 380, null]]), y = pick(t, [[0, 0], [100, -0.67], [300, -1], [760, 2], ...(many ? [[850, 0], [930, 2], [1020, 0], [1100, 2]] : []), [last + 120, 1.33], [last + 260, 0.67], [last + 380, 0]]), dy = Math.round(bob(t) + y), k = Math.floor(t / 80);
  return { arms, y, fx: (o) => { if (!arms) return; staffFire(o, t, 0, dy); const grow = clamp((t - 140) / 460), left = many ? (t < 760 ? 3 : t < 930 ? 2 : t < 1100 ? 1 : 0) : t < 760 ? 1 : 0;
    if (arms === 'up') { if (many) for (let i = 0; i < left; i++) { const a = t / 260 + (i * Math.PI * 2) / 3; if (grow > i * 0.3) ball(o, HAND_UP[0] + Math.cos(a) * 7 * grow, HAND_UP[1] - 7 + dy + Math.sin(a) * 4 * grow, 1.4 + 1.6 * clamp(grow * 1.6 - i * 0.3), k); } else { ball(o, HAND_UP[0], HAND_UP[1] - 3 - 5 * grow + dy, 1.5 + 5 * grow, k); for (let i = 0; i < 7; i++) { const u = (t / 520 + i / 7) % 1, a = i * 2.4 + u * 1.5, r = 17 * (1 - u) + 4; if (grow > 0.15 && grow < 1) o.dot(HAND_UP[0] + Math.cos(a) * r, HAND_UP[1] - 7 + dy + Math.sin(a) * r, u > 0.6 ? 'f' : 'F'); } } }
    for (const [i, [t0, dx]] of (many ? [[760, -0.5], [930, 0.35], [1100, -0.05]] : [[760, -0.12]]).entries()) { const f = (t - t0) / 40; if (f >= 0 && f < 6) ball(o, HAND_FRONT[0] + dx * f * 9, HAND_FRONT[1] + 3 + f * 8, many ? 3.2 : 6.3, k + i, dx, 1); } } }; };
// NORMAL HIT: a small flick of fire out of the open hand; the second version comes off the staff, which he dips a little
const flick = (staff) => (t) => { const hit = 240, arms = pick(t, [[0, null], [100, staff ? 'raise' : 'up'], [hit, staff ? 'slam' : 'front'], [560, null]]), y = pick(t, [[0, 0], [100, -0.67], [hit, 1], [380, 0.67], [560, 0]]), dy = Math.round(bob(t) + y), k = Math.floor(t / 80), f = (t - hit) / 40;
  return { arms, y, fx: (o) => { if (!arms) return; staffFire(o, t, staff ? (arms === 'raise' ? -8 : 1) : 0, dy, staff && t < hit ? 3 : 0); if (!staff && arms === 'up') ball(o, HAND_UP[0], HAND_UP[1] - 5 + dy, 2, k); if (f >= 0 && f < 6) { if (staff) ball(o, 6 - f * 1.5, 8 + dy + f * 11, 2.6, k, -0.14, 1); else ball(o, HAND_FRONT[0] - f * 0.8, HAND_FRONT[1] + 3 + f * 9, 2.6, k, -0.1, 1); } } }; };
const FLOOR = [23, 67];
const circle = (o, r, share, c, spin = 0) => { for (let a = 0; a < 360 * share; a += 1.2) { const w = ((a + spin - 90) * Math.PI) / 180; o.dot(FLOOR[0] + Math.cos(w) * r, FLOOR[1] + Math.sin(w) * r * 0.42, c); } };
const signs = (o, r, spin, c) => { for (let i = 0; i < 6; i++) { const w = (i / 6) * Math.PI * 2 + spin, x = FLOOR[0] + Math.cos(w) * r, y = FLOOR[1] + Math.sin(w) * r * 0.42; for (const [a, b] of [[0, 0], [-1, -1], [1, -1], [0, 1], [-1, 1], [1, 1]]) o.dot(x + a, y + b, c); } };
const fireCircle = (closing) => (t) => { const arms = pick(t, [[0, null], [120, 'raise'], [980, 'slam'], [closing ? 2350 : 2150, null]]), y = pick(t, [[0, 0], [120, -0.67], [400, -1.33], [900, -2], [980, 2], [1100, 1.67], [1700, 1], [closing ? 2350 : 2150, 0]]), dy = Math.round(bob(t) + y), k = Math.floor(t / 80);
  return { arms, y, fx: (o) => { if (arms) staffFire(o, t, arms === 'raise' ? -8 : 1, dy, arms === 'raise' ? clamp((t - 200) / 700) * 5 : 2); const R = 32, drawn = clamp((t - 320) / 560), end = closing ? 2500 : 2350;
    if (t > 320 && t < end) { const c = t > 980 ? 'f' : 'F'; circle(o, R, drawn, c); if (drawn >= 1) { circle(o, R - 6, 1, 'z'); signs(o, R - 3, 0.3, t > 980 ? 'H' : 'F'); } }
    if (t >= 980) { const items = [], a = t - 980; if (!closing) { for (let i = 0; i < 14; i++) { const w = (i / 14) * Math.PI * 2 - Math.PI / 2, born = Math.min(i, 14 - i) * 55, u = clamp((a - born) / 140) * (1 - clamp((a - 900 - rnd(i) * 250) / 260)); if (u > 0.05) items.push([FLOOR[0] + Math.cos(w) * R, FLOOR[1] + Math.sin(w) * R * 0.42, (15 + rnd(i + 3) * 6) * u, 6 * u + 1, i]); }
        const c = clamp((a - 420) / 160) * (1 - clamp((a - 950) / 280)); if (c > 0.05) for (const [x, yy, h] of [[-13, 0, 17], [12, 1, 18], [0, 4, 24]]) items.push([FLOOR[0] + x, FLOOR[1] + yy, h * c, 9 * c + 1, x + 20]); }
      else { const r = R * (1 - clamp(a / 760) ** 1.4), alive = a < 760; if (alive) for (let i = 0; i < 11; i++) { const w = (i / 11) * Math.PI * 2 + a / 520; items.push([FLOOR[0] + Math.cos(w) * r, FLOOR[1] + Math.sin(w) * r * 0.42, 11 * clamp(a / 120) + rnd(i) * 4, 6, i]); } else { const c = clamp((a - 760) / 100) * (1 - clamp((a - 1120) / 260)); if (c > 0.05) for (const [x, yy, h, w] of [[-9, 0, 22, 9], [9, 0, 24, 9], [0, 3, 40, 14]]) items.push([FLOOR[0] + x, FLOOR[1] + yy, h * c, w * c + 1, x + 20]); if (a < 1100) { const q = (a - 760) / 340; circle(o, 6 + q * 30, 1, q < 0.5 ? 'H' : 'F'); } } }
      items.sort((p, q) => p[1] - q[1]).forEach(([x, yy, h, w, i]) => flame(o, x, yy, h, w, k + i * 1.3)); } } }; };
const RAISED = move(flip(MAGE.up), -1, 0);
const mage = rig('mage', { up: mageBody(null, MAGE.up), front: mageBody(null, MAGE.front), raise: mageBody(RAISED, null, -8), slam: mageBody(null, null, 1) },
  { attack: [750, flick(false)], attack_2: [750, flick(true)], fireball: [1500, fireball(false)], fireball_2: [1800, fireball(true)], fire_circle: [2900, fireCircle(false)], fire_circle_2: [3000, fireCircle(true)] });

// ================= ROGUE =================
const isArm = (l) => l[1] === 21 && l[2].length === 11, isKnife = (l) => l[1] === 29 && l[2].length === 9;
const rogueArm = (own, pose, right) => { const arms = own.filter(isArm), knives = own.filter(isKnife), a = arms[0], n = knives[0], put = right ? flip : (l) => l; if (pose === 'up') return [put([1, 3, [...n[2]].reverse()]), put(ROGUE.up)]; if (pose === 'cross') return [put(ROGUE.cross), put([22, 30, flip(n)[2]])]; return [arms[right ? 1 : 0], knives[right ? 1 : 0]]; };
const rogueBody = (left, right) => (own) => { const scarf = own.at(-1), rest = own.filter((l) => !isArm(l) && !isKnife(l) && l !== scarf); return [...rest, ...rogueArm(own, left, false), ...rogueArm(own, right, true), scarf]; };
const rogueBodies = Object.fromEntries(['down', 'up', 'cross'].flatMap((l) => ['down', 'up', 'cross'].map((r) => [l + '_' + r, rogueBody(l, r)])));
const CUT_R = (o, age, y = 0) => cut(o, 25, 24 + y, 23, 20, -75, 165, 12, age), CUT_L = (o, age, y = 0) => cut(o, 21, 24 + y, 23, 20, 255, 15, -12, age);
// both knives at once: arms crossed in front of him first, then torn open (never both arms up: that looks like cheering)
const OPEN_R = (o, age) => cut(o, 28, 23, 21, 21, 95, -65, 0, age, 1), OPEN_L = (o, age) => cut(o, 18, 23, 21, 21, 85, 245, 0, age, 1);
const aged = (a) => (a < 0 || a >= 200 ? -1 : a < 80 ? 0 : a < 130 ? 1 : 2), slashes = (t, list) => (o) => { for (const [t0, f] of list) { const age = aged(t - t0); if (age >= 0) f(o, age); } };
// NORMAL HIT: one knife, one small cut in front of him; the second version is a backhand, from the middle out to the side
const oneCut = (back) => (t) => ({ arms: pick(t, [[0, null], [70, back ? 'cross_down' : 'down_up'], [220, back ? 'down_down' : 'down_cross'], [480, null]]), y: pick(t, [[0, 0], [70, back ? 0.67 : -0.67], [220, back ? -0.67 : 1.33], [340, back ? -0.33 : 0.67], [480, 0]]), fx: slashes(t, [[220, back ? (o, age) => cut(o, 18, 24, 17, 15, 80, 215, 0, age, 1) : (o, age) => cut(o, 25, 26, 17, 14, -50, 130, 12, age, 1)]]) });
const doubleCut = (t) => ({ arms: pick(t, [[0, null], [90, 'down_up'], [320, 'up_cross'], [560, 'cross_cross'], [820, 'cross_down'], [920, null]]), y: pick(t, [[0, 0], [90, -1], [320, 2], [440, 0.67], [560, 3], [700, 2], [820, 1], [920, 0]]), fx: slashes(t, [[320, CUT_R], [560, CUT_L]]) });
const crossCut = (t) => ({ arms: pick(t, [[0, null], [90, 'cross_cross'], [480, 'down_down'], [860, null]]), y: pick(t, [[0, 0], [90, 1], [300, 2], [480, -1], [640, -0.67], [760, -0.33], [860, 0]]), fx: slashes(t, [[480, OPEN_R], [480, OPEN_L]]) });
// strikes out of the smoke: he falls apart into smoke, comes out of it somewhere else, cuts, and is gone again. stops = [when, [x, y], arms before, arms after, cuts]
const smokeStrike = (stops, home) => (t) => { const out = (t0) => ({ form: Math.max(0, FORM - Math.floor((t - t0) / 30)), cloud: 5 + (t - t0) / 45 }), into = (t0) => ({ form: Math.min(FORM, Math.floor((t - t0 - 60) / 25) + 1) * (t > t0 + 60 ? 1 : 0), cloud: 6 + (t - t0) / 45 });
  if (t < 160) return { arms: t > 60 ? 'cross_cross' : null, y: t > 60 ? 1.67 : 0 }; let from = 160, place = [0, 0];
  for (const [when, spot, before, after, cuts, stay] of stops) { if (t < when) return { ...out(from), at: place }; if (t < when + 340) return { ...into(when), at: spot }; const hit = when + 460; if (t < hit + stay) return { arms: t < hit ? before : after, y: t < hit ? -1 : t < hit + 120 ? 3 : 1.67, at: spot, cloud: 6 + (t - when) / 45, fx: slashes(t, cuts.map((c) => [hit, c])) }; from = hit + stay; place = spot; }
  if (t < home) return { ...out(from), at: place }; if (t < home + 340) return into(home); return { cloud: 6 + (t - home) / 45 }; };
const rogue = rig('rogue', rogueBodies, { attack: [650, oneCut(false)], attack_2: [650, oneCut(true)], double_cut: [1200, doubleCut], double_cut_2: [1150, crossCut],
  smoke_strike: [2700, smokeStrike([[800, [0, 27], 'cross_cross', 'down_down', [OPEN_R, OPEN_L], 320]], 2050)],
  smoke_strike_2: [4300, smokeStrike([[700, [-22, 18], 'down_up', 'down_cross', [CUT_R], 240], [1800, [20, 22], 'up_down', 'cross_down', [CUT_L], 240], [2850, [0, 30], 'cross_cross', 'down_down', [OPEN_R, OPEN_L], 300]], 3850)] });

const text = { archer: ['His archer', 'Attack = normal hit, one arrow (2 = two quick ones). Power Shot = one glowing arrow (2 = three at once). Arrow Rain = arrows fall all over, Arrow Rain 2 = they sweep from left to right.'], mage: ['His magician', 'Attack = normal hit, a flick of fire from the hand (2 = from the staff). Fireball = one big one (2 = three small). Fire Circle = the ring burns, Fire Circle 2 = the ring closes in and bursts.'], rogue: ['His rogue', 'Attack = normal hit, one cut (2 = a backhand). Double Cut = two quick cuts (2 = both knives at once). Smoke Strike = vanishes and strikes in front, Smoke Strike 2 = three times.'] };
for (const [id, k] of Object.entries({ archer, mage, rogue })) { console.log(id, Object.entries(k.parts).map(([n, p]) => `${n} ${p.w}x${p.h} ${1 + p.frames.length}`).join(' | ')); fs.writeFileSync(`docs/proposals/art-redraw/first-hero/party-${id}.json`, JSON.stringify({ id: 'first_hero_' + id, name: text[id][0], boss: true, below: 44, note: text[id][1] + ' Stunned = he sinks and his head rolls. Death = drops his weapon, turns to smoke from the feet up (2 = crumbles away, his eyes go out last).', height: 33, bodyWidth: 26, ...k })); }
