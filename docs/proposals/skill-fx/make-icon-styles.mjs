// ITEM ICON STYLE TRIAL, ROUND 2 (session 71, step 2 of the item icon redo). The user's rules: no black outline,
// always centred, one design language, ONE shading style. Round 1 (redrawn shapes + shading by an edge rule, in git
// history) was rejected: 'too bevely, tries to fit the box, the coin is not round, the old design looks clearer'.
// Round 2 keeps the OLD DRAWINGS (their shapes and hand shading read clearly) and only CONVERTS them:
//   the outer black outline is taken off, black lines inside become a darker tone of the part beside them, the drawing
//   is centred, and (B / C) every colour is moved to the nearest colour of ONE shared palette.
// The frame shown for the new styles has its light line on all 4 sides (inside exactly 16x16).
// db collection `iconStyle2`: doc `pick` { pick: 'A' | 'B' | 'C' }, `general` { text }.
// Usage: node docs/proposals/skill-fx/make-icon-styles.mjs <out.html>
import fs from 'node:fs';

const out = process.argv[2];
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f, 'utf8'));
const today = read('itemIcons.json'), items = read('items.json'), rarities = read('rarities.json');

// Shared palette: material -> [light, base, shadow, deep]
const MAT = {
  steel: ['e8eef5', 'aab4c4', '6d7890', '444c66'], gold: ['fff0a0', 'f2b632', 'b8791c', '7a4a12'],
  wood: ['d9a066', 'a8703a', '70431f', '482a14'], leather: ['e0b080', 'b9855a', '84593a', '573821'],
  red: ['ff8a80', 'e23b3b', 'a01f2e', '6a1424'], green: ['a6f08a', '4fc254', '2b8a3e', '1a5a2e'],
  blue: ['9fd0ff', '3b8ee0', '245c9a', '173a66'], purple: ['d6a8ff', 'a45be6', '6a3fb0', '44287a'],
  ice: ['e0fbff', '7fe0f5', '3aa3cf', '256a96'], iron: ['8a90a6', '5a6078', '3d4258', '2a2e40'],
  fire: ['ffd27a', 'ff8a2a', 'c24f14', '7e2f10'], bone: ['ffffff', 'e6e2f0', 'a9a4c0', '6f6a8a'],
  pink: ['ffc2e0', 'f06ab4', 'a83a7c', '6a2450'],
};
const rgb = (h) => { const n = parseInt(h.replace('0x', ''), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hex = (c) => c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const lum = (h) => { const [r, g, b] = rgb(h); return 0.3 * r + 0.59 * g + 0.11 * b; };
function snap(h, tones) { // nearest shared-palette colour; tones = which of the 4 tones may be used
  const [r, g, b] = rgb(h); let best = null, bd = 1e9;
  for (const ramp of Object.values(MAT)) for (const t of tones) { const [x, y, z] = rgb(ramp[t]); const d = 2 * (r - x) ** 2 + 4 * (g - y) ** 2 + 3 * (b - z) ** 2; if (d < bd) { bd = d; best = ramp[t]; } }
  return best;
}
const DARK = 50; // the outline colours (0x1a1020, 0x16101f) are far below this
function convert(art, style) {
  const g = art.rows.map((r) => [...r.padEnd(16, '.')].map((ch) => (ch === '.' ? null : art.palette[parseInt(ch, 36)].replace('0x', ''))));
  const at = (x, y) => (g[y] && g[y][x]) || null;
  const px = [];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let c = at(x, y); if (!c) continue;
    if (lum(c) < DARK) {
      let outer = false; const near = {};
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const n = at(x + a, y + b); if (!n) outer = true; else if (lum(n) >= DARK) near[n] = (near[n] || 0) + 1; }
      if (outer) continue; // the outer outline goes
      const top = Object.entries(near).sort((p, q) => q[1] - p[1])[0];
      if (!top) continue;
      c = hex(rgb(top[0]).map((v) => v * 0.5)); // a line inside: a darker tone of the part beside it
    }
    px.push([x, y, c]);
  }
  if (style === 'B') for (const p of px) p[2] = snap(p[2], [0, 1, 2, 3]);
  if (style === 'C') for (const p of px) p[2] = snap(p[2], [1, 2]);
  const xs = px.map((p) => p[0]), ys = px.map((p) => p[1]); // centre it (an odd size leans half a pixel to the top-left)
  const dx = Math.floor((15 - Math.min(...xs) - Math.max(...xs)) / 2), dy = Math.floor((15 - Math.min(...ys) - Math.max(...ys)) / 2);
  return px.map(([x, y, c]) => [x + dx, y + dy, c]);
}
const ids = ['sharp_edge', 'heart_charm', 'lucky_coin', 'padded_vest', 'fire_bombs', 'ice_curse', 'mage_cloak', 'hourglass', 'war_banner', 'blood_chalice', 'excalibur', 'bloodlust_mask'];
const data = {
  frames: Object.fromEntries(Object.entries(rarities).map(([k, v]) => [k, v.frame])),
  icons: ids.map((id) => ({ id, name: items[id].name, rarity: items[id].rarity, today: today[id],
    A: convert(today[id], 'A'), B: convert(today[id], 'B'), C: convert(today[id], 'C') })),
};
const STYLES = [
  ['A', 'A: OUTLINE OFF', 'The old drawing with the black outline taken off and centred. Colours untouched.'],
  ['B', 'B: OUTLINE OFF + SHARED COLOURS', 'Same, and every colour is moved to one shared palette: the same gold, steel, red on every icon, at most 4 tones each.'],
  ['C', 'C: OUTLINE OFF + SHARED COLOURS, FLAT', 'Same shared palette but only 2 tones per material (colour + shadow, no highlights): the plainest.'],
];
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia item icons: style trial</title>
<meta name="claude:search" content="A style trial for the item icons of Dungeon of Soldia: six pixel-art item icons shown as they look today and redrawn in three shading styles without a black outline, each in its rarity frame. Pick the style you prefer and type a note. Also called the icon style pick.">
<style>
  :root { color-scheme: dark; }
  body { margin: 0; background: #0e0d1a; color: #f4e6c4; font: 15px/1.4 system-ui, sans-serif; }
  main { max-width: 430px; margin: 0 auto; padding: 16px 10px 60px; }
  h1 { font-size: 21px; margin: 8px 0 4px; }
  h2 { font-size: 16px; margin: 26px 0 4px; padding-top: 10px; border-top: 2px solid #2a3050; color: #e8b84e; }
  p.lead { color: #9aa3c0; margin: 0 0 10px; }
  ul.lead { color: #cfd3e6; margin: 0 0 12px; padding-left: 20px; } ul.lead li { margin-bottom: 5px; } ul.lead b { color: #f4e6c4; }
  .row { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; margin: 8px 0 4px; }
  .row canvas { display: block; margin: 0 auto; width: 60px; height: 60px; image-rendering: pixelated; }
  .row.small canvas { width: 40px; height: 40px; }
  .cap { font-size: 12px; color: #9aa3c0; margin: 8px 0 0; }
  button.pick { display: block; width: 100%; box-sizing: border-box; margin: 10px 0 0; padding: 12px; font: 700 14px system-ui, sans-serif; color: #f4e6c4; background: #141a2e; border: 2px solid #46507a; cursor: pointer; }
  button.pick.on { background: #e8b84e; border-color: #e8b84e; color: #0e0d1a; }
  button.pick:focus-visible { outline: 2px solid #f4e6c4; outline-offset: 2px; }
  textarea { display: block; width: 100%; box-sizing: border-box; margin-top: 8px; min-height: 80px; background: #141a2e; color: #f4e6c4; border: 2px solid #46507a; padding: 8px; font: inherit; resize: vertical; }
  textarea:focus { outline: none; border-color: #e8b84e; }
  .status, .saved { font-size: 13px; color: #9aa3c0; min-height: 18px; margin: 4px 0 0; } .ok { color: #5fe36a; } .bad { color: #f25a4a; }
</style></head><body><main>
<h1>Item icons: style trial</h1>
<p class="lead">Round 2. You said round 1 was too bevelled, filled the box, and the old design read clearer. So this round keeps the OLD drawings and only cleans them up, three ways:</p>
<ul class="lead">
<li><b>No black outline:</b> the outer outline is taken off. Black lines inside a drawing become a darker tone of the part next to them.</li>
<li><b>Always centred:</b> each drawing is moved to the middle, and the frame's light line now runs on all four sides.</li>
<li><b>Shapes and shading:</b> the old ones, untouched. No added bevel, and the drawings are a little smaller in the box because the outline is gone.</li>
</ul>
<p class="status" id="status" aria-live="polite">Connecting…</p>
<h2 style="color:#9aa3c0">TODAY</h2>
<div class="row" id="row-today"></div>
<div id="styles"></div>
<h2>Note</h2>
<textarea id="general" aria-label="Your note" placeholder="For example: B, but the sword is too thin…"></textarea><p class="saved" id="saved"></p>
</main>
<script>
const DATA = ${JSON.stringify(data)}, STYLES = ${JSON.stringify(STYLES)};
const COL = 'iconStyle2', KEY = 'soldia-icon-style2';
let pick = '', note = '', db = null;
function local(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || 'null'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return null; } }
function frame(f, even) {
  const N = 20, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  cv.put = (x, y, col) => { c.fillStyle = '#' + col.replace('0x', ''); c.fillRect(x, y, 1, 1); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1, corner = (x === 0 || x === N - 1) && (y === 0 || y === N - 1);
    const hi = x === 1 || y === 1 || (even && (x === N - 2 || y === N - 2));
    if (!corner) cv.put(x, y, edge ? f.edge : hi ? f.hi : f.fill);
  }
  if (f.stud) for (const [x, y] of [[1, 1], [N - 2, 1], [1, N - 2], [N - 2, N - 2]]) cv.put(x, y, f.stud);
  return cv;
}
function add(row, icon, style) {
  const cv = frame(DATA.frames[icon.rarity], style !== 'today');
  if (style === 'today') icon.today.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') cv.put(x + 2, y + 2, icon.today.palette[parseInt(ch, 36)]); }));
  else for (const [x, y, col] of icon[style]) cv.put(x + 2, y + 2, col);
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', icon.name + (style === 'today' ? ', today' : ', style ' + style));
  row.appendChild(cv);
}
for (const icon of DATA.icons) add(document.getElementById('row-today'), icon, 'today');
const box = document.getElementById('styles'), btn = {};
for (const [k, title, text] of STYLES) {
  const h = document.createElement('h2'); h.textContent = title; box.appendChild(h);
  const p = document.createElement('p'); p.className = 'lead'; p.textContent = text; box.appendChild(p);
  const row = document.createElement('div'); row.className = 'row'; box.appendChild(row);
  for (const icon of DATA.icons) add(row, icon, k);
  const cap = document.createElement('p'); cap.className = 'cap'; cap.textContent = 'Smaller, as in the fight:'; box.appendChild(cap);
  const small = document.createElement('div'); small.className = 'row small'; box.appendChild(small);
  for (const icon of DATA.icons) add(small, icon, k);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pick'; b.addEventListener('click', () => setPick(k)); box.appendChild(b); btn[k] = b;
}
const ta = document.getElementById('general'), saved = document.getElementById('saved'), st = document.getElementById('status');
function render() { for (const k in btn) { btn[k].className = 'pick' + (pick === k ? ' on' : ''); btn[k].textContent = pick === k ? 'PICKED ' + k : 'I PICK ' + k; btn[k].setAttribute('aria-pressed', String(pick === k)); } if (document.activeElement !== ta) ta.value = note; }
const keep = () => local({ pick, note });
async function put(id, value, el) {
  keep();
  if (!db) { el.textContent = 'Kept in this browser only (not saved online)'; el.className = el.className.split(' ')[0] + ' bad'; return; }
  try { const ref = db.collection(COL).doc(id); if (!value) await ref.delete(); else await ref.set(Object.assign({ updatedAt: new Date().toISOString() }, value)); el.textContent = 'Saved'; el.className = el.className.split(' ')[0] + ' ok'; }
  catch (e) { el.textContent = 'Could not save: ' + (e && e.message ? e.message : 'try again'); el.className = el.className.split(' ')[0] + ' bad'; }
}
function setPick(k) { pick = pick === k ? '' : k; render(); put('pick', pick ? { pick } : null, st); }
let t = null;
const saveNote = () => { note = ta.value; put('general', note.trim() ? { text: note } : null, saved); };
ta.addEventListener('input', () => { saved.textContent = 'Typing…'; saved.className = 'saved'; clearTimeout(t); t = setTimeout(() => { t = null; saveNote(); }, 900); });
ta.addEventListener('blur', () => { if (t) { clearTimeout(t); t = null; saveNote(); } });
const was = local() || {}; pick = was.pick || ''; note = was.note || ''; render();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { st.textContent = 'Your pick stays in this browser (sign in to claude.ai to save it)'; st.classList.add('bad'); return; }
  st.textContent = 'Your pick saves automatically';
  db.collection(COL).onSnapshot((snap) => { let p = '', n = ''; for (const d of snap.docs) { const v = d.data() || {}; if (d.id === 'pick') p = v.pick || ''; if (d.id === 'general') n = v.text || ''; } pick = p; note = n; keep(); render(); });
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB');
