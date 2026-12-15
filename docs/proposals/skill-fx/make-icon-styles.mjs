// ITEM ICON STYLE TRIAL, ROUND 3 (session 71, step 2 of the item icon redo). The user's rules: no black outline,
// always centred, one design language, ONE shading style. Rejected so far (both in git history):
//   round 1 = new shapes + shading by an edge rule ('too bevely, tries to fit the box, coin not round');
//   round 2 = the old drawings converted ('still more gap on the right, still inconsistent: we need a new design').
// Round 3 = NEW drawings, hand drawn with the old ones' clear shapes, under one recipe:
//   - the drawing's box is an EVEN size (12x12 here, never above 14) in the exact middle, so both gaps are equal;
//   - colours only from the shared palette below; per material: the colour, ONE STRAIGHT shadow band (right side /
//     bottom), ONE short highlight line top-left (never a full bevel edge, never a curved shadow); no outline;
//   - shapes: straight sides, square corners, 45 degree cuts (round 3 was 'way clearer but still roundish',
//     shapes and shading both; this is round 4, db `iconStyle4`).
// The frame shown for NEW has its light line on all 4 sides (inside exactly 16x16).
// Round 10 (now): 'try change to black outline': row K = the same drawings with the edge in the game's outline colour,
// row E = the colour edge, to compare. db `iconStyle10`: pick 'K' | 'E'.
// Round 9: user's phone screenshots: 'shading feels like missing a pixel or an extra pixel'. Shadow + edge are now
// exact 1-pixel rules (see pixels()), highlights are one small straight mark. db `iconStyle9`.
// Round 8: 'heart and coin look weird and messy, prioritise neat and tidy': clean heart (no clasp), clean coin
// (symmetric flat clover, thin shadow), and the colour edge is ADDED BY ONE RULE (never hand drawn). db `iconStyle8`.
// Round 7: the user picked the COLOUR EDGE row of round 6 ('colour edge is good, make some slimmer, bomb and
// coin real circles'): only row E is shown, coin + bomb are true circles, heart / vest / skull narrower. db `iconStyle7`.
// Round 6: 'still not it; draw everything differently, like another version / variation of the old icons, but
// balanced'. Each old icon redrawn with its own subject, 14x14 incl. an edge ring; rows: P = no outline, E = colour edge.
// db collection `iconStyle6`: doc `pick` { pick: 'P' | 'E' }, `general` { text }.
// Round 5 (in git history): round 4 was 'very squarish, straight edges pushed too far'. The page shows 3 rows to point at:
// ROUND (round 3), BETWEEN (new) and SQUARE (round 4). db collection `iconStyle5`: doc `pick` { pick: 'R' | 'N' | 'Q' }, `general` { text }.
// Usage: node docs/proposals/skill-fx/make-icon-styles.mjs <out.html>
import fs from 'node:fs';

const out = process.argv[2];
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f, 'utf8'));
const today = read('itemIcons.json'), items = read('items.json'), rarities = read('rarities.json');

