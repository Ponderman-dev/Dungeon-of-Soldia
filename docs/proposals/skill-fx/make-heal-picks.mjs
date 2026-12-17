// HEAL ITEMS ART PICK (2026-12-17, user: 'I don't like how the bonfire looks and the logo looks'): the review page
// shows 3 icon options for Campfire Kit, Field Rations and Soothing Bonfire, and the 4 bonfire looks of
// src/systems/bonfireFx.js (live animation, drawn by the game's own code, + frames filmed in a real fight).
// One PICK per group + a note box. db collection `healItemPicks`: doc per group id { pick, note }.
// node docs/proposals/skill-fx/make-heal-picks.mjs <out.html> <letters.json> <fireDir>
//   letters.json = { <itemId>_<A|B|C>: 16 rows of polishPalette letters };  fireDir = <look>-<0..7>.png
import fs from 'node:fs';
const [out, lettersFile, fireDir] = process.argv.slice(2);
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + f, 'utf8'));
const items = read('src/data/items.json'), rarities = read('src/data/rarities.json');
const pal = read('scripts/art/item-icon-maps.json').polishPalette, letters = JSON.parse(fs.readFileSync(lettersFile, 'utf8'));
const fx = fs.readFileSync(root + 'src/systems/bonfireFx.js', 'utf8').replace(/^export /gm, '');
const NOTES = {
  campfire_kit: { A: 'campfire in a ring of stones', B: 'cooking pot over a fire', C: 'travel pack with a flame badge' },
  field_rations: { A: 'meat drumstick', B: 'bread loaf', C: 'tin can with a red label' },
  soothing_bonfire: { A: 'fire with a green heart', B: 'green healing flame', C: 'orange fire with a green + spark' },
};
const LOOKS = {
  campfire: 'Orange fire on logs in a ring of stones. Its healing reach = a faint ring of dots on the floor.',
  healing: 'Green healing fire, green sparks rising. Its reach = a soft green pool on the floor.',
  glow: 'Orange fire, embers rising. Its reach = a warm light on the floor that slowly breathes (no edge).',
  plus: 'Orange fire, small green + signs rising. Its reach is not drawn.',
};
const icons = Object.keys(NOTES).map((id) => ({
  id, name: items[id].name, rarity: items[id].rarity, frame: rarities[items[id].rarity].frame, desc: items[id].description,
  opts: Object.keys(NOTES[id]).map((k) => ({ k, note: NOTES[id][k], rows: letters[id + '_' + k] })),
}));
const shots = Object.fromEntries(Object.keys(LOOKS).map((l) => [l, [0, 2, 4, 6].map((i) => 'data:image/png;base64,' + fs.readFileSync(`${fireDir}/${l}-${i}.png`).toString('base64'))]));
const DATA = { pal, icons, looks: LOOKS, shots };

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia item icons: batch review</title>
<meta name="claude:search" content="A pick page for the game Dungeon of Soldia: three icon options each for the heal items Campfire Kit, Field Rations and Soothing Bonfire, and four looks for the bonfire on the battlefield, animated and filmed in a real fight. Pick one option per group and leave a note.">
<style>
  :root { color-scheme: dark; }
  body { margin: 0; background: #0e0d1a; color: #f4e6c4; font: 15px/1.4 system-ui, sans-serif; }
  main { max-width: 430px; margin: 0 auto; padding: 12px 10px 60px; }
  h1 { font-size: 20px; margin: 4px 0 2px; }
  h2 { font-size: 17px; margin: 26px 0 4px; padding-top: 10px; border-top: 2px solid #2a3050; color: #e8b84e; }
  h3 { font-size: 15px; margin: 18px 0 2px; }
  .sub { color: #9aa3c0; font-size: 13px; margin: 0 0 8px; }
  .bar { position: sticky; top: 0; z-index: 2; background: #0e0d1a; padding: 6px 0; font-size: 13px; color: #9aa3c0; }
  .bar .bad { color: #f25a4a; }
  .opts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .opt { background: #141a2e; border: 2px solid #2a3050; padding: 6px; text-align: center; min-width: 0; cursor: pointer; font: inherit; color: inherit; }
  .opt.on { border-color: #5fe36a; background: #16301f; }
  .opt:focus-visible, textarea:focus-visible { outline: 2px solid #f4e6c4; outline-offset: 2px; }
  .opt .row { display: flex; justify-content: center; align-items: flex-end; gap: 4px; }
  .opt canvas.big { width: 80px; height: 80px; } .opt canvas.small { width: 40px; height: 40px; }
  canvas, img { image-rendering: pixelated; display: block; }
  .opt .t { font-size: 12px; color: #9aa3c0; margin-top: 4px; line-height: 1.25; }
  .opt .p { font: 700 13px system-ui, sans-serif; margin-top: 4px; }
  .opt.on .p { color: #5fe36a; }
  .looks { display: grid; gap: 10px; }
  .look { grid-template-columns: 1fr; text-align: left; }
  .look .row { justify-content: flex-start; gap: 6px; }
  .look canvas.anim { width: 99px; height: 135px; background: #262433; }
  .look img { width: 135px; height: 135px; }
  textarea { display: block; width: 100%; box-sizing: border-box; min-height: 52px; margin-top: 6px; background: #141a2e; color: #f4e6c4; border: 2px solid #46507a; padding: 8px; font: inherit; resize: vertical; }
  .saved { font-size: 12px; color: #9aa3c0; min-height: 16px; margin: 2px 0 0; } .saved.ok { color: #5fe36a; } .saved.bad { color: #f25a4a; }
</style></head><body><main>
<h1>Heal items: pick the art</h1>
<p class="sub">Nothing goes into the game until you pick. Tap an option to pick it (tap again to unpick). Notes are optional.</p>
<div class="bar" id="bar" aria-live="polite"></div>
<h2>Item icons</h2><p class="sub">Each option: big, then the small size you see in a fight.</p>
<div id="icons"></div>
<h2>Bonfire on the battlefield</h2><p class="sub">Left: the fire, drawn live by the game's own code (x3). Right: frames from a real fight (the green numbers are its healing).</p>
<div id="looks"></div>
</main>
<script>
const DATA = ${JSON.stringify(DATA)};
${fx}
const COL = 'healItemPicks', KEY = 'healItemPicks';
let state = {}, db = null, online = 'Connecting…';
const groups = {};
function local(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || 'null'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return null; } }
const hex = (c) => '#' + (typeof c === 'number' ? c.toString(16).padStart(6, '0') : c.replace('0x', ''));
function framed(icon, rows, cls) {
  const N = 20, f = icon.frame, cv = document.createElement('canvas'); cv.width = cv.height = N; cv.className = cls; const c = cv.getContext('2d');
  const put = (x, y, col) => { c.fillStyle = hex(col); c.fillRect(x, y, 1, 1); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1, corner = (x === 0 || x === N - 1) && (y === 0 || y === N - 1);
    const hi = x === 1 || y === 1 || x === N - 2 || y === N - 2;
    if (!corner) put(x, y, edge ? f.edge : hi ? f.hi : f.fill);
  }
  if (f.stud) for (const [x, y] of [[1, 1], [N - 2, 1], [1, N - 2], [N - 2, N - 2]]) put(x, y, f.stud);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') put(x + 2, y + 2, DATA.pal[ch]); }));
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', icon.name);
  return cv;
}
function save(id) {
  local(state);
  const el = groups[id].saved, say = (t, cls) => { el.textContent = t; el.className = 'saved ' + (cls || ''); };
  if (!db) { say('Kept in this browser only', 'bad'); return; }
  const g = groups[id]; if (g.busy) { g.busy = 'again'; return; } g.busy = true;
  (async () => {
    try { const v = state[id] || {}, ref = db.collection(COL).doc(id);
      if (!v.pick && !v.note) await ref.delete(); else await ref.set({ pick: v.pick || '', note: v.note || '', updatedAt: new Date().toISOString() });
      say('Saved', 'ok'); online = 'Saves automatically';
    } catch (e) { say('Could not save: ' + (e && e.message || 'try again'), 'bad'); online = 'Could not save'; }
    const again = g.busy === 'again'; g.busy = false; bar(); if (again) save(id);
  })();
}
function bar() {
  const ids = Object.keys(groups), done = ids.filter((id) => (state[id] || {}).pick).length;
  const el = document.getElementById('bar'); el.textContent = 'Picked ' + done + ' of ' + ids.length + ' · ';
  const s = document.createElement('span'); s.textContent = online; if (/Could not|browser/.test(online)) s.className = 'bad'; el.appendChild(s);
}
function render(id) {
  const g = groups[id], v = state[id] || {};
  for (const [k, b] of Object.entries(g.btn)) { const on = v.pick === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.querySelector('.p').textContent = on ? 'PICKED' : 'PICK ' + k; }
  if (document.activeElement !== g.ta) g.ta.value = v.note || '';
}
function group(box, id, label, buttons) {
  const g = { btn: {} }, wrap = document.createElement('div');
  const h = document.createElement('h3'); h.textContent = label; wrap.appendChild(h);
  const grid = document.createElement('div'); grid.className = buttons.cls; wrap.appendChild(grid);
  for (const [k, fill] of buttons.list) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'opt ' + (buttons.optCls || ''); fill(b);
    const p = document.createElement('div'); p.className = 'p'; b.appendChild(p);
    b.addEventListener('click', () => { const v = state[id] || {}; state[id] = { pick: v.pick === k ? '' : k, note: v.note || '' }; render(id); bar(); save(id); });
    grid.appendChild(b); g.btn[k] = b;
  }
  const ta = document.createElement('textarea'); ta.placeholder = 'Note (optional): what to change…'; ta.setAttribute('aria-label', 'Note for ' + label);
  const saved = document.createElement('p'); saved.className = 'saved'; let t = null;
  const push = () => { t = null; state[id] = { pick: (state[id] || {}).pick || '', note: ta.value }; save(id); };
  ta.addEventListener('input', () => { saved.textContent = 'Typing…'; saved.className = 'saved'; clearTimeout(t); t = setTimeout(push, 900); });
  ta.addEventListener('blur', () => { if (t) { clearTimeout(t); push(); } });
  wrap.append(ta, saved); box.appendChild(wrap); g.ta = ta; g.saved = saved; groups[id] = g;
}
for (const icon of DATA.icons) group(document.getElementById('icons'), icon.id, icon.name + ' (' + icon.rarity + '): ' + icon.desc, { cls: 'opts', list: icon.opts.map((o) => [o.k, (b) => {
  const row = document.createElement('div'); row.className = 'row'; row.append(framed(icon, o.rows, 'big'), framed(icon, o.rows, 'small'));
  const t = document.createElement('div'); t.className = 't'; t.textContent = o.k + ': ' + o.note; b.append(row, t);
}]) });
const anims = [];
group(document.getElementById('looks'), 'bonfire_look', 'Pick one fire look', { cls: 'looks', optCls: 'look', list: Object.entries(DATA.looks).map(([look, text]) => [look, (b) => {
  const row = document.createElement('div'); row.className = 'row';
  const cv = document.createElement('canvas'); cv.width = 33; cv.height = 45; cv.className = 'anim'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', look + ' fire, animated');
  const img = document.createElement('img'); img.alt = look + ' fire in a real fight'; img.src = DATA.shots[look][0];
  row.append(cv, img); const t = document.createElement('div'); t.className = 't'; t.textContent = look + ': ' + text; b.append(row, t);
  anims.push({ look, cv, img });
}]) });
// The live fire: the same pixels the game draws (1 canvas px = 1 character px), origin at the fire's base.
let shotAt = 0, shotI = 0;
function tick(now) {
  const f = Math.floor(now / BONFIRE_FRAME_MS);
  let next = false; if (now - shotAt > 220) { shotAt = now; shotI = (shotI + 1) % 4; next = true; }
  for (const a of anims) {
    const c = a.cv.getContext('2d'); c.clearRect(0, 0, 33, 45); const ox = 16, oy = 41;
    for (const p of [...bonfireFrame(a.look, f), ...bonfireRisers(a.look, now)]) { c.globalAlpha = p.a === undefined ? 1 : Math.max(0, p.a); c.fillStyle = hex(p.c); c.fillRect(ox + p.x, oy + p.y, 1, 1); }
    c.globalAlpha = 1; if (next) a.img.src = DATA.shots[a.look][shotI];
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
state = local() || {}; for (const id of Object.keys(groups)) render(id); bar();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { online = 'Kept in this browser only (sign in to claude.ai to save)'; bar(); return; }
  online = 'Saves automatically'; bar();
  db.collection(COL).onSnapshot((snap) => {
    const next = {}; for (const d of snap.docs) { const v = d.data() || {}; if (groups[d.id]) next[d.id] = { pick: v.pick || '', note: v.note || '' }; }
    for (const id of Object.keys(groups)) if (groups[id].busy || document.activeElement === groups[id].ta) next[id] = state[id];
    state = next; local(state); for (const id of Object.keys(groups)) render(id); bar();
  });
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB');
