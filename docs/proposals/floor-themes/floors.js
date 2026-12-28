// FLOOR THEMES review (2026-12-28): its own file on the shared review page, above the other cards. Pictures: make.mjs (floor-<n>.png, 390 x 846).
// Notes: db collection `floors1`, docs f19 / f101 / f119 / f199 / lines { verdict, text }.
{
const COL = 'floors1', KEY = 'soldia-floors1';
const FLOORS = [
  ['f19', '19', 'Floor 19: Grukk is next', 'Today\u2019s room with his props: war drums, goblin banners, spears, skull poles and a cooking pot.'],
  ['f101', '101', 'Floor 101: the broken deep', 'The first floor after Morthul. The sides have fallen away, crystals give the light, and huge ribs reach up from below.'],
  ['f119', '119', 'Floor 119: Ignatius is next', 'Lava pours from iron beast heads and runs down both sides. Anvils, hammers and hot metal lie around.'],
  ['f199', '199', 'Floor 199: the First Hero is next', 'His black and gold hall: statues, a torn red carpet, candles, and the gear of heroes who fell here.']];
let notes = {}, db = null; const dirty = new Set(), views = {}, timers = {};
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const css = el('style'); css.textContent = `.fl{margin:0 0 40px;color:#f2ead8;font:16px/1.5 system-ui,sans-serif}.fl *{box-sizing:border-box;min-width:0}.fl h2{font-size:28px;line-height:1.15;margin:0 0 6px}.fl h3{font-size:18px;line-height:1.25;margin:0 0 4px}.fl p{margin:0;color:#c9c6d2}
.fl .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:20px 16px;margin-top:16px}.fl .card{background:#1a2036;display:flex;flex-direction:column}.fl .card p{flex:1}.fl .in{padding:12px 14px 14px;display:flex;flex-direction:column;flex:1}
.fl img{display:block;width:100%;max-width:390px;height:auto;margin:0 auto;image-rendering:pixelated}.fl .verdict{display:flex;gap:6px;margin:12px 0 8px}.fl .verdict button{flex:1}
.fl button{font:inherit;min-height:44px;padding:8px 12px;color:#f2ead8;background:#2b3558;border:0;cursor:pointer}.fl button.on{background:#f0b84a;color:#1a1408;font-weight:700}.fl button:focus-visible,.fl textarea:focus-visible{outline:3px solid #fff;outline-offset:1px}
.fl textarea{display:block;width:100%;min-height:72px;font:inherit;color:#f2ead8;background:#0f1220;border:1px solid #46527e;padding:10px;resize:vertical}.fl .st{min-height:20px;font-size:13px;color:#c9c6d2}.fl .lines{margin-top:20px}`;
const root = el('section', 'fl'), row = el('div', 'row');
root.append(css, el('h2', '', 'Dungeon floors: four samples'), el('p', '', 'Pictures only, not in the game yet. The heroes and enemies are there to show the size.'), row);
function send(id) {
  const v = views[id]; if (!db) { v.st.textContent = 'Saved on this device only'; return; }
  const n = notes[id] || {}, sent = JSON.stringify(n); v.st.textContent = 'Saving...';
  db.collection(COL).doc(id).set({ verdict: n.verdict || '', text: n.text || '', updatedAt: new Date().toISOString() })
    .then(() => { if (JSON.stringify(notes[id] || {}) === sent) { dirty.delete(id); v.st.textContent = 'Saved'; } else send(id); }, () => { v.st.textContent = 'Could not save. Your note is kept on this device.'; });
}
function change(id, part, wait) {
  notes[id] = { ...(notes[id] || {}), ...part }; dirty.add(id); try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {}
  clearTimeout(timers[id]); timers[id] = setTimeout(() => send(id), wait);
}
function form(id, box, hint) {
  const ver = el('div', 'verdict'), ta = el('textarea'), st = el('div', 'st');
  for (const [v, label] of [['keep', 'Yes'], ['change', 'Change'], ['drop', 'No']]) { const b = el('button', '', label); b.dataset.v = v; b.onclick = () => { change(id, { verdict: (notes[id] || {}).verdict === v ? '' : v }, 0); paint(); }; ver.append(b); }
  ta.id = 'fl-note-' + id; ta.placeholder = hint; ta.setAttribute('aria-label', hint); ta.oninput = () => { st.textContent = 'Typing...'; change(id, { text: ta.value }, 700); }; st.setAttribute('role', 'status');
  box.append(ver, ta, st); views[id] = { ver, ta };  views[id].st = st;
}
function paint() { for (const [id, v] of Object.entries(views)) { const n = notes[id] || {}; for (const b of v.ver.children) { const on = b.dataset.v === n.verdict; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } if (document.activeElement !== v.ta) v.ta.value = n.text || ''; } }
for (const [id, n, name, words] of FLOORS) {
  const card = el('div', 'card'), img = el('img'), box = el('div', 'in');
  img.src = `floor-${n}.png`; img.alt = name; img.width = 390; img.height = 846;
  box.append(el('h3', '', name), el('p', '', words)); form(id, box, 'What should change?'); card.append(img, box); row.append(card);
}
const card = el('div', 'card lines'), box = el('div', 'in');
box.append(el('h3', '', 'Where the dungeon changes'), el('p', '', 'Floors 1 to 100 keep today\u2019s room. The new places start at 101, and the last hall at 181.')); form('lines', box, 'Other floor numbers?'); card.append(box); root.append(card);
(document.querySelector('main') || document.body).prepend(root); paint();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (!dirty.has(d.id)) { const v = d.data() || {}; notes[d.id] = { verdict: v.verdict || '', text: v.text || '' }; } paint(); }, () => {});
  for (const id of dirty) send(id);
})();
}
