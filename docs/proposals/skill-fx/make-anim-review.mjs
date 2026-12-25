// ANIMATION REVIEW (session 78): EVERY character that has animation clips in the game (heroes, bosses, enemies, minions),
// one card each: the sprite PLAYING its clips at battle size (a button per clip, slow motion), the Knight for scale, and
// the user's verdict + note (db collection `anims1`: doc per card id { verdict 'good'/'change', text }, doc `general`).
// Published over the review page (CLAUDE.md: reuse it; the page declares `db`, omit capabilities on republish).
// Usage: node docs/proposals/skill-fx/make-anim-review.mjs <out.html>      env COLLECTION = where the notes go
import fs from 'node:fs';
import zlib from 'node:zlib';
import { CLIPS } from '../../../src/systems/animClips.js';
import { RULES as BATCH3 } from '../../../scripts/art/add-enemies-batch3.mjs';

const out = process.argv[2];
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f + '.json', 'utf8'));
const E = read('enemies'), M = read('minions'), heroes = read('heroes'), skills = read('skills'), combat = read('combat');

// How big one art pixel is drawn in battle (= src/systems/drawZoom.js; fodder is drawn one size finer).
const fodderScale = JSON.stringify(combat).match(/"drawScale":(\d)\}\},"elites"/)?.[1]; // the fodder tier's pixel size
const zoomOf = (d) => {
  const base = d.drawScale ?? (d.tier === 'fodder' ? Number(fodderScale || 2) : 3);
  const zoom = d.artScale ? Math.max(2, Math.round(base * d.artScale)) : base;
  return d.minZoom ? Math.max(d.minZoom, zoom) : zoom;
};
const title = (s) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const CLIP_LABEL = Object.fromEntries(CLIPS.map((c) => [c.id, c.label]));
const LOOPS = CLIPS.filter((c) => c.loop).map((c) => c.id);
// A clip's button text: the standard clips by name, a boss / enemy move by the move's own name.
function clipLabel(id, d, hero) {
  if (/_2$/.test(id) && d.anims[id.slice(0, -2)]) return clipLabel(id.slice(0, -2), d, hero) + ' 2';
  if (hero && (id === 'skillAttack' || id === 'skillSupport')) {
    const sk = skills[(hero.skills || {})[id === 'skillAttack' ? 'attack' : 'support']];
    return sk ? sk.name : CLIP_LABEL[id];
  }
  const m = id.match(/^(windup|release)_(.+)$/);
  if (!m) return CLIP_LABEL[id] || title(id);
  const ab = (d.abilities || []).find((a) => a.id === m[2]);
  return (ab ? ab.name : title(m[2])) + (m[1] === 'windup' ? ' (wind-up)' : '');
}
// ALT=<file.json> { <id>: anims }: a second version of the same moves, played under the first one by the same buttons (A / B).
const ALT = process.env.ALT ? JSON.parse(fs.readFileSync(process.env.ALT, 'utf8')) : {};
const card = (id, group, d, extra = {}) => ({
  id: group + '_' + id + (ALT[id] ? '_ab' : ''), name: d.name, group, zoom: zoomOf(d), hover: d.flying ? d.hover || 30 : 0, below: d.below || 0, head: d.head || 0, solo: !!d.solo, alpha: d.alpha || 1,
  parts: d.parts, anims: d.anims, alt: ALT[id], clips: Object.keys(d.anims).map((c) => [c, clipLabel(c, d, extra.hero)]), note: extra.note || '',
});

