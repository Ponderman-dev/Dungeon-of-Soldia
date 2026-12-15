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
// Round 5 (now): round 4 was 'very squarish, straight edges pushed too far'. The page shows 3 rows to point at:
// ROUND (round 3), BETWEEN (new) and SQUARE (round 4). db collection `iconStyle5`: doc `pick` { pick: 'R' | 'N' | 'Q' }, `general` { text }.
// Usage: node docs/proposals/skill-fx/make-icon-styles.mjs <out.html>
import fs from 'node:fs';

const out = process.argv[2];
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f, 'utf8'));
const today = read('itemIcons.json'), items = read('items.json'), rarities = read('rarities.json');

// Shared palette. Letter -> colour: CAPITAL = highlight, small = the colour, the third letter = its shadow.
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
const NEW = { // round 5: between the two
  sharp_edge: ['................', '................', '............Ss..', '...........Ssz..', '..........Ssz...', '.........Ssz....', '........Ssz.....', '...G...Ssz......', '...gG.Ssz.......', '....ggg.........', '....Wjgg........', '...wv.jj........', '..wv............', '..Gj............', '................', '................'],
  heart_charm: ['................', '................', '.......Gg.......', '.......gj.......', '...rrrr..rrrr...', '..rRRrr..rrrrr..', '..rRrrrrrrrrre..', '..rrrrrrrrrrre..', '..rrrrrrrrrree..', '...rrrrrrrree...', '....rrrrrree....', '.....rrrree.....', '......rree......', '.......ee.......', '................', '................'],
  lucky_coin: ['................', '................', '......gggg......', '....GGGggggg....', '...Gggggggggg...', '...ggggnngggg...', '..ggggnnnngggj..', '..ggggnnnbgggj..', '..gggggbbggggj..', '..gggggggggggj..', '...gggggggggj...', '...ggggggggjj...', '....ggggjjjj....', '......jjjj......', '................', '................'],
  padded_vest: ['................', '................', '...Ll......ll...', '..Llll....lllm..', '..lllll..llllm..', '..lllllllllllm..', '..lllllllllllm..', '...lllllllllm...', '...mmmmmmmmmm...', '...lllllllllm...', '...lllllllllm...', '...mmmmmmmmmm...', '...lllllllllm...', '....mmmmmmmm....', '................', '................'],
  fire_bombs: ['................', '................', '...........wYA..', '........ssw.A...', '....kkkkkk......', '...kKKkkkkk.....', '..kKkkkkkkkk....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkqq....', '...kkkkkkqq.....', '....qqqqqq......', '................', '................'],
  ice_curse: ['................', '................', '...cccccccccc...', '..cCCccccccccx..', '..cCcccccccccx..', '..cccccccccccx..', '..ccXXccccXXcx..', '..ccXXccccXXcx..', '..cccccXXccccx..', '...cccccccccx...', '....cccccccx....', '....cc.cc.cx....', '....cc.cc.cx....', '....xx.xx.xx....', '................', '................'],
};
const ROUND = { // round 3
  sharp_edge: ['................', '................', '............Ss..', '...........Ssz..', '..........Ssz...', '.........Ssz....', '........Ssz.....', '...G...Ssz......', '...gG.Ssz.......', '....ggg.........', '....Wjgg........', '...wv.jj........', '..wv............', '..Gj............', '................', '................'],
  heart_charm: ['................', '................', '.......Gg.......', '.......gj.......', '...rrr....rrr...', '..rRRrr..rrrrr..', '..rRrrrrrrrrrr..', '..rrrrrrrrrrre..', '..rrrrrrrrrree..', '...rrrrrrrree...', '....rrrrrree....', '.....rrrree.....', '......rree......', '.......ee.......', '................', '................'],
  lucky_coin: ['................', '................', '......gggg......', '....GGGggggg....', '...GGgggggggg...', '...Ggggggggg....'.slice(0, 13) + '...', '..gggggnnggggg..', '..ggggnnnngggj..', '..ggggnnnbgggj..', '..gggggnbggggj..', '...gggggggggj...', '...ggggggggjj...', '....ggggjjjj....', '......jjjj......', '................', '................'],
  padded_vest: ['................', '................', '...Ll......ll...', '..LLll....lllm..', '..lllll..llllm..', '..lllllllllllm..', '..lllllllllllm..', '...lllllllllm...', '...mmmmmmmmmm...', '...lllllllllm...', '...lllllllllm...', '...mmmmmmmmmm...', '...lllllllllm...', '...mmmmmmmmmm...', '................', '................'],
  fire_bombs: ['................', '................', '...........wYA..', '........ssw.A...', '....kkkkkk......', '...kKKkkkkk.....', '..kKkkkkkkkk....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkqq....', '..kkkkkkkqqq....', '...kkkqqqqq.....', '....qqqqqq......', '................', '................'],
  ice_curse: ['................', '................', '....cccccccc....', '...cCCccccccc...', '..cCcccccccccx..', '..cccccccccccx..', '..ccXXccccXXcx..', '..ccXXccccXXcx..', '..cccccccccccx..', '...ccccXXcccx...', '....cccccccx....', '....cc.cc.cx....', '....cc.cc.cx....', '....x..xx..x....', '................', '................'],
};
const SQUARE = { // round 4
  sharp_edge: ['................', '................', '............Ss..', '...........Ssz..', '..........Ssz...', '.........Ssz....', '........Ssz.....', '...G...Ssz......', '...gG.Ssz.......', '....ggg.........', '....Wjgg........', '...wv.jj........', '..wv............', '..Gj............', '................', '................'],
  heart_charm: ['................', '................', '.......Gg.......', '.......gj.......', '...rrrr..rrrr...', '..rRRrrrrrrrre..', '..rrrrrrrrrrre..', '..rrrrrrrrrrre..', '..rrrrrrrrrrre..', '...rrrrrrrree...', '....rrrrrree....', '.....rrrree.....', '......rree......', '.......ee.......', '................', '................'],
  lucky_coin: ['................', '................', '......gggg......', '....GGGggggg....', '...Gggggggggg...', '..gggggnnggggg..', '..ggggnnnngggg..', '..ggggnnnbgggg..', '..gggggbbggggg..', '..jggggggggggj..', '..jjggggggggjj..', '...jjjggggjjj...', '....jjjjjjjj....', '......jjjj......', '................', '................'],
  padded_vest: ['................', '................', '..LLl......llm..', '..llll....lllm..', '..lllll..llllm..', '..lllllllllllm..', '...lllllllllm...', '...lllllllllm...', '...mmmmmmmmmm...', '...lllllllllm...', '...lllllllllm...', '...mmmmmmmmmm...', '...lllllllllm...', '...mmmmmmmmmm...', '................', '................'],
  fire_bombs: ['................', '................', '...........wYA..', '........ssw.A...', '....kkkkkk......', '...kKKkkkkk.....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '..kkkkkkkkkq....', '...qqqqqqqq.....', '....qqqqqq......', '................', '................'],
  ice_curse: ['................', '................', '...cccccccccc...', '..cCCccccccccx..', '..cccccccccccx..', '..cccccccccccx..', '..ccXXccccXXcx..', '..ccXXccccXXcx..', '..cccccXXccccx..', '....cccccccx....', '....cXcXXcXx....', '....cXcXXcXx....', '....cccccccx....', '....xxxxxxxx....', '................', '................'],
};
const ids = Object.keys(NEW);
for (const set of [NEW, ROUND, SQUARE]) for (const id of ids) { // the recipe's size + centre rule, checked
  const m = set[id]; if (m.length !== 16 || m.some((r) => r.length !== 16)) throw new Error('bad size ' + id);
  let x0 = 16, x1 = -1, y0 = 16, y1 = -1;
  m.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; if (!PAL[ch]) throw new Error(id + ': no colour ' + ch); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
  if (x0 + x1 !== 15 || y0 + y1 !== 15) throw new Error(`${id} is not centred: x ${x0}..${x1}, y ${y0}..${y1}`);
}
const pixels = (m) => m.flatMap((r, y) => [...r].map((ch, x) => (ch === '.' ? null : [x, y, PAL[ch]])).filter(Boolean));
const data = {
  frames: Object.fromEntries(Object.entries(rarities).map(([k, v]) => [k, v.frame])),
  icons: ids.map((id) => ({ id, name: items[id].name, rarity: items[id].rarity, today: today[id], R: pixels(ROUND[id]), N: pixels(NEW[id]), Q: pixels(SQUARE[id]) })),
};
const STYLES = [
  ['R', '1: ROUND (round 3)', 'The one you called way clearer but roundish.'],
  ['N', '2: BETWEEN (new)', 'Natural shapes with only the corners softened, and a thin straight shadow.'],
  ['Q', '3: SQUARE (round 4)', 'The one you called very squarish.'],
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
<p class="lead">Round 5. Round 3 felt roundish and round 4 felt squarish, so the new row sits between them. All three are here so you can point at one:</p>
<ul class="lead">
<li><b>1: Round</b> is round 3, <b>3: Square</b> is round 4, <b>2: Between</b> is new.</li>
<li><b>Between</b> uses each object's natural shape (the heart has lobes, the skull has cut corners, the bomb is round) with a thin shadow on the right and bottom.</li>
<li>All three keep your rules: no black outline, exactly centred, one colour set, the same amount of shading on every icon.</li>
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
const COL = 'iconStyle5', KEY = 'soldia-icon-style5';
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
