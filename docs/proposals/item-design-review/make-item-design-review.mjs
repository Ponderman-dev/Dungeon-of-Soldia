// Builds the ITEM DESIGN REVIEW content for the review page (session 74): the redesigned + new items of this batch,
// each with its (temporary) icon, rules in plain words, what an extra copy adds, OK / CHANGE buttons and a note box
// saved to the page's db (collection itemDesignNotes, localStorage fallback).
// node docs/proposals/item-design-review/make-item-design-review.mjs <out.html>
import fs from 'fs';
import { framedIconPixels } from '../../../src/systems/itemIcons.js';
import { build } from './icon-draft.mjs';
import { DESIGNS } from './icon-designs.mjs';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../../src/data/${f}`, import.meta.url)));
const items = read('items.json'), icons = read('itemIcons.json'), rarities = read('rarities.json');

const LIST = [
  ['flame_spirit', 'Reworked', 'Spirit look = the Wisp recoloured purple (temporary).'],
  ['eclipse_idol', 'Reworked', 'Black hole look is temporary.'],
  ['euclid_of_elements', 'Reworked', 'Ball looks reuse the fireball / lightning / ice bomb / dark bolt shots (temporary).'],
  ['siege_cannon', 'Keep, tune later', 'Only its numbers change, in the balance pass.'],
  ['frostfire_core', 'New (fire + ice)', 'Icon is temporary.'],
  ['storm_furnace', 'New (fire + electric)', 'Icon is temporary.'],
  ['grave_frost', 'New (ice + dark)', 'Icon and cold patch look are temporary.'],
  ['chain_of_night', 'New (electric + dark)', 'Icon and black lightning look are temporary.'],
  ['turncoat_charm', 'New common', 'Name is a working name: rename it if you like. The defense part looks weak in tests (a hit went 23 to 22): balance pass will check it.'],
];

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function packGrid(grid) {
  const pal = [];
  const rows = grid.map((row) => row.map((c) => {
    if (c === null) return '.';
    const hex = '#' + c.toString(16).padStart(6, '0');
    let i = pal.indexOf(hex); if (i < 0) { pal.push(hex); i = pal.length - 1; }
    return LETTERS[i];
  }).join(''));
  return { p: pal, r: rows };
}
const hex = (n) => '#' + Number(n).toString(16).padStart(6, '0');
const data = LIST.map(([id, tag, art]) => {
  const it = items[id], r = rarities[it.rarity];
  return { id, n: it.name, r: r.label, c: hex(r.color), d: it.description, s: it.perStack || '', tag, art,
    i: icons[id] ? packGrid(framedIconPixels(icons[id], r.frame)) : null,
    o: (DESIGNS[id] || []).map((x) => ({ k: x.k, note: x.note, i: packGrid(framedIconPixels(build(x.map), r.frame)) })) };
});

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Soldia item icons: batch review</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#15121c;color:#e8e2f0;font:15px/1.45 system-ui,sans-serif}
main{max-width:760px;margin:0 auto;padding:16px 14px 80px}
h1{font-size:20px;margin:6px 0 4px}.sub{color:#a89cb8;margin:0 0 14px}
.bar{position:sticky;top:0;z-index:2;background:#211b2b;border-bottom:1px solid #3a3148;padding:8px 14px;font-size:13px;color:#c8bcd8}
.bad{color:#ff8a7a}
.card{background:#1f1a29;border:1px solid #3a3148;border-radius:4px;padding:12px;margin:0 0 14px}
.top{display:flex;gap:12px;align-items:center}
canvas{image-rendering:pixelated;flex:none;width:72px;height:72px}
.name{font-weight:700;font-size:17px}.rar{font-size:12px;font-weight:700}
.tag{display:inline-block;font-size:11px;background:#2e2640;border-radius:3px;padding:1px 6px;margin-left:6px;color:#d9ccef}
.d{margin:10px 0 4px}.s{color:#b8acc8;font-size:13px;margin:0}.art{color:#8f84a0;font-size:12px;margin:6px 0 0;font-style:italic}
.btns{display:flex;gap:8px;margin:10px 0 6px}
button{flex:1;font:inherit;font-weight:700;padding:10px;border:2px solid #4a3f5c;border-radius:4px;background:#2a2337;color:#e8e2f0;cursor:pointer;min-height:44px}
button.on.ok{background:#2f6b45;border-color:#5fc28a}button.on.ch{background:#7a3b3b;border-color:#e88a7a}
textarea{width:100%;box-sizing:border-box;min-height:60px;background:#15121c;color:#e8e2f0;border:1px solid #3a3148;border-radius:4px;padding:8px;font:inherit}

.icons{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}
.iconopt{display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 6px;font-weight:400}
.iconopt canvas{width:80px;height:80px}.it{font-size:12px;color:#c8bcd8;line-height:1.3}.pp{font-weight:700;font-size:13px}
.iconopt.on{background:#2f6b45;border-color:#5fc28a}
.saved{font-size:12px;color:#8f84a0;margin:2px 0 0;min-height:16px}
</style></head><body>
<div class="bar" id="bar">Loading…</div>
<main>
<h1>New + redesigned items (batch review)</h1>
<p class="sub">These 9 are built and playable. Numbers get tuned together in the balance pass; the battle looks (black hole, balls, lightning...) are temporary
(they get their own art pick round). Tap OK or CHANGE on each, and write what to change. The 5 new items have 3 NEW icon options each (round 2): PICK one.</p>
<div id="list"></div>
</main>
<script>
const DATA = ${JSON.stringify(data).replaceAll('</', '<\\/')};
const COL = 'itemDesignNotes', LS = 'soldia-itemDesignNotes';
const state = {}, ui = {}; let db = null, online = 'Saving in this browser only';
function icon(i) {
  const cv = document.createElement('canvas'); if (!i) return cv;
  cv.width = i.r[0].length; cv.height = i.r.length; const x = cv.getContext('2d');
  i.r.forEach((row, y) => [...row].forEach((ch, X) => { if (ch === '.') return; x.fillStyle = i.p['abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.indexOf(ch)]; x.fillRect(X, y, 1, 1); }));
  return cv;
}
function bar() {
  const n = DATA.filter((d) => (state[d.id] || {}).pick).length, el = document.getElementById('bar');
  const io = DATA.filter((d) => d.o.length), ip = io.filter((d) => (state[d.id] || {}).icon).length;
  el.textContent = 'Answered ' + n + ' of ' + DATA.length + ' · Icons picked ' + ip + ' of ' + io.length + ' · ';
  const s = document.createElement('span'); s.textContent = online; if (/Could not|only/.test(online)) s.className = 'bad'; el.appendChild(s);
}
function render(id) {
  const v = state[id] || {}, u = ui[id];
  u.ok.classList.toggle('on', v.pick === 'ok'); u.ch.classList.toggle('on', v.pick === 'change');
  u.ok.setAttribute('aria-pressed', String(v.pick === 'ok')); u.ch.setAttribute('aria-pressed', String(v.pick === 'change'));
  for (const [k, bt] of Object.entries(u.ib)) { const on = v.icon === k; bt.classList.toggle('on', on); bt.setAttribute('aria-pressed', String(on)); bt.querySelector('.pp').textContent = on ? 'PICKED' : 'PICK ' + k; }
  if (document.activeElement !== u.ta) u.ta.value = v.note || '';
}
async function save(id) {
  const v = state[id] || {};
  try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {}
  if (!db) { bar(); return; }
  try { await db.collection(COL).doc(id).set({ pick: v.pick || '', note: v.note || '', icon: v.icon || '', name: (DATA.find((d) => d.id === id) || {}).n || id });
    ui[id].saved.textContent = 'Saved'; online = 'Saves automatically'; }
  catch (e) { ui[id].saved.textContent = 'Could not save, try again'; online = 'Could not save'; }
  bar();
}
const list = document.getElementById('list');
for (const d of DATA) {
  const c = document.createElement('section'); c.className = 'card';
  const top = document.createElement('div'); top.className = 'top'; top.appendChild(icon(d.i));
  const t = document.createElement('div');
  const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = d.n;
  const tg = document.createElement('span'); tg.className = 'tag'; tg.textContent = d.tag; nm.appendChild(tg);
  const rr = document.createElement('div'); rr.className = 'rar'; rr.style.color = d.c; rr.textContent = d.r;
  t.append(nm, rr); top.appendChild(t); c.appendChild(top);
  const p = document.createElement('p'); p.className = 'd'; p.textContent = d.d; c.appendChild(p);
  if (d.s) { const s = document.createElement('p'); s.className = 's'; s.textContent = 'Extra copy: ' + d.s; c.appendChild(s); }
  const a = document.createElement('p'); a.className = 'art'; a.textContent = d.o.length ? 'NEW ICON: pick one below (the one at the top is the old placeholder).' : d.art; c.appendChild(a);
  const ib = {};
  if (d.o.length) { const g = document.createElement('div'); g.className = 'icons';
    for (const o of d.o) { const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'iconopt';
      const cv = icon(o.i); const tx = document.createElement('div'); tx.className = 'it'; tx.textContent = o.k + ': ' + o.note;
      const pp = document.createElement('div'); pp.className = 'pp'; bt.append(cv, tx, pp); g.appendChild(bt); ib[o.k] = bt;
      bt.addEventListener('click', () => { const v = state[d.id] || {}; state[d.id] = { ...v, icon: v.icon === o.k ? '' : o.k }; render(d.id); save(d.id); }); }
    c.appendChild(g); }
  const b = document.createElement('div'); b.className = 'btns';
  const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'ok'; ok.textContent = 'OK';
  const ch = document.createElement('button'); ch.type = 'button'; ch.className = 'ch'; ch.textContent = 'CHANGE';
  b.append(ok, ch); c.appendChild(b);
  const ta = document.createElement('textarea'); ta.placeholder = 'Note (optional): what to change…'; ta.setAttribute('aria-label', 'Note for ' + d.n);
  const sv = document.createElement('p'); sv.className = 'saved'; c.append(ta, sv);
  ui[d.id] = { ok, ch, ta, saved: sv, ib };
  const pick = (k) => { const v = state[d.id] || {}; state[d.id] = { ...v, pick: v.pick === k ? '' : k }; render(d.id); save(d.id); };
  ok.addEventListener('click', () => pick('ok')); ch.addEventListener('click', () => pick('change'));
  let tm = null; const push = () => { tm = null; state[d.id] = { ...(state[d.id] || {}), note: ta.value }; save(d.id); };
  ta.addEventListener('input', () => { sv.textContent = 'Typing…'; clearTimeout(tm); tm = setTimeout(push, 900); });
  ta.addEventListener('blur', () => { if (tm) { clearTimeout(tm); push(); } });
  list.appendChild(c);
}
try { Object.assign(state, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
DATA.forEach((d) => render(d.id)); bar();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { bar(); return; }
  online = 'Saves automatically'; bar();
  db.collection(COL).onSnapshot((snap) => { snap.docs.forEach((doc) => { const v = doc.data(); state[doc.id] = { pick: v.pick || '', note: v.note || '', icon: v.icon || '' }; if (ui[doc.id]) render(doc.id); }); bar(); });
})();
</script></body></html>
`;
fs.writeFileSync(process.argv[2] || 'item-design-review.html', html);
console.log('wrote', process.argv[2], data.length, 'items');
