// ITEM ICON STYLE TRIAL (session 71, step 2 of the item icon redo). The user's rules: no black outline, always
// centred, one design language, ONE shading style (never one icon detailed and the next one plain).
// How the trial keeps that: each icon is drawn ONCE as a flat MATERIAL MAP (one letter per material, 14x14 in the
// middle of the 16x16), every colour comes from ONE shared palette (4 tones per material), and the SHADING IS A RULE
// run by this script, never painted by hand. The 3 styles are 3 rules on the same 6 maps. The frame shown for the
// new styles has its light line on all 4 sides, so its inside is exactly 16x16 and the icon sits dead centre.
// db collection `iconStyle`: doc `pick` { pick: 'A' | 'B' | 'C' }, `general` { text }.
// Usage: node docs/proposals/skill-fx/make-icon-styles.mjs <out.html>
import fs from 'node:fs';

const out = process.argv[2];
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f, 'utf8'));
const today = read('itemIcons.json'), items = read('items.json'), rarities = read('rarities.json');

// Shared palette: material letter -> [light, base, shadow, rim]
const MAT = {
  s: ['e8eef5', 'aab4c4', '6d7890', '444c66'], // steel
  g: ['fff0a0', 'f2b632', 'b8791c', '7a4a12'], // gold
  w: ['d9a066', 'a8703a', '70431f', '482a14'], // wood
  l: ['e0b080', 'b9855a', '84593a', '573821'], // leather
  r: ['ff8a80', 'e23b3b', 'a01f2e', '6a1424'], // red
  n: ['a6f08a', '4fc254', '2b8a3e', '1a5a2e'], // green
  c: ['e0fbff', '7fe0f5', '3aa3cf', '256a96'], // ice
  k: ['8a90a6', '5a6078', '3d4258', '2a2e40'], // dark iron
  a: ['ffd27a', 'ff8a2a', 'c24f14', '7e2f10'], // fire orange
  y: ['ffffd0', 'ffe94d', 'e0a820', '9a6f14'], // spark yellow
};
const MAPS = {
  sharp_edge: ['................', '.............ss.', '...........ssss.', '..........ssss..', '.........ssss...', '........ssss....', '..gg...ssss.....', '..ggg.ssss......', '...gggsss.......', '....gggg........', '...wwgggg.......', '..www..ggg......', '.www....gg......', '.gg.............', '.gg.............', '................'],
  heart_charm: ['................', '................', '...rrr....rrr...', '..rrrrr..rrrrr..', '.rrrrrrrrrrrrrr.', '.rrrrrrrrrrrrrr.', '.rrrrrrrrrrrrrr.', '.rrrrrrrrrrrrrr.', '..rrrrrrrrrrrr..', '...rrrrrrrrrr...', '....rrrrrrrr....', '.....rrrrrr.....', '......rrrr......', '.......rr.......', '................', '................'],
  lucky_coin: ['................', '.....gggggg.....', '...gggggggggg...', '..gggggggggggg..', '..gggggnngggggg.'.slice(0, 16), '.gggggnnnngggggg'.slice(0, 15) + '.', '.gggnnnnnnnnggg.', '.gggnnnnnnnnggg.', '.gggnnnnnnnnggg.', '.gggggnnnnggggg.', '.ggggggnngggggg.', '..gggggggggggg..', '..gggggggggggg..', '...gggggggggg...', '.....gggggg.....', '................'],
  padded_vest: ['................', '..lll......lll..', '.lllll....lllll.', '.llllll..llllll.', '.llllllwwllllll.', '..lllllwwlllll..', '..lllllwwlllll..', '..lllllwwlllll..', '..lllllwwlllll..', '..lllllwwlllll..', '..lllllwwlllll..', '..gggggggggggg..', '..lllllwwlllll..', '..lllllwwlllll..', '..lllllwwlllll..', '................'],
  fire_bombs: ['................', '...........ay...', '.........ww.yya.', '........w...a...', '......ssss......', '....kkkkkkkk....', '...kkkkkkkkkk...', '..kkkkkkkkkkkk..', '..kkkkkkkkkkkk..', '..kkkkkkkkkkkk..', '..kkkkkkkkkkkk..', '..kkkkkkkkkkkk..', '..kkkkkkkkkkkk..', '...kkkkkkkkkk...', '....kkkkkkkk....', '................'],
  ice_curse: ['................', '.......cc.......', '......cccc......', '.....cccccc.....', '.....cccccc.....', '.cc..cccccc..cc.', '.ccc.cccccc.ccc.', '.ccc.cccccc.ccc.', '.ccc.cccccc.ccc.', '.ccc.cccccc.ccc.', '..cc.cccccc.cc..', '..cc.cccccc.cc..', '.....cccccc.....', '......cccc......', '.......cc.......', '................'],
};
for (const [id, m] of Object.entries(MAPS)) if (m.length !== 16 || m.some((r) => r.length !== 16)) throw new Error('bad map ' + id);

