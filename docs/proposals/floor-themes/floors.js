// FLOOR THEMES review (2026-12-28): its own file on the shared review page, above the other cards. Pictures: make.mjs (floor-<n>.png, 390 x 846).
// Notes: db collection `floors1`, docs wayA / wayB / wayC / wayD / forge5 / kingdom { verdict, text }.
{
const COL = 'floors1', KEY = 'soldia-floors1';
const five = (w) => [15, 16, 17, 18, 19].map((n) => [`${w}-${n}`, n]), plain = (l) => l.map((n) => [n, n]);
const ROWS = [
  ['wayA', 'A. The ground changes', 'Stone breaks up into trampled earth, and a wall of sharpened logs closes in around the door.', five('A')],
  ['wayB', 'B. The light changes', 'Torches grow into war fires, the room turns red, and light spreads out from the door.', five('B')],
  ['wayC', 'C. His mark spreads', 'War paint runs from the door across the floor. On the wall it slowly becomes a horned face, with the door as its mouth.', five('C')],
  ['wayD', 'D. All three, and a new scene each floor', 'Leftover food, a cold campfire, the skull border, the camp, then the war drums. The props change in place of piling up.', five('D')],
  ['forge5', 'Five floors to Ignatius', 'The same idea after floor 100: the city burns away until only his forge is left.', plain([115, 116, 117, 118, 119])],
  ['kingdom', 'New after floor 100: the lost kingdom', 'This replaces the broken deep. The First Hero\u2019s old city lies buried under the dungeon. It starts in ruins on 101 and leads to his hall on 199.', plain([101, 199])]];
let notes = {}, db = null; const dirty = new Set(), views = {}, timers = {};
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const css = el('style'); css.textContent = `.fl{margin:0 0 40px;color:#f2ead8;font:16px/1.5 system-ui,sans-serif}.fl *{box-sizing:border-box;min-width:0}.fl h2{font-size:28px;line-height:1.15;margin:0 0 6px}.fl h3{font-size:18px;line-height:1.25;margin:0 0 4px}.fl p{margin:0;color:#c9c6d2}
.fl .row{display:grid;gap:24px;margin-top:16px}.fl .strip{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:0 14px}.fl figure{flex:0 0 min(62vw,226px);max-width:none;margin:0;scroll-snap-align:center}.fl figcaption{font-weight:700;padding:0 0 6px}.fl figure img{border:0}.fl .strip:focus-visible{outline:3px solid #fff}.fl .card{background:#1a2036;display:flex;flex-direction:column}.fl .card p{flex:1}.fl .in{padding:12px 14px 14px;display:flex;flex-direction:column;flex:1}
.fl img{display:block;width:100%;max-width:390px;height:auto;margin:0 auto;image-rendering:pixelated}.fl .verdict{display:flex;gap:6px;margin:12px 0 8px}.fl .verdict button{flex:1}
.fl button{font:inherit;min-height:44px;padding:8px 12px;color:#f2ead8;background:#2b3558;border:0;cursor:pointer}.fl button.on{background:#f0b84a;color:#1a1408;font-weight:700}.fl button:focus-visible,.fl textarea:focus-visible{outline:3px solid #fff;outline-offset:1px}
.fl textarea{display:block;width:100%;min-height:72px;font:inherit;color:#f2ead8;background:#0f1220;border:1px solid #46527e;padding:10px;resize:vertical}.fl .st{min-height:20px;font-size:13px;color:#c9c6d2}.fl .verdict,.fl textarea{max-width:760px}`;
const root = el('section', 'fl'), row = el('div', 'row');
root.append(css, el('h2', '', 'Dungeon floors: the build-up to a boss'), el('p', '', 'Pictures only, not in the game yet. A to D are four ways to change floors 15 to 19 before Grukk. Swipe sideways to walk down.'), row);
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
  for (const [file, n] of list) { const f = el('figure'), img = el('img'); img.src = `floor-${file}.png`; img.alt = `Floor ${n}`; img.width = 390; img.height = 846; f.append(el('figcaption', '', `Floor ${n}`), img); strip.append(f); }
  form(id, box, 'What should change?'); card.append(top, strip, box); row.append(card);
}
(document.querySelector('main') || document.body).prepend(root); paint();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (!dirty.has(d.id)) { const v = d.data() || {}; notes[d.id] = { verdict: v.verdict || '', text: v.text || '' }; } paint(); }, () => {});
  for (const id of dirty) send(id);
})();
}
