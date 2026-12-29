// SKIN REVIEW (Seeker plan): every hand-drawn skin (scripts/art/skins/draw.mjs) beside the normal hero, both playing the
// same move, with the user's verdict + note. Notes: db collection `skins2`, doc per skin id { verdict 'keep' / 'change' /
// 'drop', text }, doc `general` { text }. (Round 1, `skins1`, showed the old recolours: the user wants new shapes instead.)
// The online page is SHARED: `bosses.js` (boss animation review, make-anim-review.mjs EMBED=1) puts its cards above the skins.
// Publish only the file you made (patch mode, on the live version); never drop another file or its script line in index.html.
// EMBED=1 writes <out> as `skins.js` instead: the same cards in a box of their own (shadow root) at the top of whatever page loads it
// (2026-12-28: another chat's wallet screens hold index.html). Then publish only skins.js.
// Usage: node docs/proposals/skill-fx/make-skin-review.mjs <out.html> [skin ids]
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { CLIPS } from '../../../src/systems/animClips.js';
import { skins as all } from '../../../scripts/art/skins/draw.mjs';
import { SETS } from '../../../scripts/art/skins/sets.mjs';

const only = (process.argv[3] || '').split(',').filter(Boolean); // a check of named skins (never for the online page)
// no ids = the online page: every skin, grouped in its set (sets.mjs)
const byId = (id) => { const k = all.find((x) => x.id === id); if (!k) throw new Error('no skin ' + id); return k; };
const lost = all.filter((k) => SETS.filter((g) => g.skins.includes(k.id)).length !== 1); if (lost.length) throw new Error('not in exactly one set: ' + lost.map((k) => k.id));
const skins = only.length ? only.map(byId) : SETS.flatMap((g) => g.skins.map((id) => ({ ...byId(id), set: g.id }))), fresh = all.filter((k) => !k.picked).length;
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f + '.json', 'utf8'));
const heroes = read('heroes'), skills = read('skills');
const LOOPS = CLIPS.filter((c) => c.loop).map((c) => c.id);
const WANT = [['idle', 'Stand'], ['walk', 'Walk'], ['attack', 'Attack'], ['skillAttack', 0], ['skillSupport', 1], ['victory', 'Victory']];
const used = [...new Set(skins.map((l) => l.hero))].map((id) => heroes.find((h) => h.id === id));
const data = {
  loops: LOOPS,
  heroes: Object.fromEntries(used.map((h) => [h.id, { name: h.name, parts: h.parts,
    clips: WANT.filter(([c]) => h.anims[c]).map(([c, t]) => [c, typeof t === 'string' ? t : skills[t ? h.skills.support : h.skills.attack].name]),
    anims: Object.fromEntries(WANT.filter(([c]) => h.anims[c]).map(([c]) => [c, h.anims[c]])) }])),
  looks: skins, sets: only.length ? [] : SETS, all: heroes.map((h) => h.id), names: Object.fromEntries(heroes.map((h) => [h.id, h.name])),
};

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia skin review</title>
<meta name="claude:search" content="A review page for hero skins in a pixel-art dungeon game. Each card shows the normal hero beside the hero in a skin, both playing the same animated move, with buttons to keep, change or drop the skin and a box for notes. Above the skins, a card plays the newest boss's animations with a Good or Change verdict.">
<style>
:root { color-scheme: dark; }
* { box-sizing: border-box; min-width: 0; }
body { margin: 0; background: #0f1220; color: #f2ead8; font: 16px/1.5 system-ui, sans-serif; overflow-x: clip; }
main { max-width: 1120px; margin: 0 auto; padding: 20px 16px 60px; }
h1 { font-size: 32px; line-height: 1.05; margin: 0 0 8px; }
h2 { font-size: 22px; line-height: 1.2; margin: 0; }
p { margin: 0 0 10px; max-width: 66ch; color: #c9c6d2; }
#bar { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 0; background: #0f1220; }
#count { margin-left: auto; color: #f0b84a; font-weight: 600; }
#list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 16px; }
.set { grid-column: 1 / -1; background: #232b48; }
.set canvas { height: auto; }
.set .open { width: 100%; margin: 4px 0 12px; }
.tag { padding: 0 8px; font-size: 15px; font-weight: 600; color: #1a1408 !important; background: #7ed08a; } .tag.bought { background: #f0b84a; } .tag.seeker { background: #7cc3c9; }
.new { color: #f0b84a !important; font-weight: 600; }
[hidden] { display: none !important; }
.card { background: #1a2036; }
.top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding: 12px 14px 10px; }
.top span { color: #c9c6d2; font-size: 15px; }
canvas { display: block; width: 100%; height: 260px; background: #37333a; image-rendering: pixelated; }
.in { padding: 12px 14px 14px; }
.moves, .verdict { display: flex; flex-wrap: wrap; gap: 6px; }
.verdict { margin: 12px 0 8px; }
.verdict button { flex: 1; }
button { font: inherit; font-size: 15px; min-height: 44px; padding: 8px 12px; color: #f2ead8; background: #2b3558; border: 0; cursor: pointer; }
button.on { background: #f0b84a; color: #1a1408; font-weight: 700; }
button[data-v=keep].on { background: #7ed08a; } button[data-v=drop].on { background: #ef7a6c; }
button:focus-visible, textarea:focus-visible { outline: 3px solid #fff; outline-offset: 1px; }
textarea { display: block; width: 100%; min-height: 64px; font: inherit; color: #f2ead8; background: #0f1220; border: 1px solid #46527e; padding: 10px; resize: vertical; }
.st { min-height: 20px; font-size: 13px; color: #c9c6d2; }
</style></head><body><main>
<h1>Hero skins, in sets</h1>
<p>All ${all.length} skins in ${SETS.length} sets. Open a set to see its skins move. ${fresh} are new and wait for your <b>Keep</b>, <b>Change</b> or <b>Drop</b>.</p>
<div id="bar"><button id="size" aria-pressed="false">Show at battle size</button><span id="count"></span></div>
<div id="list"></div>
<div class="card" style="margin-top:16px"><div class="in"><h2 style="margin-bottom:10px">What should I draw next?</h2>
<textarea id="general" aria-label="What should I draw next?" placeholder="Which hero next, and as what? Any idea for the free Seeker skin?"></textarea><div class="st" id="st-general" role="status"></div></div></div>
</main>
<script>
{
const DATA = ${JSON.stringify(data).replace(/</g, '\\u003c')};
// ---- clip sampling (= src/systems/animClips.js) ----
function ease(n, p) {
  if (n === 'hold') return 0;
  if (n === 'back') { const c = 1.70158; return 1 + (c + 1) * ((p - 1) ** 3) + c * ((p - 1) ** 2); }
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
  for (const [n, tr] of Object.entries((clip && clip.tracks) || {})) out[n] = { x: track(tr.x, t), y: track(tr.y, t), angle: track(tr.angle, t), frame: tr.frame ? Math.round(track(tr.frame, t)) : 0 };
  return out;
}
// ---- drawing a hero from its parts, in any palette ----
function picture(rows, pal) {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const k = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { k.fillStyle = '#' + pal[parseInt(ch, 36)].slice(2); k.fillRect(x, y, 1, 1); } }));
  return c;
}
const prepare = (parts) => Object.entries(parts).map(([name, p]) => ({ name, p, pics: [p.art.rows, ...(p.frames || [])].map((r) => picture(r, p.art.palette)), a: p.anchor || [p.w / 2, p.h / 2] }));
function drawChar(k, parts, s, fx, fy, ps) {
  for (const q of parts) {
    const o = ps[q.name] || { x: 0, y: 0, angle: 0, frame: 0 }, pic = q.pics[o.frame] || q.pics[0];
    k.save();
    k.translate(Math.round(fx + (q.p.x - pic.width / 2 + q.a[0] + o.x) * s), Math.round(fy + (q.p.y - pic.height / 2 + q.a[1] + o.y) * s));
    k.rotate((o.angle * Math.PI) / 180);
    k.drawImage(pic, Math.round(-q.a[0] * s), Math.round(-q.a[1] * s), pic.width * s, pic.height * s);
    k.restore();
  }
}
// ---- notes: saved on the page (db), with a copy in this browser ----
const COL = 'skins2', KEY = 'soldia-skins2', dirty = new Set();
let notes = {}, db = null, big = true;
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {} };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const chain = {};
function save(id, st) {
  keep(); count();
  if (!db) { st.textContent = 'Saved on this device only'; return; }
  st.textContent = 'Saving...';
  chain[id] = (chain[id] || Promise.resolve()).then(async () => {
    const v = notes[id] || {}, sent = JSON.stringify(v);
    try {
      await db.collection(COL).doc(id).set({ verdict: v.verdict || '', text: v.text || '', updatedAt: new Date().toISOString() });
      if (JSON.stringify(notes[id] || {}) === sent) { dirty.delete(id); st.textContent = 'Saved'; }
    } catch (e) { st.textContent = 'Could not save. Your note is kept on this device.'; }
  });
}
const views = {}, live = [], NEW = DATA.looks.filter((l) => !l.picked);
function field(id, ta, st) { let tm; ta.addEventListener('input', () => { notes[id] = { ...(notes[id] || {}), text: ta.value }; dirty.add(id); keep(); st.textContent = 'Typing...'; clearTimeout(tm); tm = setTimeout(() => save(id, st), 700); }); }
const count = () => { document.getElementById('count').textContent = NEW.filter((l) => (notes[l.id] || {}).verdict).length + ' of ' + NEW.length + ' new ones decided'; };
const seen = new IntersectionObserver((es) => { for (const e of es) e.target._s.seen = e.isIntersecting; }, { rootMargin: '150px' });
// one panel per set: a picture of everyone in it, who is missing, a note, and a button that opens its cards
const cards = {};
function panel(g) {
  const mine = DATA.looks.filter((l) => l.set === g.id), box = el('section', 'card set'), top = el('div', 'top'), body = el('div', 'in'), cv = el('canvas'), open = el('button', 'open'), ta = el('textarea'), st = el('div', 'st');
  const miss = DATA.all.filter((id) => !mine.some((l) => l.hero === id)).map((id) => DATA.names[id]), news = mine.filter((l) => !l.picked).length;
  top.append(el('h2', '', g.name), el('span', 'tag ' + g.kind, { free: 'Free', earned: 'Earned by playing', bought: 'Bought', seeker: 'Seeker only' }[g.kind]));
  const z = 2, wide = Math.min(1088, (document.documentElement.clientWidth || 400) - 32), cols = Math.max(4, Math.min(mine.length, Math.floor(wide / 76))), cw = Math.min(108, Math.floor(wide / cols)), ch = 88, rows = Math.ceil(mine.length / cols);
  cv.width = wide; cv.height = rows * ch; cv.style.maxWidth = cv.width + 'px'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Everyone in the set ' + g.name + ': ' + mine.map((l) => l.name).join(', '));
  const k = cv.getContext('2d'); k.imageSmoothingEnabled = false;
  mine.forEach((l, i) => drawChar(k, prepare(l.parts), z, (i % cols) * cw + Math.round(cw / 2) - 4, Math.floor(i / cols) * ch + 80, {}));
  const say = (on) => { open.textContent = (on ? 'Close ' : 'Open the ' + mine.length + ' skins of ') + g.name; open.classList.toggle('on', on); open.setAttribute('aria-expanded', String(on)); };
  say(false); cards[g.id] = [];
  open.onclick = () => { const on = cards[g.id][0].hidden; for (const c of cards[g.id]) c.hidden = !on; say(on); };
  ta.placeholder = 'Another name for this set? Move a skin to another set?'; ta.setAttribute('aria-label', 'Note for the set ' + g.name); st.setAttribute('role', 'status'); field('set_' + g.id, ta, st); views['set_' + g.id] = { set() {}, ta };
  body.append(el('p', '', g.about), el('p', '', mine.length + ' skins' + (news ? ', ' + news + ' new' : ', all in the game') + '. ' + (miss.length ? 'No skin yet for: ' + miss.join(', ') + '.' : 'Every hero has one.')), open, ta, st);
  box.append(top, cv, body); document.getElementById('list').append(box);
}
let group = '';
for (const l of DATA.looks) {
  if (l.set && l.set !== group) { group = l.set; panel(DATA.sets.find((g) => g.id === group)); }
  const h = DATA.heroes[l.hero], card = el('section', 'card'), top = el('div', 'top'), cv = el('canvas'), body = el('div', 'in'), moves = el('div', 'moves'), ver = el('div', 'verdict'), ta = el('textarea'), st = el('div', 'st');
  top.append(el('h2', '', l.name), el('span', l.picked ? '' : 'new', h.name + (l.picked ? '' : ', new')));
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', h.name + ', normal and in the ' + l.name + ' skin');
  const s = { cv, h, l, clip: 'idle', start: performance.now(), a: prepare(h.parts), b: prepare(l.parts), seen: false };
  for (const [id, label] of h.clips) { const b = el('button', id === 'idle' ? 'on' : '', label); b.onclick = () => { s.clip = id; s.start = performance.now(); for (const x of moves.children) x.classList.toggle('on', x === b); }; moves.append(b); }
  const set = (v) => { for (const b of ver.children) { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', String(b.dataset.v === v)); } };
  for (const [v, label] of [['keep', 'Keep'], ['change', 'Change'], ['drop', 'Drop']]) { const b = el('button', '', label); b.dataset.v = v; b.onclick = () => { const now = (notes[l.id] || {}).verdict === v ? '' : v; notes[l.id] = { ...(notes[l.id] || {}), verdict: now }; dirty.add(l.id); set(now); save(l.id, st); }; ver.append(b); }
  ta.id = 'note-' + l.id; ta.placeholder = 'What should change? (helmet, weapon, colours, name...)'; ta.setAttribute('aria-label', 'Note for ' + l.name); st.setAttribute('role', 'status');
  field(l.id, ta, st);
  body.append(el('p', '', l.idea), moves, ver, ta, st); card.append(top, cv, body); card._s = s; live.push(s); seen.observe(card); views[l.id] = { set, ta };
  document.getElementById('list').append(card); if (l.set) { card.hidden = true; cards[l.set].push(card); }
}
const gen = document.getElementById('general'); field('general', gen, document.getElementById('st-general')); views.general = { set() {}, ta: gen };
const size = document.getElementById('size'); size.onclick = () => { big = !big; size.classList.toggle('on', !big); size.setAttribute('aria-pressed', String(!big)); };
function paint() { for (const [id, v] of Object.entries(views)) { const n = notes[id] || {}; v.set(n.verdict || ''); if (document.activeElement !== v.ta) v.ta.value = n.text || ''; } count(); }
const still = matchMedia('(prefers-reduced-motion: reduce)');
function frame(now) {
  for (const s of live) {
    if (!s.seen) continue;
    const { cv, h } = s, W = cv.clientWidth || 340, H = 260; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const k = cv.getContext('2d'); k.imageSmoothingEnabled = false; k.clearRect(0, 0, W, H);
    const clip = h.anims[s.clip], len = (clip && clip.length) || 1000, run = now - s.start, z = big ? 5 : 3, ground = H - 44;
    const t = DATA.loops.includes(s.clip) ? (still.matches ? 0 : run % len) : Math.min(run % (len + 900), len), ps = pose(clip, t);
    k.textAlign = 'center'; k.font = '600 14px system-ui';
    [[s.a, W * 0.2, 'Normal', '#d5d0dc'], [s.b, W * 0.63, s.l.name, '#f0b84a']].forEach(([parts, x, label, col]) => {
      k.fillStyle = 'rgba(0,0,0,.35)'; k.beginPath(); k.ellipse(Math.round(x), ground, z * 9, z * 1.6, 0, 0, Math.PI * 2); k.fill();
      drawChar(k, parts, z, Math.round(x), ground, ps);
      k.fillStyle = col; k.fillText(label, x, H - 14);
    });
  }
  requestAnimationFrame(frame);
}
paint(); requestAnimationFrame(frame);
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (!dirty.has(d.id)) { const v = d.data() || {}; notes[d.id] = { verdict: v.verdict || '', text: v.text || '' }; } keep(); paint(); }, () => {});
  for (const id of dirty) save(id, id === 'general' ? document.getElementById('st-general') : views[id].ta.nextElementSibling); // tapped before the page was connected
})();
}
</script>
<script src="bosses.js"></script>
<script src="last3x.js"></script></body></html>
`;
const between = (a, b) => html.slice(html.indexOf(a) + a.length, html.indexOf(b));
const embed = () => {
  const css = between('<style>', '</style>').replace(':root {', ':host { display: block;').replace('body { margin: 0;', ':host {').replace('* { box', '*, :host { box');
  const code = between('<script>', '</script>').replaceAll('document.getElementById(', 'ROOT.getElementById(');
  return `{\nconst HOST = document.createElement('div'), ROOT = HOST.attachShadow({ mode: 'open' });\nROOT.innerHTML = ${JSON.stringify('<style>' + css + '</style><main>' + between('<main>', '</main>') + '</main>')};\ndocument.body.prepend(HOST);\n${code}\n}\n`;
};
fs.writeFileSync(process.argv[2], process.env.EMBED ? embed() : html);
console.log('wrote', process.argv[2], Math.round(html.length / 1024), 'KB,', data.looks.length, 'skins');
