// ITEM ICON SHEET (session 71, step 1 of the item icon redo): every current item icon on one page at game size
// (16x16 inside its 20x20 rarity frame, x3 = the reward card size), grouped by rarity. Tap an icon to mark it
// LIKE / REDO; one note box. Published over the review page (CLAUDE.md: reuse it).
// db collection `iconPicks`: one doc per item id { mark: 'like' | 'redo' }, `general` { text }.
// The measured numbers in the 'what is uneven' list are worked out here from the data, not typed in.
// Usage: node docs/proposals/skill-fx/make-item-icons.mjs <out.html>
import fs from 'node:fs';

const out = process.argv[2];
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f, 'utf8'));
const icons = read('itemIcons.json'), items = read('items.json'), rarities = read('rarities.json');

const lum = (c) => { const n = Number(c); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); };
const stats = {}; const allColours = new Set();
for (const [id, art] of Object.entries(icons)) {
  let x0 = 16, x1 = -1, y0 = 16, y1 = -1, edge = 0, dark = 0; const used = new Set();
  art.rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.') return;
    const col = art.palette[parseInt(ch, 36)]; used.add(col); allColours.add(col);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const rr = art.rows[y + b]; return !rr || !rr[x + a] || rr[x + a] === '.'; });
    if (open) { edge++; if (lum(col) < 50) dark++; }
  }));
  // Off-centre: the frame's dark inside is 17 wide (x 2..18, the light inner line sits only on the left / top), the icon
  // is put at 2..17, so gaps are counted against 17. dx / dy > 0 = the drawing sits left / high.
  stats[id] = { dx: 16 - x1 - x0, dy: 16 - y1 - y0, size: Math.max(x1 - x0 + 1, y1 - y0 + 1), colours: used.size, outline: Math.round((100 * dark) / edge) };
}
const S = Object.values(stats);
const count = (f) => S.filter(f).length;
const range = (k) => `${Math.min(...S.map((s) => s[k]))} to ${Math.max(...S.map((s) => s[k]))}`;
const facts = [
  `<b>Colours:</b> ${allColours.size} different colours across all icons, and each icon uses ${range('colours')} of them. There is no shared palette, so the same metal, wood or gold looks different from icon to icon.`,
  `<b>Off-centre (your note):</b> ${count((s) => s.dx > 0)} of ${S.length} icons sit left of the middle of the frame and ${count((s) => s.dy > 0)} sit too high (${count((s) => s.dx >= 2)} by a full pixel sideways, the rest by half a pixel). Cause: the frame has its light inner line only on the left and top, so the dark space inside is 17 pixels wide, and the 16-pixel icon is pushed into its top-left corner. The fix belongs in the new style: every icon centred in the frame.`,
  `<b>Size:</b> the drawing is ${range('size')} pixels wide/tall out of 16. ${count((s) => s.size >= 16)} touch the frame edge, ${count((s) => s.size <= 13)} look small and lost in the frame.`,
  `<b>Outline:</b> ${count((s) => s.outline < 100)} icons have gaps in the dark outline, the other ${count((s) => s.outline >= 100)} are fully outlined.`,
  '<b>Shading:</b> some icons are flat (one colour per material), others have 3 shades. The light does not come from the same side on all of them.',
  '<b>What is drawn:</b> most are objects (a sword, a ring), but some are symbols or tiny scenes, which read as a different game.',
];

const ORDER = ['common', 'rare', 'epic', 'legendary', 'potion'];
const groups = ORDER.map((r) => ({ rarity: r, label: rarities[r].label, frame: rarities[r].frame,
  rows: Object.entries(items).filter(([id, it]) => it.rarity === r && icons[id]).map(([id, it]) => ({ id, name: it.name, art: icons[id] })) }))
  .filter((g) => g.rows.length);