const cards = [], missing = [];
for (const h of heroes) cards.push(card(h.id, 'hero', h, { hero: h }));
for (const [id, d] of Object.entries(E)) {
  if (!d || !d.parts) continue;
  if (!d.anims) { missing.push(d.name); continue; }
  const group = d.boss ? 'boss' : BATCH3[id] ? 'new' : d.minZoom ? 'redraw' : 'enemy';
  cards.push(card(id, group, d, { note: group === 'new' ? 'New enemy: placeholder art for now, so these moves are borrowed.' : group === 'redraw' ? 'Redrawn at true 3x pixels, old moves converted.' : '' }));
}
for (const [id, d] of Object.entries(M)) if (d && d.parts && d.anims) cards.push(card(id, 'minion', d));
// NEW DESIGNS (batch-3 art, round 5): docs/proposals/art-redraw/batch3-v5/<id>.json = 3 hand-drawn options per new
// enemy (scripts/art/batch3-draw/hand.mjs). One card each, FIRST on the page: the Knight, the older enemies of the same
// kind (blue names) and the options A / B / C side by side at battle size; the user picks one (verdict 'pickA'...).
const PEERS = { rimeArcher: ['skeletonArcher', 'goblinArcher'], bogHag: ['shaman', 'cultist'], coilCrawler: ['beetle'],
  abyssSpawn: ['slime'], abyssMite: ['slime'], wyvernWhelp: ['bat'], voidEye: ['ghost'], fallenPaladin: ['shieldbearer'], stormCaller: ['shaman'],
  doomHerald: ['cultist'], frostRevenant: ['ice_knight'], pitFiend: ['orcBrute'], glassWeaver: ['spider'], stormWyvern: ['hound'], soulLeech: ['bat'] };
