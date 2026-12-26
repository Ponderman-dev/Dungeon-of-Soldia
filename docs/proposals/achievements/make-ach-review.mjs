// ACHIEVEMENTS review cards. Usage: node docs/proposals/achievements/make-ach-review.mjs <folder with the pictures> <out achievements.js>
// Goes on the shared REVIEW PAGE as its own file achievements.js (same way as quests.js). Answers: db collection `ach1`: docs
// `shelf2` and `list2` { pick 'good' / 'change', text } (round 1 was `look`: C, the trophy shelf).
import fs from 'node:fs';
import { GROUPS as LIST, LIST as EVERY } from './list.mjs';
const [, , dir, out] = process.argv;
const img = (n) => 'data:image/png;base64,' + fs.readFileSync(`${dir}/${n}.png`).toString('base64');
const TAG = { was: '', num: 'New number', later: 'New, once this boss is in the game' }, count = (t) => EVERY.filter((a) => a.tag === t).length, had = count('was') + count('num');
const GROUPS = [
  { id: 'shelf2', title: 'The trophy shelf', text: 'A sample player who has beaten Morthul. Bosses you have not beaten are a question mark with no name. Other trophies are dark until you earn them.', shots: [
    ['page1', 'Page 1', 'Bosses and the way down.'], ['page2', 'Page 2', 'Fighting and hunting.'], ['page3', 'Page 3', 'Treasure and heroes.'], ['page4', 'Page 4', 'Great runs and never give up.'],
    ['tap', 'Tap a question mark', 'It only tells you the floor.']] },
  { id: 'list2', title: 'Every trophy earned', text: `The full list is under the pictures: ${EVERY.length} achievements. ${had} are in the game today and ${EVERY.length - had} are new.`, shots: [1, 2, 3, 4].map((n) => ['full' + n, 'Page ' + n, 'All earned.']),
    list: LIST.map((g) => [g.name, g.list.map((a) => [a.name, a.text, TAG[a.tag] ?? 'New'])]) },
];
const data = GROUPS.map((g) => ({ ...g, shots: g.shots.map(([n, t, d]) => [img(n), t, d]) }));
const js = `{
const G = ${JSON.stringify(data)}, COL = 'ach1', KEY = 'soldia-ach1', dirty = new Set(), chain = {};
let notes = {}, db = null;
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const el = (t, p, o = {}) => { const e = Object.assign(document.createElement(t), o); if (p) p.append(e); return e; };
const wrap = el('div', null, { className: 'wrap' }), ui = {};
el('h1', wrap, { textContent: 'Achievements' });
el('p', wrap, { textContent: 'These are pictures, not the game yet.' });
const btn = (p, v, s) => { const b = el('button', p, { textContent: s }); b.dataset.v = v; return b; };
for (const g of G) {
  const s = el('section', wrap, { className: 'g', id: 'ac-' + g.id }); el('h2', s, { textContent: g.title }); el('p', s, { textContent: g.text });
  const shots = el('div', s, { className: 'shots' }), u = ui[g.id] = { btns: [], figs: [] };
  g.shots.forEach(([src, t, d], i) => { const k = 'ABC'[i], f = el('figure', shots); f.dataset.k = k; u.figs.push(f);
    el('img', f, { src, width: 390, height: 844, alt: g.title + ' ' + t }); el('h3', f, { textContent: (g.pick ? k + '. ' : '') + t }); el('p', f, { textContent: d }); if (g.pick) u.btns.push(btn(f, k, 'Pick ' + k)); });
  for (const [name, rows] of g.list || []) { el('h3', s, { textContent: name + ' (' + rows.length + ')' }); const ul = el('ul', s); ul.style.cssText = 'list-style:none;margin:6px 0 18px;padding:0;max-width:760px';
    for (const [n, t, tag] of rows) { const li = el('li', ul); li.style.cssText = 'display:grid;grid-template-columns:minmax(96px,150px) 1fr;gap:2px 14px;padding:7px 0;border-bottom:1px solid #2b3558'; el('b', li, { textContent: n }); const d = el('span', li, { textContent: t }); if (tag) { const m = el('span', d, { textContent: ' ' + tag }); m.style.color = '#6ff0d0'; } } }
  if (!g.pick) { const r = el('div', s, { className: 'row' }); u.btns.push(btn(r, 'good', 'Good'), btn(r, 'change', 'Change')); }
  u.ta = el('textarea', s, { id: 'ac-note-' + g.id, placeholder: 'What should change?', ariaLabel: 'Notes: ' + g.title }); u.st = el('div', s, { className: 'st' }); u.st.setAttribute('role', 'status');
}
document.currentScript.before(wrap);
const paint = (id) => { const n = notes[id] || {}, u = ui[id];
  for (const b of u.btns) { const on = b.dataset.v === n.pick; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); if (b.dataset.v.length === 1) b.textContent = (on ? 'Picked ' : 'Pick ') + b.dataset.v; }
  for (const f of u.figs) f.classList.toggle('on', f.dataset.k === n.pick);
  if (document.activeElement !== u.ta) u.ta.value = n.text || ''; };
const save = (id) => { const st = ui[id].st; try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {}
  if (!db) { st.textContent = 'Saved on this device only'; return; } st.textContent = 'Saving...';
  chain[id] = (chain[id] || Promise.resolve()).then(async () => { const v = notes[id] || {}, sent = JSON.stringify(v);
    try { await db.collection(COL).doc(id).set({ pick: v.pick || '', text: v.text || '', updatedAt: new Date().toISOString() }); if (JSON.stringify(notes[id]) === sent) { dirty.delete(id); st.textContent = 'Saved'; } }
    catch (e) { st.textContent = 'Could not save. Your note is kept on this device.'; } }); };
for (const { id } of G) { let tm; const u = ui[id];
  for (const b of u.btns) b.onclick = () => { notes[id] = { ...(notes[id] || {}), pick: (notes[id] || {}).pick === b.dataset.v ? '' : b.dataset.v }; dirty.add(id); paint(id); save(id); };
  u.ta.addEventListener('input', () => { notes[id] = { ...(notes[id] || {}), text: u.ta.value }; dirty.add(id); u.st.textContent = 'Typing...'; clearTimeout(tm); tm = setTimeout(() => save(id), 700); });
  paint(id); }
(async () => { try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; } if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (ui[d.id] && !dirty.has(d.id)) { const v = d.data() || {}; notes[d.id] = { pick: v.pick || '', text: v.text || '' }; paint(d.id); } }, () => {});
  for (const id of dirty) save(id); })();
}
`;
fs.writeFileSync(out, js); console.log('wrote', Math.round(js.length / 1024), 'KB');
