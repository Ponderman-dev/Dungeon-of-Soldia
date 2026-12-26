// PHASE 2 of the First Hero: HE SUMMONS HIS PARTY (user: 'go ahead with the summon animation, make them float'). One scene with all four, for the review page:
// the ends of his capes catch fire one after the other, for each a small flame shows on the floor (no light flying from the cape: 'i dont like the blu light from his cape'), black smoke gathers there and one of his party forms out of it from the hood down;
// all their eyes light up at the same moment. They float: legs fade out, body rises and sinks slowly, head a bit later, loose cloth waves.
// Usage: node scripts/art/boss-draw/first-hero-anims.mjs && node scripts/art/boss-draw/first-hero-summon.mjs -> docs/proposals/art-redraw/first-hero/summon.json
import fs from 'node:fs';
import { member } from './first-hero-party-rig.mjs';

// ---- THE SCENE: he stands behind, his party in front of him
const HERO = [0, -34], SPOT = { archer: [-45, -2, 0], rogue: [45, -2, 0.36], mage: [0, 7, 0.68] };
const him = JSON.parse(fs.readFileSync('docs/proposals/art-redraw/first-hero/anims.json'));
const value = (keys, t) => { let v = 0; for (const k of keys || []) if (k.t <= t) v = k.v; return v; };
const people = Object.fromEntries(Object.keys(SPOT).map((id) => [id, member(id)]));
const parts = {}, clips = {};
for (const [n, p] of Object.entries(him.parts)) parts['him_' + n] = { ...p, x: p.x + HERO[0], y: p.y + HERO[1] };
for (const id of Object.keys(SPOT)) { for (const [n, p] of Object.entries(people[id].parts)) parts[id + '_' + n] = { ...p, x: p.x + SPOT[id][0], y: p.y + SPOT[id][1] }; }
function scene(length, heroClip, runes, eyesAt) { // runes = when each rune is lit; WAIT later its sign is on the floor
  const tracks = {}, put = (name, t, x, y, f) => { const T = (tracks[name] ||= { x: [], y: [], frame: [] }); for (const [k, v] of [['x', x], ['y', y], ['frame', f]]) { if (!T[k].length || T[k].at(-1).v !== v) T[k].push({ t, v, ease: 'hold' }); } }, WAIT = 180;
  for (let t = 0; t <= length; t += 20) { const h = him.anims[heroClip], ht = t % h.length; for (const n of Object.keys(him.parts)) { const T = h.tracks[n] || {}; put('him_' + n, t, value(T.x, ht), value(T.y, ht), value(T.frame, ht)); }
    if (t % 40) continue;
    for (const id of Object.keys(SPOT)) { const s = runes?.[id]; for (const [n, [x, y, f]] of Object.entries(people[id].at(t, SPOT[id][2], runes ? s + WAIT : undefined, runes ? eyesAt : undefined))) put(`${id}_${n}`, t, x, y, f); } }
  return { length, tracks }; }
clips.idle = scene(9600, 'idle_embers');
clips.summon = scene(him.anims.summon.length, 'summon', { archer: 760, rogue: 1360, mage: 1960 }, 4200);
// only the pictures these clips use, cut to what is drawn (his other moves are not needed here)
for (const [n, p] of Object.entries(parts)) { const used = [...new Set([0, ...Object.values(clips).flatMap((c) => (c.tracks[n]?.frame || []).map((k) => k.v))])].sort((a, b) => a - b), pics = used.map((f) => (f ? p.frames[f - 1] : p.art.rows)); let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (const rows of pics) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } }));
  if (x1 < 0) { delete parts[n]; for (const c of Object.values(clips)) delete c.tracks[n]; continue; }
  const cut = pics.map((rows) => rows.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1))); parts[n] = { x: p.x + (x0 + x1 + 1 - p.w) / 2, y: p.y + (y0 + y1 + 1 - p.h) / 2, w: x1 - x0 + 1, h: y1 - y0 + 1, art: { ...p.art, rows: cut[0] }, frames: cut.slice(1) };
  for (const c of Object.values(clips)) for (const k of c.tracks[n]?.frame || []) k.v = used.indexOf(k.v); }
fs.writeFileSync('docs/proposals/art-redraw/first-hero/summon.json', JSON.stringify({ id: 'first_hero_summon', name: 'He summons his party', boss: true, solo: true, below: 12, note: 'Phase 2. Idle = all four together, his party floating. Summon = one cape end catches fire, one friend rises. (picked by the user)', height: 80, bodyWidth: 120, parts, anims: clips }));
