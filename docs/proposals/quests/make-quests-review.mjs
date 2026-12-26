// QUESTS review cards. Usage: node docs/proposals/quests/make-quests-review.mjs <folder with the pictures> <out quests.js>
// Goes on the shared REVIEW PAGE as its own file quests.js (patch mode); index.html loads it first thing in <body>, so it stands on top.
// It uses the page's own styles. Answers: db collection `quests1`: doc per group { pick 'A' / 'B' / 'C' or 'good' / 'change', text }.
import fs from 'node:fs';
const [, , dir, out] = process.argv;
const img = (n) => 'data:image/png;base64,' + fs.readFileSync(`${dir}/${n}.png`).toString('base64');
const GROUPS = [
  { id: 'look', title: 'Which look?', text: 'All three hold the same quests and rewards.', pick: true, shots: [
    ['lookA', 'Tabs', 'One tab for each kind of reward. Easy to find things. The other tabs are below.'],
    ['lookB', 'One list', 'The Herald and one long list you scroll, with the quests nearest to done on top.'],
    ['lookC', 'Next reward', 'Your next skin shown big, today\'s quests, then one box for each kind of reward. A box opens its full page, like the ones below.']] },
  { id: 'pages', title: 'The reward pages', text: 'Used by look A and look C. More free skins would simply add cards here.', shots: [
    ['skins', 'Skins', 'Free skins open by kills with that hero.'],
    ['seeker', 'Seeker skins', 'Seeker owners open one Genesis skin at a time by clearing floors with that hero.'],
    ['banners', 'Banners', 'The goals the game already uses for its three banners.']] },
];
const data = GROUPS.map((g) => ({ ...g, shots: g.shots.map(([n, t, d]) => [img(n), t, d]) }));
const js = `{
const G = ${JSON.stringify(data)}, COL = 'quests1', KEY = 'soldia-quests1', dirty = new Set(), chain = {};
let notes = {}, db = null;
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const el = (t, p, o = {}) => { const e = Object.assign(document.createElement(t), o); if (p) p.append(e); return e; };
const wrap = el('div', null, { className: 'wrap' }), ui = {};
el('h1', wrap, { textContent: 'Quests page' });
el('p', wrap, { textContent: 'Takes the place of the leaderboard. These are pictures, not the game yet. All goals and numbers are samples.' });
const btn = (p, v, s) => { const b = el('button', p, { textContent: s }); b.dataset.v = v; return b; };
for (const g of G) {
  const s = el('section', wrap, { className: 'g', id: 'q-' + g.id }); el('h2', s, { textContent: g.title }); el('p', s, { textContent: g.text });
  const shots = el('div', s, { className: 'shots' }), u = ui[g.id] = { btns: [], figs: [] };
  g.shots.forEach(([src, t, d], i) => { const k = 'ABC'[i], f = el('figure', shots); f.dataset.k = k; u.figs.push(f);
    el('img', f, { src, width: 390, height: 844, alt: g.title + ' ' + t }); el('h3', f, { textContent: (g.pick ? k + '. ' : '') + t }); el('p', f, { textContent: d }); if (g.pick) u.btns.push(btn(f, k, 'Pick ' + k)); });
  if (!g.pick) { const r = el('div', s, { className: 'row' }); u.btns.push(btn(r, 'good', 'Good'), btn(r, 'change', 'Change')); }
  u.ta = el('textarea', s, { id: 'q-note-' + g.id, placeholder: 'What should change?', ariaLabel: 'Notes: ' + g.title }); u.st = el('div', s, { className: 'st' }); u.st.setAttribute('role', 'status');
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
