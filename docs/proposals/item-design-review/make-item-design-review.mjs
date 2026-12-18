// Builds the ITEM DESIGN REVIEW content for the review page (session 74): the redesigned + new items of this batch,
// each with its (temporary) icon, rules in plain words, what an extra copy adds, OK / CHANGE buttons and a note box
// saved to the page's db (collection itemDesignNotes, localStorage fallback).
// node docs/proposals/item-design-review/make-item-design-review.mjs <out.html>
import fs from 'fs';
import { execSync } from 'node:child_process';
import { framedIconPixels } from '../../../src/systems/itemIcons.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../../src/data/${f}`, import.meta.url)));
const items = read('items.json'), icons = read('itemIcons.json'), rarities = read('rarities.json');

const LIST = [
  ['flame_spirit', 'Reworked', 'Spirit body = the Wisp recoloured purple (temporary). Its shots and blessing: see the effects below.'],
  ['eclipse_idol', 'Reworked', 'Black hole: pick its look in the effects below.'],
  ['euclid_of_elements', 'Reworked', 'New balls: pick their look in the effects below.'],
  ['siege_cannon', 'Keep, tune later', 'Only its numbers change, in the balance pass.'],
  ['frostfire_core', 'New (fire + ice)', 'Icon = your pick F (now 1 pixel off the frame).'],
  ['storm_furnace', 'New (fire + electric)', 'Icon = your pick D.'],
  ['grave_frost', 'New (ice + dark)', 'Icon = your pick D with your tweak: dark spots + glowing purple veins. Check it.'],
  ['chain_of_night', 'New (electric + dark)', 'Icon = your pick D.'],
  ['turncoat_charm', 'New common', 'Icon = your pick D (now 1 pixel off the frame). Name is a working name: rename it if you like. The defense part looks weak in tests (a hit went 23 to 22): balance pass will check it.'],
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
    o: [] }; // icon options: all picked (session 74), the picks are in itemIcons.json now
});

execSync('npx vite build --config docs/proposals/item-design-review/vite.fx.config.js', { cwd: new URL('../../../', import.meta.url), stdio: 'inherit' });
const FXJS = fs.readFileSync(new URL('./dist-fx/fx.js', import.meta.url), 'utf8').replaceAll('</script', '<\\/script');
fs.rmSync(new URL('./dist-fx', import.meta.url), { recursive: true, force: true });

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
.fxopt{display:block;width:100%;padding:6px;margin:0 0 8px;text-align:left;font-weight:400}
.fxopt canvas{width:100%;height:auto;image-rendering:pixelated;display:block;margin:0 0 6px}
.fxopt.on{background:#2f6b45;border-color:#5fc28a}
#fxh{margin-top:28px}
.saved{font-size:12px;color:#8f84a0;margin:2px 0 0;min-height:16px}
</style></head><body>
<div class="bar" id="bar">Loading…</div>
<main>
<h1>New + redesigned items (batch review)</h1>
<p class="sub">These 9 are built and playable. Numbers get tuned together in the balance pass; the battle looks (black hole, balls, lightning...) are temporary
(they get their own art pick round). Tap OK or CHANGE on each, and write what to change. Below the items: the battle effects, 3 looks each to PICK from.</p>
<div id="list"></div>
<h1 id="fxh">Battle effects, round 4: the Night beast</h1>
<p class="sub">Final picks (going into the game): Dark Spirit shots + blessing A, Grave Frost round patch C, Eclipse C with the dramatic burst, Frostfire C scaled down, Euclid balls B, Storm Furnace B, Chain of Night A, Turncoat no effect.
Below: the Dark Spirit as a Night beast, 3 versions. PICK (or tap the single one if it's right) and note what to change.</p>
<div id="fx"></div>
</main>
<script>${FXJS}</script>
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
  const fp = (window.SoldiaItemFx ? window.SoldiaItemFx.EFFECTS : []).filter((e) => (state['fx_' + e.id] || {}).icon).length;
  el.textContent = 'Answered ' + n + ' of ' + DATA.length + ' · Effects picked ' + fp + ' of ' + (window.SoldiaItemFx ? window.SoldiaItemFx.EFFECTS.length : 0) + ' · ';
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
const FX = window.SoldiaItemFx, live = [];
const fxBox = document.getElementById('fx');
for (const e of FX.EFFECTS) {
  const id = 'fx_' + e.id, c = document.createElement('section'); c.className = 'card';
  const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = e.title; c.appendChild(nm);
  const p = document.createElement('p'); p.className = 'd'; p.textContent = e.desc; c.appendChild(p);
  const ib = {};
  for (const [k, o] of Object.entries(e.opts)) {
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'fxopt';
    const cv = document.createElement('canvas'); cv.width = FX.W * FX.Z; cv.height = FX.H * FX.Z;
    const tx = document.createElement('div'); tx.className = 'it'; tx.textContent = k + ': ' + o.note;
    const pp = document.createElement('div'); pp.className = 'pp'; bt.append(cv, tx, pp); c.appendChild(bt); ib[k] = bt;
    live.push({ cv, ctx: cv.getContext('2d'), id: e.id, k, vis: false });
    bt.addEventListener('click', () => { const v = state[id] || {}; state[id] = { ...v, icon: v.icon === k ? '' : k }; render(id); save(id); });
  }
  const ta = document.createElement('textarea'); ta.placeholder = 'Note (optional): what to change…'; ta.setAttribute('aria-label', 'Note for ' + e.title);
  const sv = document.createElement('p'); sv.className = 'saved'; c.append(ta, sv);
  ui[id] = { ok: document.createElement('i'), ch: document.createElement('i'), ta, saved: sv, ib };
  let tm = null; const push = () => { tm = null; state[id] = { ...(state[id] || {}), note: ta.value }; save(id); };
  ta.addEventListener('input', () => { sv.textContent = 'Typing…'; clearTimeout(tm); tm = setTimeout(push, 900); });
  ta.addEventListener('blur', () => { if (tm) { clearTimeout(tm); push(); } });
  fxBox.appendChild(c);
}
const io = new IntersectionObserver((es) => es.forEach((x) => { const l = live.find((y) => y.cv === x.target); if (l) l.vis = x.isIntersecting; }));
live.forEach((l) => io.observe(l.cv));
const t0 = performance.now();
(function frame() { const t = performance.now() - t0; for (const l of live) if (l.vis) FX.drawEffect(l.ctx, l.id, l.k, t); requestAnimationFrame(frame); })();
try { Object.assign(state, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
DATA.forEach((d) => render(d.id)); FX.EFFECTS.forEach((e) => render('fx_' + e.id)); bar();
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
