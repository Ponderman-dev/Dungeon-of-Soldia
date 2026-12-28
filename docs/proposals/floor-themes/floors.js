// FLOOR THEMES review (2026-12-28): its own file on the shared review page, above the other cards. Pictures: make.mjs (floor-<n>.png, 390 x 846).
// Notes: db collection `floors1`, docs cata101 / mine101 / roots101 / castle101 / forgeV2 { verdict, text }.
{
const COL = 'floors1', KEY = 'soldia-floors1';
const ROWS = [
  ['cata101', '101 A. Catacombs', 'Morthul, the bone boss, was guarding the way down to his dead. Burial shelves, stone tombs, urns and candles.', ['101-catacombs']],
  ['mine101', '101 B. Old mine', 'Diggers went on where the builders stopped. Timber, a cart track and gold in the rock. It leads down to the forge of Ignatius.', ['101-mine']],
  ['roots101', '101 C. The roots', 'Something very old grows down here and has pushed through the stones. Pale mushrooms give the light.', ['101-roots']],
  ['castle101', '101 D. Sunken castle', 'A castle that sank into the ground. The windows show only earth, and empty armour still stands guard.', ['101-castle']],
  ['forgeV2', 'Five floors to Ignatius, redrawn', 'Now it is one room that heats up. The same stones crack and melt from the sides, and the beast heads wake up one step at a time.', [115, 116, 117, 118, 119]]];
let notes = {}, db = null; const dirty = new Set(), views = {}, timers = {};
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const css = el('style'); css.textContent = `.fl{margin:0 0 40px;color:#f2ead8;font:16px/1.5 system-ui,sans-serif}.fl *{box-sizing:border-box;min-width:0}.fl h2{font-size:28px;line-height:1.15;margin:0 0 6px}.fl h3{font-size:18px;line-height:1.25;margin:0 0 4px}.fl p{margin:0;color:#c9c6d2}
.fl .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:24px 16px;margin-top:16px}.fl .card{grid-column:1/-1}.fl .one{grid-column:auto}.fl .one .in:first-of-type{flex:1}.fl .one .in{flex:none}.fl .one figure{flex:1 1 auto;max-width:390px;margin:0 auto}.fl .strip{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:0 14px}.fl figure{flex:0 0 min(62vw,226px);max-width:none;margin:0;scroll-snap-align:center}.fl figcaption{font-weight:700;padding:0 0 6px}.fl figure img{border:0}.fl .strip:focus-visible{outline:3px solid #fff}.fl .card{background:#1a2036;display:flex;flex-direction:column}.fl .card p{flex:1}.fl .in{padding:12px 14px 14px;display:flex;flex-direction:column;flex:1}
.fl img{display:block;width:100%;max-width:390px;height:auto;margin:0 auto;image-rendering:pixelated}.fl .verdict{display:flex;gap:6px;margin:12px 0 8px}.fl .verdict button{flex:1}
.fl button{font:inherit;min-height:44px;padding:8px 12px;color:#f2ead8;background:#2b3558;border:0;cursor:pointer}.fl button.on{background:#f0b84a;color:#1a1408;font-weight:700}.fl button:focus-visible,.fl textarea:focus-visible{outline:3px solid #fff;outline-offset:1px}
.fl textarea{display:block;width:100%;min-height:72px;font:inherit;color:#f2ead8;background:#0f1220;border:1px solid #46527e;padding:10px;resize:vertical}.fl .st{min-height:20px;font-size:13px;color:#c9c6d2}.fl .verdict,.fl textarea{max-width:760px}`;
const root = el('section', 'fl'), row = el('div', 'row');
root.append(css, el('h2', '', 'Dungeon floors: after floor 100'), el('p', '', 'Pictures only, not in the game yet. Four new ideas for floor 101, then the redrawn way to Ignatius. Swipe it sideways to walk down.'), row);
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
for (const [id, name, words, list] of ROWS) {
  const card = el('div', 'card'), top = el('div', 'in'), strip = el('div', 'strip'), box = el('div', 'in');
  top.append(el('h3', '', name), el('p', '', words)); strip.tabIndex = 0; strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', name);
  for (const file of list) { const n = String(file).slice(0, 3); const f = el('figure'), img = el('img'); img.src = `floor-${file}.png`; img.alt = `Floor ${n}`; img.width = 390; img.height = 846; f.append(el('figcaption', '', `Floor ${n}`), img); strip.append(f); }
  form(id, box, 'What should change?'); card.append(top, strip, box); if (list.length === 1) card.className = 'card one'; row.append(card);
}
(document.querySelector('main') || document.body).prepend(root); paint();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (!dirty.has(d.id)) { const v = d.data() || {}; notes[d.id] = { verdict: v.verdict || '', text: v.text || '' }; } paint(); }, () => {});
  for (const id of dirty) send(id);
})();
}