// The shading rules. A pixel's 'edge' = the neighbour is empty or another material. Light comes from the top-left.
const at = (m, x, y) => (m[y] && m[y][x] && m[y][x] !== '.' ? m[y][x] : null);
function shade(m, style) {
  const px = [];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const k = at(m, x, y); if (!k) continue;
    const lit = at(m, x - 1, y) !== k || at(m, x, y - 1) !== k;
    const dim = at(m, x + 1, y) !== k || at(m, x, y + 1) !== k;
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !at(m, x + a, y + b));
    let tone = 1;
    if (style === 'A') tone = dim && !lit ? 2 : 1;                       // FLAT: base + a shadow side
    if (style === 'B') tone = lit && !dim ? 0 : dim && !lit ? 2 : 1;     // SOFT: light side + base + shadow side
    if (style === 'C') tone = open ? 3 : lit && !dim ? 0 : 1;            // RIM: own-colour dark rim + light side
    px.push([x, y, MAT[k][tone]]);
  }
  return px;
}
const ids = Object.keys(MAPS);
const data = {
  frames: Object.fromEntries(Object.entries(rarities).map(([k, v]) => [k, v.frame])),
  icons: ids.map((id) => ({ id, name: items[id].name, rarity: items[id].rarity, today: today[id],
    A: shade(MAPS[id], 'A'), B: shade(MAPS[id], 'B'), C: shade(MAPS[id], 'C') })),
};
const STYLES = [
  ['A', 'A: FLAT', 'Two tones per material: the colour and one shadow side. The simplest and cleanest.'],
  ['B', 'B: SOFT', 'Three tones per material: a light side (top-left), the colour, a shadow side. A bit more depth.'],
  ['C', 'C: RIM', 'No black, but each part has a thin darker rim in its OWN colour, plus a light side. Parts stay easy to tell apart.'],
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
<p class="lead">Six icons redrawn three ways, to pick ONE shading style before all 120 are redone. Your rules are built in:</p>
<ul class="lead">
<li><b>No black outline.</b></li>
<li><b>Always centred:</b> every drawing is 14 by 14 in the exact middle, and the frame's light line now runs on all four sides.</li>
<li><b>One design language:</b> all colours come from one shared palette (the same gold, steel, wood everywhere).</li>
<li><b>One shading style:</b> I only draw the flat shape. The shading is added by one rule for every icon, so no icon can end up more detailed than another.</li>
</ul>
<p class="status" id="status" aria-live="polite">Connecting…</p>
<h2 style="color:#9aa3c0">TODAY</h2>
<div class="row" id="row-today"></div>
<div id="styles"></div>
<h2>Note</h2>
<textarea id="general" aria-label="Your note" placeholder="For example: B, but the bomb is too dark…"></textarea><p class="saved" id="saved"></p>
</main>
<script>
const DATA = ${JSON.stringify(data)}, STYLES = ${JSON.stringify(STYLES)};
const COL = 'iconStyle', KEY = 'soldia-icon-style';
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
