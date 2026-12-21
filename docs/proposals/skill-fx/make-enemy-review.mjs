// NEW ENEMIES REVIEW (session 77): the batch-3 enemies, one card each: its sprite PLAYING its clips (buttons per clip),
// a Knight for scale, what it does, floors, weak / resists, and the user's verdict + note (db collection `enemies3`:
// doc per enemy id { verdict 'good'/'change', text }, doc `general` { text }). Published over the review page
// (CLAUDE.md: reuse it; the page declares `db`, omit capabilities on republish).
// Usage: node docs/proposals/skill-fx/make-enemy-review.mjs <out.html>
import fs from 'node:fs';
import { RULES } from '../../../scripts/art/add-enemies-batch3.mjs';

const out = process.argv[2];
const root = new URL('../../../', import.meta.url).pathname;
const E = JSON.parse(fs.readFileSync(root + 'src/data/enemies.json', 'utf8'));
const heroes = JSON.parse(fs.readFileSync(root + 'src/data/heroes.json', 'utf8'));
const knight = (Array.isArray(heroes) ? heroes : Object.values(heroes)).find((h) => h && h.id === 'knight');

// What each one does, in plain words (the rules are in add-enemies-batch3.mjs).
const DOES = {
  rimeArcher: 'A frozen skeleton archer. Its ice arrows often Chill (slow) the hero they hit; enough Chill freezes.',
  bogHag: 'Every 7 s she Hexes your STRONGEST hero (highest attack): Weaken, -25% attack for 5 s.',
  coilCrawler: 'A metal centipede with electric bites that can Shock. When it dies it bursts: electric damage + Shock on every hero near it.',
  abyssSpawn: 'Small dark blob (fodder). When it dies it SPLITS into 2 Abyss Mites where it fell.',
  abyssMite: 'The tiny piece an Abyss Spawn splits into. Weak and fast, never splits again.',
  wyvernWhelp: 'A young storm wyvern (fodder, flies). Its bites can Shock.',
  fallenPaladin: 'A strong dark knight (max 1 per fight). Its hits are DARK damage. Every 9 s, Dark Aegis puts a shield on every OTHER enemy.',
  voidEye: 'A floating eye (flies) that shoots dark bolts. Its hits can MARK a hero: every enemy hits that hero harder for 4 s.',
  stormCaller: 'Electric caster. Every 9 s, after a short wind-up, Chain Lightning jumps through 3 heroes and Shocks them.',
  glassWeaver: 'A crystal spider. Its bites can WEB a hero in place for a moment (it can not move or attack). Weak to melee, tough to ice and electric.',
  pitFiend: 'A demon brute (max 1 per fight) with burning fire hits. Every OTHER enemy that dies FEEDS it: +15% attack, up to 5 times. Kill it first!',
  stormWyvern: 'An adult storm wyvern (flies), like a small Vharox. Shocking bites; every 8 s it SWOOPS onto your back-line hero and bites it.',
  soulLeech: 'A blood-red flying leech. Every hit it lands heals the most hurt enemy near it (150% of the damage).',
  doomHerald: 'Every 12 s it puts DOOM on a hero: dark damage over time, then after 6 s the Doom goes off for a big hit. Kill the Herald first and the Doom is lifted.',
  frostRevenant: 'A frozen undead knight (max 1 per fight), ice hits. Every 5 s it chills melee heroes next to it; when it dies it FREEZES the heroes near it.',
};
const ORDER = Object.keys(RULES).sort((a, b) => (RULES[a].from ?? RULES.abyssSpawn.from + 0.5) - (RULES[b].from ?? RULES.abyssSpawn.from + 0.5));
const TYPE = { melee: 'melee', ranged: 'arrows', fire: 'fire', ice: 'ice', electric: 'electric', dark: 'dark', holy: 'holy' };
const slim = (d) => ({ parts: d.parts, anims: d.anims || {}, drawScale: d.drawScale, artScale: d.artScale, hover: d.flying ? d.hover || 30 : 0, alpha: d.alpha || 1 });
// Art OPTIONS (round 1 of the batch-3 art): docs/proposals/art-redraw/batch3-options/<id>.json, picked per enemy.
const optionsOf = (id) => {
  const f = (process.env.OPTIONS_DIR || root + 'docs/proposals/art-redraw/batch3-options') + '/' + id + '.json'; // OPTIONS_DIR: a test folder
  if (!fs.existsSync(f)) return null;
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  return { zoom: o.zoom || 3, list: o.options.map((x) => ({ label: x.label, idea: x.idea || '', parts: x.parts })) };
};
// The older enemies of the same kind (already in the game), shown beside the options at their battle size:
// does the new design look like the same game, or overdone next to them?
const PEERS = {
  rimeArcher: ['skeletonArcher', 'goblinArcher'], bogHag: ['shaman', 'cultist'], coilCrawler: ['worm', 'beetle'],
  abyssSpawn: ['slime', 'mushling'], abyssMite: ['slime', 'swarmling'], wyvernWhelp: ['bat', 'stormSprite'],
  fallenPaladin: ['shieldbearer', 'ice_knight'], voidEye: ['frostWisp', 'shadeWisp'], stormCaller: ['shaman', 'cultist'],
  glassWeaver: ['spider', 'sentinel'], pitFiend: ['orcBrute', 'hound'], stormWyvern: ['orcBrute', 'mimic'],
  soulLeech: ['bat', 'ghost'], doomHerald: ['cultist', 'acolyte'], frostRevenant: ['ice_knight', 'golem'],
};
const peerOf = (id) => ({ name: E[id].name, fodder: E[id].tier === 'fodder', sprite: slim(E[id]) });
// ONLY=id,id: just those cards (a trial round); COLLECTION: where the notes go (a fresh one per round)
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const enemies = ORDER.filter((id) => !ONLY || ONLY.includes(id)).map((id) => {
  const R = RULES[id], d = E[id];
  return {
    id, name: d.name, own: R.art === 'own', look: E[R.look] ? E[R.look].name : R.look,
    floors: R.from === null ? 'from an Abyss Spawn' : `floor ${R.from}+`, max: R.max || 0, tier: d.tier || 'normal',
    hits: TYPE[d.hitType || d.damageType] || d.damageType, weak: d.weak || [], resists: d.resists || [], does: DOES[id] || '', sprite: slim(d),
    options: optionsOf(id), peers: (PEERS[id] || []).filter((p) => E[p]).map(peerOf),
  };
});
// TRIAL3X=<dir>: the "every enemy at true 3x" trial: one card per file, the CURRENT sprite (blue) beside its 3x redraw.
if (process.env.TRIAL3X) {
  enemies.length = 0;
  for (const f of fs.readdirSync(process.env.TRIAL3X).filter((x) => x.endsWith('.json'))) {
    const id = f.replace('.json', ''), d = E[id], o = JSON.parse(fs.readFileSync(process.env.TRIAL3X + '/' + f, 'utf8'));
    const cur = peerOf(id); cur.name = 'Now (' + (d.tier === 'fodder' || d.artScale ? '2x' : '3x') + ')';
    enemies.push({ id: 'true3x_' + id, name: d.name, own: false, look: '', floors: 'now 2x pixels', max: 0, tier: d.tier || 'normal',
      hits: TYPE[d.hitType || d.damageType] || d.damageType, weak: d.weak || [], resists: d.resists || [],
      does: 'Left (blue): how it looks now, with pixels smaller than the Knight\'s. Right (gold): redrawn at true 3x, the same size on screen.',
      sprite: slim(d), options: { zoom: 3, list: process.env.TRIAL3X_SAME ? [{ label: 'Same art at 3x', idea: 'The SAME drawing, not redrawn, just shown with 3x pixels like the Knight: it keeps every detail but is 1.5 times bigger on screen.', parts: d.parts }] : o.options }, peers: [cur] });
  }
}
const data = { knight: slim(knight), enemies };

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia: new enemies review</title>
<meta name="claude:search" content="A review page for the new deep-floor enemies of a pixel-art dungeon game. Each enemy card plays its animations, says what it does and on which floors it appears, and takes a Good or Change verdict with a note. Dark dungeon look with chunky pixel sprites.">
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; min-width: 0; }
  body { margin: 0; background: #1b1620; color: #ece3d6; font: 15px/1.45 system-ui, sans-serif; }
  main { max-width: 560px; margin: 0 auto; padding: 16px 12px 60px; }
  h1 { font-size: 26px; line-height: 1.1; margin: 4px 0 6px; color: #f3b49a; }
  p.lead { margin: 0 0 14px; color: #c8bdb0; }
  .card { background: #2a2230; border: 2px solid #43344c; margin: 0 0 14px; }
  .top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding: 10px 12px 2px; flex-wrap: wrap; }
  .top h2 { margin: 0; font-size: 19px; }
  .floor { color: #f3b49a; font-weight: 600; white-space: nowrap; }
  .stage { background: #3b3540; border-block: 2px solid #43344c; margin-top: 8px; }
  canvas { display: block; width: 100%; image-rendering: pixelated; }
  .clips { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px 0; }
  button { font: inherit; font-size: 14px; color: #ece3d6; background: #4a3a52; border: 2px solid #6a5474; padding: 8px 12px; min-height: 40px; cursor: pointer; }
  button.on { background: #e88a6c; border-color: #f3b49a; color: #241b22; font-weight: 700; }
  button:focus-visible, textarea:focus-visible { outline: 3px solid #ffd27a; outline-offset: 1px; }
  .body { padding: 8px 12px 12px; }
  .does { margin: 4px 0 8px; }
  .facts { display: flex; flex-wrap: wrap; gap: 6px; font-size: 13px; margin-bottom: 10px; }
  .facts span { background: #3a2f40; padding: 3px 8px; }
  .facts b { color: #f3b49a; font-weight: 600; }
  .cmp { font-size: 13px; color: #b9ad9f; margin: 8px 12px 4px; }
  .cmp .k { color: #c8bdb0; } .cmp .old { color: #9fc7e0; font-weight: 600; } .cmp .new { color: #ffd27a; font-weight: 600; }
  .cmpstage { margin-top: 0; }
  .art { font-size: 13px; color: #b9ad9f; margin: 0 0 8px; }
  .art.own { color: #9fe0a6; }
  .verdict { display: flex; gap: 8px; margin-bottom: 8px; }
  .verdict button { flex: 1; }
  .verdict button.good.on { background: #7fcf8a; border-color: #b4efbb; }
  .ideas { margin: 0 0 10px; padding: 0; list-style: none; font-size: 14px; }
  .ideas li { margin: 0 0 4px; }
  .ideas b { color: #ffd27a; }
  textarea { width: 100%; min-height: 64px; font: inherit; font-size: 16px; color: #ece3d6; background: #1f1924; border: 2px solid #4a3a52; padding: 8px; resize: vertical; }
  .status { font-size: 12px; color: #a99d90; min-height: 16px; }
  .status.ok { color: #9fe0a6; }
  @media (prefers-reduced-motion: reduce) { canvas { animation: none; } }
</style></head><body><main>
<h1>New enemies: what do you think?</h1>
${process.env.LEAD || ''}
<p class="lead"><b>Too much or just right?</b> Every card now shows the new enemy <b>next to the older enemies of the same kind</b> (blue names) and the Knight, all at the size they have in battle. If a new one looks much busier, brighter or bigger than its relatives, say so in its note.</p>
<p class="lead"><b>Art round 1: pick a look.</b> Each new enemy has 3 design options, <b>A, B and C</b>, drawn at the size the game will show them, with the Knight on the left for size. Tap <b>Pick A / B / C</b> for the one you like and add a note if something should change (colours, size, a detail from another option...). The picked ones get their animations next. The <b>Storm Wyvern</b> already has its art (now drawn bigger): its card plays its moves, tell me Good or Change. Notes save by themselves.</p>
<div id="list"></div>
<div class="card"><div class="body"><h2 style="margin:0 0 6px;font-size:19px">Anything else?</h2>
<textarea id="general" placeholder="General notes about the new enemies"></textarea><div class="status" id="st-general"></div></div></div>
</main>
<script>
{
const DATA = ${JSON.stringify(data)};
const CLIP_NAMES = { idle: 'Idle', walk: 'Walk', attack: 'Attack', hurt: 'Hurt', stunned: 'Stunned', death: 'Death' };
// ---- clip sampling (= src/systems/animClips.js) ----
const ease = (n, p) => n === 'hold' ? 0 : n === 'ease' ? 0.5 - Math.cos(p * Math.PI) / 2 : n === 'easeIn' ? p * p : n === 'easeOut' ? 1 - (1 - p) * (1 - p) : p;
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
const zoomOf = (d, fodder) => { const base = fodder ? 2 : d.drawScale ?? 3; return d.artScale ? Math.max(2, Math.round(base * d.artScale)) : base; };
function pictures(p) {
  const all = [p.art.rows, ...(p.frames || [])];
  return all.map((rows) => { const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const k = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; k.fillStyle = '#' + p.art.palette[parseInt(ch, 36)].slice(2); k.fillRect(x, y, 1, 1); })); return c; });
}
function prepare(d) { return Object.entries(d.parts).map(([name, p]) => ({ name, p, pics: pictures(p), ax: (p.anchor || [p.w / 2, p.h / 2])[0], ay: (p.anchor || [p.w / 2, p.h / 2])[1] })); }
function drawChar(k, parts, d, s, fx, fy, ps) {
  k.save(); k.globalAlpha = d.alpha;
  for (const q of parts) {
    const o = ps[q.name] || { x: 0, y: 0, angle: 0, frame: 0 };
    const pic = q.pics[o.frame] || q.pics[0];
    const left = q.p.x - pic.width / 2, top = q.p.y - pic.height / 2;
    k.save();
    k.translate(Math.round(fx + (left + q.ax + o.x) * s), Math.round(fy + (top + q.ay + o.y) * s));
    k.rotate((o.angle * Math.PI) / 180);
    const still = !o.angle; // standing still: snap to whole screen pixels so every art pixel is the same size
    k.drawImage(pic, still ? Math.round(-q.ax * s) : -q.ax * s, still ? Math.round(-q.ay * s) : -q.ay * s, pic.width * s, pic.height * s);
    k.restore();
  }
  k.restore();
}
const knightParts = prepare(DATA.knight);
const H = 150;
const cards = [], compares = [];
function makeCard(en) {
  const d = en.sprite, parts = prepare(d), s = zoomOf(d, en.tier === 'fodder');
  const clips = Object.keys(d.anims).filter((c) => c !== 'victory');
  const div = document.createElement('div'); div.className = 'card';
  const tags = [['Floors', en.floors + (en.max ? ', max 1 per fight' : '')], ['Kind', en.tier], ['Hits with', en.hits], ['Weak to', en.weak.join(', ') || 'nothing'], ['Resists', en.resists.join(', ') || 'nothing']];
  const opts = en.options;
  const choices = opts ? opts.list.map((o) => ['pick' + o.label, 'Pick ' + o.label]) : [['good', 'Good'], ['change', 'Change']];
  div.innerHTML = '<div class="top"><h2></h2><span class="floor"></span></div>' + (opts ? '' : '<div class="stage"><canvas height="' + H + '"></canvas></div><div class="clips"></div>')
    + '<p class="cmp">Side by side at battle size: <span class="k">Knight</span> · <span class="old">already in the game</span> · <span class="new">new</span></p><div class="stage cmpstage"><canvas class="cmpc"></canvas></div>'
    + '<div class="body"><p class="does"></p><div class="facts"></div><p class="art"></p><ul class="ideas"></ul>'
    + '<div class="verdict">' + choices.map(([v, t]) => '<button data-v="' + v + '" class="' + (v === 'good' ? 'good' : '') + '">' + t + '</button>').join('') + '</div>'
    + '<textarea placeholder="What should change? (look, size, moves, what it does, floors)"></textarea><div class="status"></div></div>';
  div.querySelector('h2').textContent = en.name;
  div.querySelector('.floor').textContent = en.floors;
  div.querySelector('.does').textContent = en.does;
  div.querySelector('.facts').innerHTML = tags.map(() => '<span><b></b> <i></i></span>').join('');
  div.querySelectorAll('.facts span').forEach((sp, i) => { sp.querySelector('b').textContent = tags[i][0]; sp.querySelector('i').textContent = tags[i][1]; sp.querySelector('i').style.fontStyle = 'normal'; });
  const art = div.querySelector('.art');
  art.textContent = opts ? 'Design options (still pictures; the picked one gets animations):' : en.own ? 'Own art (new drawing + animations)' : en.id === 'abyssMite' ? 'Gets a small version of the Abyss Spawn look you pick.' : 'Placeholder art: a recoloured ' + en.look;
  if (en.own) art.classList.add('own');
  if (opts) div.querySelector('.ideas').innerHTML = opts.list.map(() => '<li><b></b> <span></span></li>').join('');
  if (opts) div.querySelectorAll('.ideas li').forEach((li, i) => { li.querySelector('b').textContent = opts.list[i].label; li.querySelector('span').textContent = opts.list[i].idea; });
  const cv = div.querySelector('canvas:not(.cmpc)');
  // the comparison row: Knight, the older relatives, then the new look(s), all at battle zoom, standing on one floor
  const row0 = [{ label: 'Knight', kind: 'k', parts: knightParts, d: DATA.knight, z: 3, anim: DATA.knight.anims.idle }]
    .concat(en.peers.map((p) => ({ label: p.name, kind: 'old', parts: prepare(p.sprite), d: p.sprite, z: zoomOf(p.sprite, p.fodder), anim: p.sprite.anims.idle })))
    .concat(opts ? opts.list.map((o) => ({ label: o.label, kind: 'new', parts: prepare({ parts: o.parts }), d: { parts: o.parts, alpha: 1 }, z: opts.zoom }))
      : [{ label: 'New', kind: 'new', parts: prepare(d), d, z: s, anim: d.anims.idle }]);
  compares.push({ cv: div.querySelector('.cmpc'), row: row0 });
  const state = { clip: 'idle', start: performance.now() };
  const row = div.querySelector('.clips') || document.createElement('div');
  for (const c of opts ? [] : clips) {
    const b = document.createElement('button');
    b.textContent = CLIP_NAMES[c] || (c.startsWith('release_') ? 'Move' : c.startsWith('windup_') ? 'Move wind-up' : c);
    b.addEventListener('click', () => { state.clip = c; state.start = performance.now(); row.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
    if (c === 'idle') b.classList.add('on');
    row.appendChild(b);
  }
  if (!opts) cards.push({ en, d, parts, s, cv, state });
  // verdict + note
  const st = div.querySelector('.status'), ta = div.querySelector('textarea');
  const set = (v) => div.querySelectorAll('.verdict button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  div.querySelectorAll('.verdict button').forEach((b) => b.addEventListener('click', () => { notes[en.id] = { ...(notes[en.id] || {}), verdict: b.dataset.v }; set(b.dataset.v); save(en.id, st); if (b.dataset.v === 'change') ta.focus(); }));
  let tm; ta.addEventListener('input', () => { notes[en.id] = { ...(notes[en.id] || {}), text: ta.value }; st.textContent = 'Typing...'; st.className = 'status'; clearTimeout(tm); tm = setTimeout(() => save(en.id, st), 700); });
  views[en.id] = { set, ta };
  return div;
}
// The comparison row: every sprite at its battle zoom on one floor; the canvas is as wide as they need, then scaled to fit,
// so they all shrink TOGETHER and their sizes stay true to each other.
const box = (c) => { let x0 = 1e9, x1 = -1e9, y0 = 0; for (const p of Object.values(c.d.parts)) { x0 = Math.min(x0, p.x - p.w / 2); x1 = Math.max(x1, p.x + p.w / 2); y0 = Math.min(y0, p.y - p.h / 2); } return { x0, w: (x1 - x0) * c.z, h: -y0 * c.z }; };
const STAGE_LIGHT = '#8f8a80';
const COL3 = { k: '#c8bdb0', old: '#9fc7e0', new: '#ffd27a' };
function drawCompare(c, now) {
  const { cv, row } = c;
  if (!c.size) {
    c.boxes = row.map(box);
    c.boxes.forEach((b) => { b.slot = Math.max(b.w, 64); });
    c.size = { w: c.boxes.reduce((n, b) => n + b.slot + 14, 10), h: Math.max(...c.boxes.map((b) => b.h)) + 52 };
    cv.height = c.size.h;
  }
  // the canvas is exactly as wide as it is shown (no stretching = no uneven pixels); only a too-wide row is shrunk
  const want = Math.max(cv.clientWidth || 360, c.size.w); if (cv.width !== want) cv.width = want;
  const k = cv.getContext('2d'); k.imageSmoothingEnabled = false; k.clearRect(0, 0, cv.width, cv.height);
  const ground = cv.height - 34, gap = (cv.width - c.boxes.reduce((n, b) => n + b.slot, 0)) / row.length;
  k.fillStyle = STAGE_LIGHT; k.fillRect(0, 0, cv.width, ground); // light stone behind the sprites (user: dark sprites vanished on the grey)
  k.fillStyle = 'rgba(0,0,0,0.25)'; k.fillRect(0, ground, cv.width, 2);
  let x = gap / 2;
  k.font = 'bold 13px system-ui'; k.textAlign = 'center';
  row.forEach((r, i) => {
    const b = c.boxes[i];
    const mid = x + b.slot / 2;
    drawChar(k, r.parts, r.d, r.z, mid - b.w / 2 - b.x0 * r.z, ground, r.anim ? pose(r.anim, now % (r.anim.length || 1000)) : {});
    k.fillStyle = COL3[r.kind];
    const words = r.label.split(' '), lines = words.length > 1 && k.measureText(r.label).width > b.slot ? [words.slice(0, -1).join(' '), words[words.length - 1]] : [r.label];
    lines.forEach((t, j) => k.fillText(t, mid, ground + 16 + j * 14));
    x += b.slot + gap;
  });
}
function frame(now) {
  for (const c of cards) {
    const { cv, d, parts, s, state } = c;
    const w = cv.clientWidth || 360; if (cv.width !== w) cv.width = w;
    const k = cv.getContext('2d'); k.imageSmoothingEnabled = false; k.clearRect(0, 0, cv.width, H);
    const ground = H - 14;
    k.fillStyle = STAGE_LIGHT; k.fillRect(0, 0, cv.width, ground);
    // the Knight, for size
    drawChar(k, knightParts, DATA.knight, 3, 44, ground, pose(DATA.knight.anims.idle, (now % ((DATA.knight.anims.idle || {}).length || 1000))));
    const clip = d.anims[state.clip] || d.anims.idle;
    const len = (clip && clip.length) || 1000;
    const loop = ['idle', 'walk', 'stunned'].includes(state.clip);
    let t = now - state.start;
    t = loop ? t % len : t % (len + 900); // one-shot clips: play, hold a moment, again
    const fx = Math.round(cv.width * 0.58), fy = ground - d.hover;
    if (d.hover) { k.fillStyle = 'rgba(0,0,0,0.35)'; k.beginPath(); k.ellipse(fx, ground - 2, 22, 5, 0, 0, Math.PI * 2); k.fill(); }
    drawChar(k, parts, d, s, fx, fy, pose(clip, Math.min(t, len)));
  }
  for (const c of compares) drawCompare(c, now);
  requestAnimationFrame(frame);
}
// ---- notes (db collection enemies3) ----
const COL = ${JSON.stringify(process.env.COLLECTION || 'enemies3')}, KEY = 'soldia-' + COL;
const notes = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
const views = {};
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
const list = document.getElementById('list');
for (const en of DATA.enemies) list.appendChild(makeCard(en));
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
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB');