// (All 15 are picked and in the game: the options show only with OPTIONS_DIR=docs/proposals/art-redraw/batch3-v5/)
const OPT_DIR = process.env.OPTIONS_DIR || '';
const slimPeer = (id) => ({ name: E[id].name, zoom: zoomOf(E[id]), parts: E[id].parts, idle: E[id].anims.idle, alpha: E[id].alpha || 1 });
const designs = !fs.existsSync(OPT_DIR) ? [] : Object.keys(BATCH3).filter((id) => fs.existsSync(OPT_DIR + id + '.json')).map((id) => {
  const o = JSON.parse(fs.readFileSync(OPT_DIR + id + '.json', 'utf8'));
  return { id: 'design_' + id, name: o.name, stack: false, group: 'design', floors: BATCH3[id].from ? 'floor ' + BATCH3[id].from + '+' : '', zoom: o.zoom || 3,
    peers: (PEERS[id] || []).filter((x) => E[x]).map(slimPeer), options: o.options };
});
// BIG looks (a boss): LOOKS=<file.json> { id, name, zoom, options }: each option in a row of its own, under the character as it is now (a boss not in the game yet: under Sela, for size and style).
// An option with `film: { ms, pics: [parts, ...] }` is played on repeat instead of standing still; `note` = the id its notes are saved under.
// The file may hold a LIST of these (one card each); `per` = options side by side, `bare` = only the options (no Knight, no 'Now').
if (process.env.LOOKS) for (const o of [JSON.parse(fs.readFileSync(process.env.LOOKS, 'utf8'))].flat().reverse()) { designs.unshift({ id: 'design_' + (o.note || o.id), name: o.name, group: 'design', floors: '', zoom: o.zoom || 3, stack: true, per: o.per || 1, bare: !!o.bare, verdict: !!o.verdict, peers: o.peers ? o.peers : E[o.id] ? [{ name: 'Now', zoom: zoomOf(E[o.id]), parts: E[o.id].parts, alpha: 1 }] : ['sela'].map((q) => ({ name: E[q].name.split(' ')[0], zoom: zoomOf(E[q]), parts: E[q].parts, alpha: 1 })), options: o.options }); }
// EXTRA=<file.json>[,...] { id, name, parts, anims, note }: a character that is not in the game data yet (kraken-anims.mjs).
for (const f of (process.env.EXTRA || '').split(',').filter(Boolean)) { const d = JSON.parse(fs.readFileSync(f, 'utf8')); cards.push({ ...card(d.id, 'boss', d), group: 'latest', note: d.note || '', was: d.was && { zoom: zoomOf(d.was), parts: d.was.parts, anims: d.was.anims } }); } // `was` = the old look, playing the same move beside the new one
// LATEST: what was just built, first on the page in its own tab (its notes stay under the same id).
const LATEST = { boss_vharox: 'New art and new moves. Buttons ending in 2 are second versions: in a fight he takes turns between the two. "Sky" = he takes off, "Lightning" = he calls a bolt down while he is up there.' };
for (const c of cards) if (LATEST[c.id]) Object.assign(c, { group: 'latest', note: LATEST[c.id] });
const GROUPS = [['latest', 'Just built'], ['design', 'New designs'], ['hero', 'Heroes'], ['boss', 'Bosses'], ['enemy', 'Enemies'], ['redraw', '3x redraws'], ['new', 'New enemies'], ['minion', 'Minions']];
const ORDER = GROUPS.map((g) => g[0]);
// ONLY=boss_x,boss_y: just those cards.
if (process.env.ONLY) { const only = process.env.ONLY.split(','); cards.splice(0, cards.length, ...cards.filter((c) => only.includes(c.id))); }
cards.sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group));
const knight = heroes.find((h) => h.id === 'knight');
const data = { designs, cards, groups: GROUPS, loops: LOOPS, knight: { parts: knight.parts, anims: { idle: knight.anims.idle }, alpha: 1 } };

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia: animation review</title>
<meta name="claude:search" content="A review page for every character animation of a pixel-art dungeon game: heroes, bosses, enemies and minions. Each card plays the character's animation clips at battle size and takes a Good or Change verdict with a note.">
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; min-width: 0; }
  body { margin: 0; background: #1b1620; color: #ece3d6; font: 15px/1.45 system-ui, sans-serif; }
  main { max-width: 560px; margin: 0 auto; padding: 16px 12px 60px; }
  h1 { font-size: 26px; line-height: 1.1; margin: 4px 0 6px; color: #f3b49a; }
  p.lead { margin: 0 0 12px; color: #c8bdb0; }
  .bar { position: sticky; top: 0; z-index: 2; background: #1b1620; padding: 8px 0; display: flex; gap: 6px; overflow-x: auto; border-bottom: 2px solid #43344c; margin-bottom: 14px; }
  .bar button { flex: none; white-space: nowrap; }
  .card { background: #2a2230; border: 2px solid #43344c; margin: 0 0 14px; }
  .top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding: 10px 12px 2px; flex-wrap: wrap; }
  .top h2 { margin: 0; font-size: 19px; }
  .grp { color: #f3b49a; font-weight: 600; white-space: nowrap; }
  .stage { background: #5e546a; border-block: 2px solid #43344c; margin-top: 8px; }
  canvas { display: block; width: 100%; image-rendering: pixelated; }
  .clips { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px 0; }
  button { font: inherit; font-size: 14px; color: #ece3d6; background: #4a3a52; border: 2px solid #6a5474; padding: 8px 12px; min-height: 40px; cursor: pointer; }
  button.on { background: #e88a6c; border-color: #f3b49a; color: #241b22; font-weight: 700; }
  button:focus-visible, textarea:focus-visible { outline: 3px solid #ffd27a; outline-offset: 1px; }
  .body { padding: 8px 12px 12px; }
  .note { font-size: 13px; color: #b9ad9f; margin: 0 0 8px; }
  .ideas { margin: 0 0 10px; padding: 0; list-style: none; font-size: 14px; }
  .ideas li { margin: 0 0 6px; }
  .ideas b { color: #ffd27a; }
  .verdict { display: flex; gap: 8px; margin-bottom: 8px; }
  .verdict button { flex: 1; }
  .verdict button.good.on { background: #7fcf8a; border-color: #b4efbb; }
  textarea { width: 100%; min-height: 56px; font: inherit; font-size: 16px; color: #ece3d6; background: #1f1924; border: 2px solid #4a3a52; padding: 8px; resize: vertical; }
  .status { font-size: 12px; color: #a99d90; min-height: 16px; }
  .status.ok { color: #9fe0a6; }
</style></head><body><main>
<h1>Animation review</h1>
<p class="lead">Every character that has animations in the game right now: <b>${cards.length}</b> of them. Each one is drawn at its battle size, with the Knight on the left for scale. Tap a button to play that move, then tap <b>Good</b> or <b>Change</b> and write what is wrong. Notes save by themselves.</p>
<p class="lead">Moves play at their own speed here; in a fight an attack is stretched to fit the hero's attack speed.${missing.length ? ' No animations yet: ' + missing.join(', ') + '.' : ''}</p>
${designs.length ? '<p class="lead"><b>New designs:</b> the new enemies, redesigned from scratch. Each card shows 3 options (<b>A, B, C</b>, gold names) next to the Knight and the older enemies of the same kind (blue names). Tap <b>Pick A / B / C</b> and write what should change.</p>' : ''}
<div class="bar" id="bar"></div>
<div id="list"></div>
<div class="card"><div class="body"><h2 style="margin:0 0 6px;font-size:19px">Anything else?</h2>
<textarea id="general" placeholder="General notes about the animations"></textarea><div class="status" id="st-general"></div></div></div>
</main>
<script>
{
const DATA = ${JSON.stringify(data)};
// ---- clip sampling (= src/systems/animClips.js) ----
function ease(n, p) {
  if (n === 'hold') return 0;
  if (n === 'back') { const c = 1.70158; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2; }
  if (n === 'bounce') { const k = 7.5625, d = 2.75; if (p < 1 / d) return k * p * p; if (p < 2 / d) return k * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return k * (p -= 2.25 / d) * p + 0.9375; return k * (p -= 2.625 / d) * p + 0.984375; }
  return n === 'ease' ? 0.5 - Math.cos(p * Math.PI) / 2 : p;
}
function track(keys, t) {
  if (!keys || !keys.length) return 0;
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t < b.t) return a.v + (b.v - a.v) * ease(a.ease || 'linear', b.t === a.t ? 1 : (t - a.t) / (b.t - a.t)); }
  return keys[keys.length - 1].v;
}
function pose(clip, t) {
  const out = {};
  if (!clip || !clip.tracks) return out;
  for (const [n, tr] of Object.entries(clip.tracks)) out[n] = { x: track(tr.x, t), y: track(tr.y, t), angle: track(tr.angle, t), frame: tr.frame ? Math.round(track(tr.frame, t)) : 0 };
  return out;
}
// ---- drawing a character from its parts ----
function pictures(p) {
  return [p.art.rows, ...(p.frames || [])].map((rows) => { const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const k = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; k.fillStyle = '#' + p.art.palette[parseInt(ch, 36)].slice(2); k.fillRect(x, y, 1, 1); })); return c; });
}
const prepare = (d) => Object.entries(d.parts).map(([name, p]) => ({ name, p, pics: pictures(p), ax: (p.anchor || [p.w / 2, p.h / 2])[0], ay: (p.anchor || [p.w / 2, p.h / 2])[1] }));
function drawChar(k, parts, alpha, s, fx, fy, ps) {
  k.save(); k.globalAlpha = alpha;
  for (const q of parts) {
    const o = ps[q.name] || { x: 0, y: 0, angle: 0, frame: 0 };
    const pic = q.pics[o.frame] || q.pics[0];
    const left = q.p.x - pic.width / 2, top = q.p.y - pic.height / 2;
    k.save();
    k.translate(Math.round(fx + (left + q.ax + o.x) * s), Math.round(fy + (top + q.ay + o.y) * s));
    k.rotate((o.angle * Math.PI) / 180);
    const still = !o.angle; // not turned: snap to whole screen pixels so every art pixel is the same size
    k.drawImage(pic, still ? Math.round(-q.ax * s) : -q.ax * s, still ? Math.round(-q.ay * s) : -q.ay * s, pic.width * s, pic.height * s);
    k.restore();
  }
  k.restore();
}
const knightParts = prepare(DATA.knight), knightIdle = DATA.knight.anims.idle;
const GROUP_NAME = Object.fromEntries(DATA.groups);
const live = [], views = {};
let slow = false;
function makeCard(c) {
  const div = document.createElement('div'); div.className = 'card'; div.dataset.group = c.group;
  // room for the sprite: its height at battle zoom + head room for jumps and swings
  let top = 0; for (const p of Object.values(c.parts)) top = Math.min(top, p.y - p.h / 2);
  if (c.head) top = Math.max(top, -c.head); // head = room above his feet when an effect is meant to run off the screen
  const H = Math.max(150, Math.round(-top * c.zoom + c.hover + 70 + (c.below || 0) * c.zoom)); // below = floor under his feet (in character pixels) for moves that go down the screen
  div.innerHTML = '<div class="top"><h2></h2><span class="grp"></span></div><div class="stage"><canvas height="' + (c.alt ? H * 2 : H) + '"></canvas></div><div class="clips"></div>'
    + '<div class="body"><p class="note"></p><div class="verdict">' + (c.alt ? '<button data-v="pickA">Pick A</button><button data-v="pickB">Pick B</button>' : '<button data-v="good" class="good">Good</button><button data-v="change">Change</button>') + '</div>'
    + '<textarea placeholder="What should change? (which move, what looks wrong)"></textarea><div class="status"></div></div>';
  div.querySelector('h2').textContent = c.name;
  div.querySelector('.grp').textContent = GROUP_NAME[c.group];
  const note = div.querySelector('.note'); if (c.note) note.textContent = c.note; else note.remove();
  const state = { c, H, cv: div.querySelector('canvas'), clip: c.anims.idle ? 'idle' : c.clips[0][0], start: performance.now(), seen: false, parts: null };
  const row = div.querySelector('.clips');
  for (const [id, label] of c.clips) {
    const b = document.createElement('button'); b.textContent = label;
    b.addEventListener('click', () => { state.clip = id; state.start = performance.now(); row.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
    if (id === state.clip) b.classList.add('on');
    row.appendChild(b);
  }
  live.push(state); div._state = state;
  const st = div.querySelector('.status'), ta = div.querySelector('textarea');
  const set = (v) => div.querySelectorAll('.verdict button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  div.querySelectorAll('.verdict button').forEach((b) => b.addEventListener('click', () => { notes[c.id] = { ...(notes[c.id] || {}), verdict: b.dataset.v }; set(b.dataset.v); save(c.id, st); if (b.dataset.v === 'change') ta.focus(); }));
  let tm; ta.addEventListener('input', () => { notes[c.id] = { ...(notes[c.id] || {}), text: ta.value }; st.textContent = 'Typing...'; st.className = 'status'; clearTimeout(tm); tm = setTimeout(() => save(c.id, st), 700); });
  views[c.id] = { set, ta };
  return div;
}
// A NEW-DESIGN card: one row of sprites (Knight, older relatives, options) standing on one floor, then the picks.
const rows = [];
const boxOf = (parts, z) => { let x0 = 1e9, x1 = -1e9, y0 = 0, y1 = 0; for (const p of Object.values(parts)) { y1 = Math.max(y1, p.y + p.h / 2); x0 = Math.min(x0, p.x - p.w / 2); x1 = Math.max(x1, p.x + p.w / 2); y0 = Math.min(y0, p.y - p.h / 2); } return { x0, w: (x1 - x0) * z, h: -y0 * z, low: Math.max(0, Math.round(y1 * z - 20)) }; }; // low = extra floor for what hangs below his feet (a long sword)
function makeDesign(c) {
  const div = document.createElement('div'); div.className = 'card'; div.dataset.group = c.group;
  const row = [{ label: 'Knight', col: '#c8bdb0', d: DATA.knight, z: 3, idle: knightIdle }]
    .concat(c.peers.map((p) => ({ label: p.name, col: '#9fc7e0', d: p, z: p.zoom, idle: p.idle })))
    .concat(c.options.map((o) => ({ label: o.label, col: '#ffd27a', d: { parts: o.parts, alpha: 1 }, film: o.film, z: c.zoom })));
  for (const r of row) { r.box = boxOf(r.film ? r.film.pics.flatMap((q) => Object.values(q)) : r.d.parts, r.z); r.slot = Math.max(r.box.w, 46); }
  const first = 1 + c.peers.length, sets = c.stack ? (c.bare ? [] : [row.slice(0, first)]) : [row];
  if (c.stack) for (let i = first; i < row.length; i += c.per || 1) sets.push(row.slice(i, i + (c.per || 1)));
  const sizes = sets.map((set) => ({ row: set, W: set.reduce((n, r) => n + r.slot + 6, 4), low: Math.max(...set.map((r) => r.box.low)) })).map((q) => ({ ...q, H: Math.max(...q.row.map((r) => r.box.h)) + 56 + q.low }));
  div.innerHTML = '<div class="top"><h2></h2><span class="grp"></span></div>' + sizes.map(({ W, H }) => '<div class="stage" style="overflow-x:auto"><canvas height="' + H + '" style="min-width:' + W + 'px"></canvas></div>').join('')
    + '<div class="body"><ul class="ideas"></ul><div class="verdict">' + (c.verdict ? '<button data-v="good">Good</button><button data-v="change">Change</button>' : c.options.map((o) => '<button data-v="pick' + o.label + '">Pick ' + o.label + '</button>').join('')) + '</div>'
    + '<textarea placeholder="What should change? (colours, size, a detail from another option...)"></textarea><div class="status"></div></div>';
  div.querySelector('h2').textContent = c.name;
  div.querySelector('.grp').textContent = c.floors;
  const ul = div.querySelector('.ideas');
  for (const o of c.options) { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = o.label + ' '; li.appendChild(b); li.appendChild(document.createTextNode(o.idea)); ul.appendChild(li); }
  const states = sizes.map((z, i) => ({ ...z, cv: div.querySelectorAll('canvas')[i], seen: false })); rows.push(...states); div._state = { set seen(v) { for (const q of states) q.seen = v; } };
  const st = div.querySelector('.status'), ta = div.querySelector('textarea');
  const set = (v) => div.querySelectorAll('.verdict button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  div.querySelectorAll('.verdict button').forEach((b) => b.addEventListener('click', () => { notes[c.id] = { ...(notes[c.id] || {}), verdict: b.dataset.v }; set(b.dataset.v); save(c.id, st); }));
  let tm; ta.addEventListener('input', () => { notes[c.id] = { ...(notes[c.id] || {}), text: ta.value }; st.textContent = 'Typing...'; st.className = 'status'; clearTimeout(tm); tm = setTimeout(() => save(c.id, st), 700); });
  views[c.id] = { set, ta };
  return div;
}
function drawRows(now) {
  for (const s of rows) {
    if (!s.seen) continue;
    const { cv, row, H } = s;
    const w = Math.max(cv.clientWidth || 360, s.W); if (cv.width !== w) cv.width = w;
    const k = cv.getContext('2d'); k.imageSmoothingEnabled = false; k.clearRect(0, 0, cv.width, H);
    const ground = H - 36 - s.low, gap = (cv.width - row.reduce((n, r) => n + r.slot, 0)) / row.length;
    k.fillStyle = 'rgba(0,0,0,0.25)'; k.fillRect(0, ground, cv.width, 2);
    k.font = 'bold 13px system-ui'; k.textAlign = 'center';
    let x = gap / 2;
    for (const r of row) {
      if (!r.parts) r.parts = prepare(r.d);
      if (r.film) { r.film.ready ||= r.film.pics.map((q) => prepare({ parts: q })); r.parts = r.film.ready[Math.floor(now / r.film.ms / (slow ? 3 : 1)) % r.film.ready.length]; }
      const mid = Math.round(x + r.slot / 2);
      drawChar(k, r.parts, r.d.alpha || 1, r.z, Math.round(mid - r.box.w / 2 - r.box.x0 * r.z), ground, r.idle ? pose(r.idle, now % (r.idle.length || 1000)) : {});
      k.fillStyle = r.col;
      const words = r.label.split(' '), lines = words.length > 1 && k.measureText(r.label).width > r.slot + 8 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : [r.label];
      lines.forEach((t, j) => k.fillText(t, mid, ground + 16 + s.low + j * 14));
      x += r.slot + gap;
    }
  }
}
function frame(now) {
  drawRows(now);
  for (const s of live) {
    if (!s.seen) continue; // only the cards on screen are drawn
    const { c, cv, H } = s;
    if (!s.parts) s.parts = prepare(c);
    const w = cv.clientWidth || 360; if (cv.width !== w) cv.width = w;
    const k = cv.getContext('2d'); k.imageSmoothingEnabled = false; k.clearRect(0, 0, cv.width, cv.height);
    for (const [n, anims] of [c.anims, c.alt].entries()) {
    if (!anims) continue;
    const ground = H - 14 - (c.below || 0) * c.zoom + n * H;
    if (c.alt) { k.fillStyle = '#ffd27a'; k.font = 'bold 15px system-ui'; k.textAlign = 'left'; k.fillText(n ? 'B  blocky' : 'A  smooth (now)', 10, ground - H + 34); }
    k.fillStyle = 'rgba(0,0,0,0.25)'; k.fillRect(0, ground, cv.width, 2);
    const hero = c.group === 'hero';
    if (!hero && !c.solo) drawChar(k, knightParts, 1, 3, 44, ground, pose(knightIdle, now % (knightIdle.length || 1000)));
    const clip = anims[s.clip], len = (clip && clip.length) || 1000;
    let t = (now - s.start) * (slow ? 0.35 : 1);
    t = DATA.loops.includes(s.clip) ? t % len : Math.min(t % (len + 900), len); // one-shot moves: play, hold a moment, again
    const fx = Math.round(cv.width * (hero || c.solo ? 0.5 : c.was ? 0.76 : 0.6)), fy = ground - c.hover;
    if (c.hover) { k.fillStyle = 'rgba(0,0,0,0.3)'; k.beginPath(); k.ellipse(fx, ground - 2, 22, 5, 0, 0, Math.PI * 2); k.fill(); }
    if (c.was) {
      s.was ||= prepare(c.was);
      const ox = Math.round(cv.width * 0.42);
      if (c.hover) { k.fillStyle = 'rgba(0,0,0,0.3)'; k.beginPath(); k.ellipse(ox, ground - 2, 22, 5, 0, 0, Math.PI * 2); k.fill(); }
      drawChar(k, s.was, c.alpha, c.was.zoom, ox, fy, pose(c.was.anims[s.clip], t));
      k.font = 'bold 14px system-ui'; k.textAlign = 'center'; k.fillStyle = '#d8cfe0'; k.fillText('Before', ox, 20); k.fillStyle = '#ffd27a'; k.fillText('New', fx, 20);
    }
    drawChar(k, s.parts, c.alpha, c.zoom, fx, fy, pose(clip, t));
    // a clip can fade the whole screen to white: white = [[time, 0..1], ...]
    const W = (clip && clip.white) || []; for (let i = 1; i < W.length; i++) if (t >= W[i - 1][0] && t <= W[i][0]) { k.fillStyle = 'rgba(255,255,255,' + (W[i - 1][1] + ((W[i][1] - W[i - 1][1]) * (t - W[i - 1][0])) / (W[i][0] - W[i - 1][0] || 1)) + ')'; k.fillRect(0, n * H, cv.width, H); break; }
    }
  }
  requestAnimationFrame(frame);
}
// ---- notes (db) ----
const COL = ${JSON.stringify(process.env.COLLECTION || 'anims1')}, KEY = 'soldia-' + COL;
const notes = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
let db = null;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {} };
async function save(id, st) {
  keep();
  if (!db) { st.textContent = 'Saved on this device only'; st.className = 'status'; return; }
  try {
    const v = notes[id] || {}, ref = db.collection(COL).doc(id);
    if (!v.verdict && !(v.text || '').trim()) await ref.delete(); else await ref.set({ verdict: v.verdict || '', text: v.text || '', updatedAt: new Date().toISOString() });
    st.textContent = 'Saved'; st.className = 'status ok';
  } catch (e) { st.textContent = 'Could not save: ' + (e.message || e); st.className = 'status'; }
}
function paint() {
  for (const [id, v] of Object.entries(views)) { const n = notes[id] || {}; v.set(n.verdict || ''); if (document.activeElement !== v.ta) v.ta.value = n.text || ''; }
  const g = document.getElementById('general'); if (document.activeElement !== g) g.value = (notes.general || {}).text || '';
}
const list = document.getElementById('list'), bar = document.getElementById('bar');
const watch = new IntersectionObserver((es) => { for (const e of es) e.target._state.seen = e.isIntersecting; }, { rootMargin: '200px' });
for (const c of DATA.designs) { const d = makeDesign(c); list.appendChild(d); watch.observe(d); }
for (const c of DATA.cards) { const d = makeCard(c); list.appendChild(d); watch.observe(d); }
// the filter row: one group at a time (or all), and slow motion
const count = (g) => DATA.cards.concat(DATA.designs).filter((c) => g === 'all' || c.group === g).length;
for (const [g, label] of [['all', 'All']].concat(DATA.groups)) {
  if (!count(g) || (g !== 'all' && count(g) === count('all'))) continue; // (one group only: no tab of its own)
  const b = document.createElement('button'); b.textContent = label + ' ' + count(g); if (g === 'all') b.classList.add('on');
  b.addEventListener('click', () => { bar.querySelectorAll('button[data-g]').forEach((x) => x.classList.toggle('on', x === b)); list.querySelectorAll('.card').forEach((d) => { d.style.display = g === 'all' || d.dataset.group === g ? '' : 'none'; }); });
  b.dataset.g = g; bar.appendChild(b);
}
const sb = document.createElement('button'); sb.textContent = 'Slow motion'; sb.setAttribute('aria-pressed', 'false');
sb.addEventListener('click', () => { slow = !slow; sb.classList.toggle('on', slow); sb.setAttribute('aria-pressed', String(slow)); });
bar.appendChild(sb);
if (!DATA.cards.length) bar.style.display = 'none';
const gen = document.getElementById('general'), gst = document.getElementById('st-general');
let gtm; gen.addEventListener('input', () => { notes.general = { text: gen.value }; gst.textContent = 'Typing...'; clearTimeout(gtm); gtm = setTimeout(() => save('general', gst), 700); });
paint();
requestAnimationFrame(frame);
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (db) db.collection(COL).onSnapshot((snap) => { for (const doc of snap.docs) { const v = doc.data() || {}; notes[doc.id] = { verdict: v.verdict || '', text: v.text || '' }; } keep(); paint(); });
})();
}
</script></body></html>
`;
// EMBED=1: writes a SCRIPT instead of a page. The online review page (shared with other reviews) loads it with one line,
// <script src="bosses.js"></script>, and it puts these cards at the top in a box of their own (shadow root: no clashes).
function embed(page) {
  const css = page.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/:root/g, ':host').replace(/\bbody \{/, ':host { display: block;').replace(/main \{[^}]*\}/, 'main { padding: 0 0 24px; } #list { max-width: 640px; }');
  const markup = page.match(/<main>([\s\S]*?)<\/main>/)[0].replace(/<h1>[\s\S]*?(?=<div class="bar")/, `<h1>${process.env.TITLE || 'Just built'}</h1><p class="lead">${process.env.LEAD || 'Tap a button to see that move, then tap Good or Change.'}</p>`);
  const code = page.match(/<script>([\s\S]*)<\/script>/)[1].replace(/document\.(getElementById|activeElement)/g, 'root.$1');
  // the data travels packed (gzip + base64, about a tenth of the size) and is unpacked in the browser
  const packed = code.replace(/const DATA = .*;\n/, () => `const DATA = JSON.parse(await new Response(new Blob([Uint8Array.from(atob('${zlib.gzipSync(JSON.stringify(data), { level: 9 }).toString('base64')}'), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text());\n`);
  return `(async () => {\nconst host = document.createElement('section'), root = host.attachShadow({ mode: 'open' });\nroot.innerHTML = ${JSON.stringify(`<style>${css}</style>${markup}`)};\n(document.querySelector('main') || document.body).prepend(host);\n${packed}\n})();\n`;
}
fs.writeFileSync(out, process.env.EMBED ? embed(html) : html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB,', cards.length, 'cards; no clips:', missing.join(', ') || 'none');