// Shared palette. Letter -> colour: CAPITAL = highlight, small = the colour, the third letter = its shadow.
// '#' = the edge ring (where the old icons had their black outline): dropped in row 1, in row 2 painted in the
// DEEP tone of the part it touches.
const PAL = {
  S: 'e8eef5', s: 'aab4c4', z: '6d7890', // steel
  G: 'fff0a0', g: 'f2b632', j: 'b8791c', // gold
  W: 'd9a066', w: 'a8703a', v: '70431f', // wood
  L: 'e0b080', l: 'b9855a', m: '84593a', // leather
  R: 'ff8a80', r: 'e23b3b', e: 'a01f2e', // red
  N: 'a6f08a', n: '4fc254', b: '2b8a3e', // green
  C: 'e0fbff', c: '7fe0f5', x: '3aa3cf', X: '256a96', // ice (+ deep)
  K: 'a4aac0', k: '6a7088', q: '464c62', // dark iron
  Y: 'ffe94d', A: 'ff8a2a', // spark
};
const DEEP = [['Ssz', '444c66'], ['Ggj', '7a4a12'], ['Wwv', '482a14'], ['Llm', '573821'], ['Rre', '6a1424'], ['Nnb', '1a5a2e'], ['CcxX', '1d4f78'], ['Kkq', '2e3348'], ['YA', '7e2f10']];
const deepOf = (ch) => (DEEP.find(([set]) => set.includes(ch)) || [])[1];
const NEW = { // round 9: each old icon's own subject, redrawn balanced, the edge ring is added by the script
  sharp_edge: ['................', '................', '............ss..', '...........sSs..', '..........sSs...', '.........sSs....', '........sSs.....', '...gg..sSs......', '....ggsSs.......', '.....gg.........', '....wwgg........', '...ww..gg.......', '..gg............', '..gg............', '................', '................'],
  heart_charm: ['................', '................', '................', '...rrr....rrr...', '..rRRrr..rrrrr..', '..rrrrrrrrrrrr..', '..rrrrrrrrrrrr..', '..rrrrrrrrrrrr..', '...rrrrrrrrrr...', '....rrrrrrrr....', '.....rrrrrr.....', '......rrrr......', '.......rr.......', '................', '................', '................'],
  lucky_coin: ['................', '................', '......gggg......', '....gGGggggg....', '...gggggggggg...', '...ggnnggnngg...', '..gggnnnnnnggg..', '..ggggnnnngggg..', '..ggggnnnngggg..', '..gggnnnnnnggg..', '...ggnnggnngg...', '...gggggggggg...', '....gggggggg....', '......gggg......', '................', '................'],
  padded_vest: ['................', '................', '...ll......ll...', '...lll....lll...', '...llll..llll...', '...lLLlllllll...', '...lvllllllvl...', '...llllllllll...', '...lvllllllvl...', '...llllllllll...', '...lvllGgllvl...', '...llllggllll...', '...llllllllll...', '...llllllllll...', '................', '................'],
  fire_bombs: ['................', '................', '..........YA....', '........wwY.....', '......kkkk......', '.....kKKkkk.....', '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '....kkkkkkkk....', '.....kkkkkk.....', '......kkkk......', '................', '................'],
  ice_curse: ['................', '................', '................', '.....cccccc.....', '....cCCccccc....', '....cccccccc....', '....cXXccXXc....', '....cXXccXXc....', '....cccXXccc....', '....cccccccc....', '.....cccccc.....', '.....cXccXc.....', '.....cXccXc.....', '................', '................', '................'],
};
const ids = Object.keys(NEW);
// SHADOW and EDGE are never drawn by hand (round 8's hand shading had 'a missing or an extra pixel'). The maps hold
// only each part's colour + a small highlight; then two exact rules run on every icon:
//   shadow = the drawing's rim pixels that face down-right (away from the light, see facesAway): always exactly
//            ONE pixel thick and unbroken;
//   edge   = every empty pixel directly left / right / above / below the drawing, in the DEEP tone of the part it
//            touches: always exactly ONE pixel thick, no doubled corners.
const SHADOW = { s: 'z', g: 'j', w: 'v', l: 'm', r: 'e', n: 'b', c: 'x', k: 'q' };
// Is this pixel on the drawing's rim AND facing away from the light (down-right)? The facing is measured over a
// 5x5 neighbourhood (which way is 'outside' from here), so the band never skips a pixel on a curve.
function facesAway(at, x, y) {
  if (at(x + 1, y) && at(x - 1, y) && at(x, y + 1) && at(x, y - 1)) return false; // not on the rim
  let nx = 0, ny = 0;
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (!at(x + a, y + b)) { nx += a; ny += b; }
  const len = Math.hypot(nx, ny);
  return len > 0 && (nx + ny) / (len * Math.SQRT2) > 0.5;
}
function pixels(m0, black) {
  const at = (x, y) => (m0[y] && m0[y][x] && m0[y][x] !== '.' ? m0[y][x] : null);
  const px = [];
  for (let y = -1; y <= 16; y++) for (let x = -1; x <= 16; x++) {
    let ch = at(x, y);
    if (ch) {
      if (SHADOW[ch] && facesAway(at, x, y)) ch = SHADOW[ch];
      if (!PAL[ch]) throw new Error('no colour ' + ch); px.push([x, y, PAL[ch]]); continue;
    }
    const near = {};
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = at(x + a, y + b); if (n && deepOf(n)) near[deepOf(n)] = (near[deepOf(n)] || 0) + 1; }
    const top = Object.entries(near).sort((p, q) => q[1] - p[1])[0];
    if (top) px.push([x, y, black ? '1a1020' : top[0]]); // 1a1020 = the game's outline colour (pixelArt.js OUTLINE)
  }
  const xs = px.map((p) => p[0]), ys = px.map((p) => p[1]); // balance: exactly centred, or the build stops
  const sx = 15 - Math.min(...xs) - Math.max(...xs), sy = 15 - Math.min(...ys) - Math.max(...ys);
  if (sx % 2 || sy % 2) throw new Error(`cannot centre (odd size): x ${Math.min(...xs)}..${Math.max(...xs)} y ${Math.min(...ys)}..${Math.max(...ys)}`);
  if (Math.max(...xs) - Math.min(...xs) > 15 || Math.max(...ys) - Math.min(...ys) > 15) throw new Error('too big');
  return px.map(([x, y, c]) => [x + sx / 2, y + sy / 2, c]);
}
for (const id of ids) if (NEW[id].length !== 16 || NEW[id].some((r) => r.length !== 16)) throw new Error('bad size ' + id);
const tryPixels = (id, black) => { try { return pixels(NEW[id], black); } catch (e) { console.error(id + ': ' + e.message); process.exitCode = 1; return []; } };
const data = {
  frames: Object.fromEntries(Object.entries(rarities).map(([k, v]) => [k, v.frame])),
  icons: ids.map((id) => ({ id, name: items[id].name, rarity: items[id].rarity, today: today[id], K: tryPixels(id, true), E: tryPixels(id, false) })),
};
const STYLES = [
  ['K', '1: BLACK OUTLINE', 'The same drawings with the game\'s usual dark outline (the one the old icons and the characters have).'],
  ['E', '2: COLOUR EDGE', 'The same drawings with the edge in each part\'s own dark colour (round 9).'],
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
<p class="lead">Round 10. You asked to try a black outline. Both rows are the same drawings; only the edge colour differs:</p>
<ul class="lead">
<li><b>1: Black outline</b> uses the same dark outline colour as the old icons and the characters in the fight.</li>
<li><b>2: Colour edge</b> is round 9, for comparison.</li>
<li>Everything else is unchanged: one-pixel edge and shadow placed by rule, exact centring, one colour set.</li>
</ul>
<p class="status" id="status" aria-live="polite">Connecting…</p>
<h2 style="color:#9aa3c0">TODAY</h2>
<div class="row" id="row-today"></div>
<div id="styles"></div>
<h2>Note</h2>
<textarea id="general" aria-label="Your note" placeholder="What to change before I redo all of them…"></textarea><p class="saved" id="saved"></p>
</main>
<script>
const DATA = ${JSON.stringify(data)}, STYLES = ${JSON.stringify(STYLES)};
const COL = 'iconStyle10', KEY = 'soldia-icon-style10';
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
function render() { for (const k in btn) { btn[k].className = 'pick' + (pick === k ? ' on' : ''); btn[k].textContent = pick === k ? 'PICKED' : 'I PICK THIS ONE'; btn[k].setAttribute('aria-pressed', String(pick === k)); } if (document.activeElement !== ta) ta.value = note; }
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
