// FLOOR THEMES review (2026-12-28): its own file on the shared review page, above the other cards. Pictures: above-100.mjs (Sela), lake.mjs (Vharox), kraken.mjs (floor-<n>.png, 390 x 846).
// Notes: db collection `floors1`, docs castle1 / walk1 / kraken2 / waters2 / sela2 / lake2 (earlier rounds: sela, lake = 'perfect', rooms / brood / frost / bandits / morthul) { verdict, text }.
{
const COL = 'floors1', KEY = 'soldia-floors1';
const ROWS = [
  ['castle1', 'Floors 189 to 200: the hallowed castle of the First Hero', 'Statues of the four heroes who came here first. From 195 they break one after the other, the windows go out and the dark creeps in. 200 is his hall: the tombs of his three friends, and one that is still open.', [189, 193, 195, 196, 197, 198, 199, [200, 'his hall']]],
  ['walk1', 'Floors 181 to 188: the long road, then the gate', 'After the Kraken: seven floors with no enemies, one straight road from floor to floor. The black water ends, the first lamp burns, then statues stand by the road. The castle is not shown before the gate on 188. The first one is a video.', [181, 182, 183, 184, 185, 186, 187, [188, 'the entrance']]],
  ['kraken2', 'Floors 175 to 180: down into the abyss', 'No moon. The cliffs close in until the last strip of light is gone, and only the glowing things of the sea give light. Her ink spreads and her arms come up.', [175, 176, 177, 178, 179, [180, 'her room']]],
  ['waters2', 'Floors 161 to 174: the valley closes in', 'After Vharox the moon is gone and the cliffs move closer. The gap gets thinner and the lake darker as you go.', [161, 167, 173]],
  ['sela2', 'Floors 135 to 140: Sela, darker', 'Your note: less light. Darker walls and floor, darkest at the sides. The mirrors still catch the light.', [135, 136, 137, 138, 139, [140, 'her room']]],
  ['lake2', 'Floors 155 to 160: Vharox (you said perfect)', 'Not changed. Here to compare.', [155, 156, 157, 158, 159, [160, 'the lake']]]];
let notes = {}, db = null; const dirty = new Set(), views = {}, timers = {};
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const css = el('style'); css.textContent = `.fl{margin:0 0 40px;color:#f2ead8;font:16px/1.5 system-ui,sans-serif}.fl *{box-sizing:border-box;min-width:0}.fl h2{font-size:28px;line-height:1.15;margin:0 0 6px}.fl h3{font-size:18px;line-height:1.25;margin:0 0 4px}.fl p{margin:0;color:#c9c6d2}
.fl .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:24px 16px;margin-top:16px}.fl .card{grid-column:1/-1}.fl .one{grid-column:auto}.fl .one .in:first-of-type{flex:1}.fl .one .in{flex:none}.fl .one figure{flex:1 1 auto;max-width:390px;margin:0 auto}.fl .strip{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:0 14px}.fl figure{flex:0 0 min(62vw,226px);max-width:none;margin:0;scroll-snap-align:center}.fl figcaption{font-weight:700;padding:0 0 6px}.fl figure img{border:0}.fl .strip:focus-visible{outline:3px solid #fff}.fl .card{background:#1a2036;display:flex;flex-direction:column}.fl .card p{flex:1}.fl .in{padding:12px 14px 14px;display:flex;flex-direction:column;flex:1}
.fl img,.fl video{display:block;width:100%;max-width:390px;height:auto;margin:0 auto;image-rendering:pixelated}.fl .verdict{display:flex;gap:6px;margin:12px 0 8px}.fl .verdict button{flex:1}
.fl button{font:inherit;min-height:44px;padding:8px 12px;color:#f2ead8;background:#2b3558;border:0;cursor:pointer}.fl button.on{background:#f0b84a;color:#1a1408;font-weight:700}.fl button:focus-visible,.fl textarea:focus-visible{outline:3px solid #fff;outline-offset:1px}
.fl textarea{display:block;width:100%;min-height:72px;font:inherit;color:#f2ead8;background:#0f1220;border:1px solid #46527e;padding:10px;resize:vertical}.fl .st{min-height:20px;font-size:13px;color:#c9c6d2}.fl .verdict,.fl textarea{max-width:760px}`;
const root = el('section', 'fl'), row = el('div', 'row');
root.append(css, el('h2', '', 'The castle of the First Hero'), el('p', '', 'Samples, not in the game yet. Swipe a row sideways: the last picture is the end of that part.'), row);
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
  if (id === 'walk1') { const f = el('figure'), v = el('video'); v.src = 'long-walk.mp4'; v.controls = v.loop = v.muted = v.playsInline = true; v.preload = 'metadata'; v.poster = 'floor-186.png'; v.width = 390; v.height = 846; v.setAttribute('aria-label', 'Video of the walk, floors 181 to 188'); f.append(el('figcaption', '', 'Video: the walk'), v); strip.append(f); }
  for (const one of list) { const [file, who] = [].concat(one), n = who ? `${file}, ${who}` : file; const f = el('figure'), img = el('img'); img.src = `floor-${file}.png`; img.alt = `Floor ${n}`; img.width = 390; img.height = 846; f.append(el('figcaption', '', `Floor ${n}`), img); strip.append(f); }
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