const extra = Object.keys(icons).filter((id) => !items[id]);
if (extra.length) groups.push({ rarity: 'common', label: 'BOOKS', frame: rarities.common.frame, rows: extra.map((id) => ({ id, name: id.replace(/_/g, ' '), art: icons[id] })) });

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia item icons: today</title>
<meta name="claude:search" content="A review sheet of every item icon in Dungeon of Soldia as it looks today: small pixel-art pictures in coloured rarity frames, grouped into common, rare, epic and legendary. Tap an icon to mark it as liked or as one to redo, and type an overall note. Also called the item icon sheet.">
<style>
  :root { color-scheme: dark; }
  body { margin: 0; background: #0e0d1a; color: #f4e6c4; font: 15px/1.4 system-ui, sans-serif; }
  main { max-width: 430px; margin: 0 auto; padding: 16px 10px 60px; }
  h1 { font-size: 21px; margin: 8px 0 4px; }
  h2 { font-size: 16px; margin: 28px 0 8px; padding-top: 10px; border-top: 2px solid #2a3050; }
  p.lead { color: #9aa3c0; margin: 0 0 10px; }
  ul.lead { color: #cfd3e6; margin: 0 0 12px; padding-left: 20px; } ul.lead li { margin-bottom: 6px; } ul.lead b { color: #f4e6c4; }
  .key { display: flex; gap: 14px; flex-wrap: wrap; font-size: 13px; color: #cfd3e6; margin: 8px 0; }
  .key i { display: inline-block; width: 12px; height: 12px; vertical-align: -1px; margin-right: 5px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px 4px; }
  button.icon { all: unset; box-sizing: border-box; cursor: pointer; text-align: center; padding: 6px 2px 4px; border: 2px solid transparent; position: relative; min-width: 0; }
  button.icon:focus-visible { border-color: #f4e6c4; }
  button.icon canvas { display: block; margin: 0 auto 4px; width: 60px; height: 60px; image-rendering: pixelated; }
  button.icon span { display: block; font-size: 11px; line-height: 1.2; color: #cfd3e6; overflow-wrap: anywhere; }
  button.icon em { position: absolute; top: 2px; right: 6px; font: 700 12px system-ui, sans-serif; }
  button.icon.like { border-color: #5fe36a; background: #12301a; } button.icon.like em { color: #5fe36a; }
  button.icon.redo { border-color: #f25a4a; background: #3a1512; } button.icon.redo em { color: #f25a4a; }
  textarea { display: block; width: 100%; box-sizing: border-box; margin-top: 8px; min-height: 80px; background: #141a2e; color: #f4e6c4; border: 2px solid #46507a; padding: 8px; font: inherit; resize: vertical; }
  textarea:focus { outline: none; border-color: #e8b84e; }
  .status, .saved { font-size: 13px; color: #9aa3c0; min-height: 18px; margin: 4px 0 0; } .ok { color: #5fe36a; } .bad { color: #f25a4a; }
</style></head><body><main>
<h1>Item icons: today</h1>
<p class="lead">All ${Object.keys(icons).length} item icons at the size of the reward card. Nothing is redrawn yet. This is to agree what the new style should be.</p>
<h2 style="border:0;margin-top:14px;padding:0">What is uneven today</h2>
<ul class="lead">${facts.map((f) => `<li>${f}</li>`).join('')}</ul>
<h2>Mark the icons</h2>
<p class="lead">Tap an icon once if you <b>like</b> its look, twice if it should be <b>redone first</b>, a third time to clear.</p>
<div class="key"><span><i style="background:#5fe36a"></i>LIKE: the new style should look like this</span><span><i style="background:#f25a4a"></i>REDO: looks wrong to you</span></div>
<p class="status" id="status" aria-live="polite">Connecting…</p>
<div id="list"></div>
<h2>Overall note</h2>
<textarea id="general" aria-label="Overall note" placeholder="Anything about the style you want…"></textarea><p class="saved" id="saved"></p>
</main>
<script>
const GROUPS = ${JSON.stringify(groups)};
const COL = 'iconPicks', KEY = 'soldia-icon-picks';
const marks = {}; let note = ''; let db = null;
function local(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || 'null'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return null; } }
const keep = () => local({ marks, note });
// The same picture the game draws: systems/itemIcons.js framedIconPixels (20x20 frame, icon at +2,+2).
function draw(art, f) {
  const N = 20, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  const put = (x, y, col) => { c.fillStyle = '#' + col.slice(2); c.fillRect(x, y, 1, 1); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1, corner = (x === 0 || x === N - 1) && (y === 0 || y === N - 1);
    if (!corner) put(x, y, edge ? f.edge : x === 1 || y === 1 ? f.hi : f.fill);
  }
  if (f.stud) for (const [x, y] of [[1, 1], [N - 2, 1], [1, N - 2], [N - 2, N - 2]]) put(x, y, f.stud);
  art.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') put(x + 2, y + 2, art.palette[parseInt(ch, 36)]); }));
  return cv;
}
const LABEL = { like: '\\u2713', redo: '\\u2717' }, NEXT = { '': 'like', like: 'redo', redo: '' };
const buttons = {};
function paint(id) { const b = buttons[id], m = marks[id] || ''; b.className = 'icon' + (m ? ' ' + m : ''); b.querySelector('em').textContent = LABEL[m] || '';
  b.setAttribute('aria-label', b.dataset.name + (m === 'like' ? ', marked like' : m === 'redo' ? ', marked redo' : ', not marked')); }
async function setMark(id) {
  const m = NEXT[marks[id] || '']; if (m) marks[id] = m; else delete marks[id]; paint(id); keep();
  const st = document.getElementById('status');
  if (!db) return;
  try { const ref = db.collection(COL).doc(id); if (m) await ref.set({ mark: m, updatedAt: new Date().toISOString() }); else await ref.delete(); st.textContent = 'Saved'; st.className = 'status ok'; }
  catch (e) { st.textContent = 'Could not save: ' + (e && e.message ? e.message : 'try again'); st.className = 'status bad'; }
}
const list = document.getElementById('list');
for (const g of GROUPS) {
  const h = document.createElement('h2'); h.textContent = g.label + ' (' + g.rows.length + ')'; h.style.color = '#' + g.frame.edge.slice(2); list.appendChild(h);
  const grid = document.createElement('div'); grid.className = 'grid'; list.appendChild(grid);
  for (const r of g.rows) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'icon'; b.dataset.name = r.name;
    b.appendChild(draw(r.art, g.frame)); const s = document.createElement('span'); s.textContent = r.name; b.appendChild(s); b.appendChild(document.createElement('em'));
    b.addEventListener('click', () => setMark(r.id)); buttons[r.id] = b; grid.appendChild(b);
  }
}
const ta = document.getElementById('general'), saved = document.getElementById('saved');
function render() { for (const id in buttons) paint(id); if (document.activeElement !== ta) ta.value = note; }
async function saveNote() {
  note = ta.value; keep();
  if (!db) { saved.textContent = 'Kept in this browser only (not saved online)'; saved.className = 'saved bad'; return; }
  try { const ref = db.collection(COL).doc('general'); if (!note.trim()) await ref.delete(); else await ref.set({ text: note, updatedAt: new Date().toISOString() }); saved.textContent = 'Saved'; saved.className = 'saved ok'; }
  catch (e) { saved.textContent = 'Could not save: ' + (e && e.message ? e.message : 'try again'); saved.className = 'saved bad'; }
}
let t = null;
ta.addEventListener('input', () => { saved.textContent = 'Typing…'; saved.className = 'saved'; clearTimeout(t); t = setTimeout(() => { t = null; saveNote(); }, 900); });
ta.addEventListener('blur', () => { if (t) { clearTimeout(t); t = null; saveNote(); } });
const was = local() || {}; Object.assign(marks, was.marks || {}); note = was.note || ''; render();
(async () => {
  const st = document.getElementById('status');
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { st.textContent = 'Your marks stay in this browser (sign in to claude.ai to save them)'; st.classList.add('bad'); return; }
  st.textContent = 'Your marks save automatically';
  db.collection(COL).onSnapshot((snap) => {
    for (const id in marks) delete marks[id]; let n = '';
    for (const d of snap.docs) { const v = d.data() || {}; if (d.id === 'general') n = v.text || ''; else if (v.mark) marks[d.id] = v.mark; }
    note = n; keep(); render();
  });
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB');
