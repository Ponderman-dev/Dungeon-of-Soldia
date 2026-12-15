// ITEM ICON BATCH REVIEW (session 72 on): one batch of redrawn item icons, old next to new, each in its rarity frame
// at x3 (reward card size) + the new one small (as in the fight). One note box (db collection `iconBatch<N>`, doc
// `general` { text }). The new icons come from scripts/art/item-icons.mjs (the real build, no copy of the rules);
// the old ones from git (the commit before the batches started). Published over the review page (CLAUDE.md: reuse).
// Usage: node docs/proposals/skill-fx/make-icon-batch.mjs <out.html> <batch number> <id> <id> ...
//        add --new <file.json> ({ id: { palette, rows } }) to show trial icons that are not in the game yet.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { buildAll } from '../../../scripts/art/item-icons.mjs';

const argv = process.argv.slice(2); const at = argv.indexOf('--new');
const trial = at < 0 ? {} : JSON.parse(fs.readFileSync(argv.splice(at, 2)[1], 'utf8'));
const [out, batch, ...ids] = argv;
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f, 'utf8'));
const items = read('items.json'), rarities = read('rarities.json'), built = { ...read('itemIcons.json'), ...buildAll(), ...trial };
const OLD_COMMIT = '7d2a95d'; // session 71's end: 114 icons still in the old style
const old = JSON.parse(execSync(`git -C ${root} show ${OLD_COMMIT}:src/data/itemIcons.json`, { maxBuffer: 1e8 }));
const data = {
  frames: Object.fromEntries(Object.entries(rarities).map(([k, v]) => [k, v.frame])),
  icons: ids.map((id) => { if (!built[id]) throw new Error('no new icon: ' + id); const it = items[id] || { name: id.replace(/_/g, ' '), rarity: 'common' }; return { id, name: it.name, rarity: rarities[it.rarity] ? it.rarity : 'common', old: old[id], now: built[id] }; }),
};

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia item icons: batch review</title>
<meta name="claude:search" content="A review page for redrawn item icons of the game Dungeon of Soldia. Each pixel-art item icon is shown as it was before next to its new drawing, inside its rarity frame, plus a small version as seen in a fight. Type a note about what to change. Also called the icon batch review.">
<style>
  :root { color-scheme: dark; }
  body { margin: 0; background: #0e0d1a; color: #f4e6c4; font: 15px/1.4 system-ui, sans-serif; }
  main { max-width: 430px; margin: 0 auto; padding: 16px 10px 60px; }
  h1 { font-size: 21px; margin: 8px 0 4px; }
  h2 { font-size: 16px; margin: 26px 0 4px; padding-top: 10px; border-top: 2px solid #2a3050; color: #e8b84e; }
  p.lead { color: #9aa3c0; margin: 0 0 10px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .card { background: #141a2e; border: 2px solid #2a3050; padding: 6px 6px 8px; min-width: 0; }
  .card h3 { font-size: 13px; margin: 0 0 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pair { display: flex; align-items: flex-end; gap: 6px; }
  .pair figure { margin: 0; text-align: center; font-size: 11px; color: #9aa3c0; }
  .pair canvas { display: block; width: 60px; height: 60px; image-rendering: pixelated; margin-bottom: 2px; }
  .pair canvas.small { width: 40px; height: 40px; }
  textarea { display: block; width: 100%; box-sizing: border-box; margin-top: 8px; min-height: 110px; background: #141a2e; color: #f4e6c4; border: 2px solid #46507a; padding: 8px; font: inherit; resize: vertical; }
  textarea:focus { outline: none; border-color: #e8b84e; }
  .status, .saved { font-size: 13px; color: #9aa3c0; min-height: 18px; margin: 4px 0 0; } .ok { color: #5fe36a; } .bad { color: #f25a4a; }
</style></head><body><main>
<h1>Item icons: polished</h1>
<p class="lead">${data.icons.length} icons. OLD is today's icon, NEW is the same drawing polished (centred, shared colours, small fixes), the small one is the fight size. Zoom in, then write what to change in the note box at the bottom (name the icon).</p>
<p class="status" id="status" aria-live="polite">Connecting…</p>
<div class="grid" id="grid"></div>
<h2>Note</h2>
<textarea id="general" aria-label="Your note" placeholder="Which icons to fix, and what is wrong with them…"></textarea><p class="saved" id="saved"></p>
</main>
<script>
const DATA = ${JSON.stringify(data)};
const COL = 'iconBatch${batch}', KEY = 'soldia-icon-batch${batch}';
let note = '', db = null;
function local(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || 'null'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return null; } }
function framed(icon, art, label, small) {
  const N = 20, f = DATA.frames[icon.rarity], cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  const put = (x, y, col) => { c.fillStyle = '#' + col.replace('0x', ''); c.fillRect(x, y, 1, 1); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1, corner = (x === 0 || x === N - 1) && (y === 0 || y === N - 1);
    const hi = x === 1 || y === 1 || x === N - 2 || y === N - 2;
    if (!corner) put(x, y, edge ? f.edge : hi ? f.hi : f.fill);
  }
  if (f.stud) for (const [x, y] of [[1, 1], [N - 2, 1], [1, N - 2], [N - 2, N - 2]]) put(x, y, f.stud);
  art.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') put(x + 2, y + 2, art.palette[parseInt(ch, 36)]); }));
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', icon.name + ', ' + label); if (small) cv.className = 'small';
  const fig = document.createElement('figure'); fig.appendChild(cv); fig.appendChild(document.createTextNode(small ? 'small' : label)); return fig;
}
const grid = document.getElementById('grid');
for (const icon of DATA.icons) {
  const card = document.createElement('div'); card.className = 'card';
  const h = document.createElement('h3'); h.textContent = icon.name; card.appendChild(h);
  const pair = document.createElement('div'); pair.className = 'pair';
  pair.append(framed(icon, icon.old, 'OLD'), framed(icon, icon.now, 'NEW'), framed(icon, icon.now, 'NEW', true));
  card.appendChild(pair); grid.appendChild(card);
}
const ta = document.getElementById('general'), saved = document.getElementById('saved'), st = document.getElementById('status');
const show = () => { if (document.activeElement !== ta) ta.value = note; };
async function save() {
  note = ta.value; local({ note });
  if (!db) { saved.textContent = 'Kept in this browser only (not saved online)'; saved.className = 'saved bad'; return; }
  try { const ref = db.collection(COL).doc('general'); if (!note.trim()) await ref.delete(); else await ref.set({ text: note, updatedAt: new Date().toISOString() }); saved.textContent = 'Saved'; saved.className = 'saved ok'; }
  catch (e) { saved.textContent = 'Could not save: ' + (e && e.message ? e.message : 'try again'); saved.className = 'saved bad'; }
}
let t = null;
ta.addEventListener('input', () => { saved.textContent = 'Typing…'; saved.className = 'saved'; clearTimeout(t); t = setTimeout(() => { t = null; save(); }, 900); });
ta.addEventListener('blur', () => { if (t) { clearTimeout(t); t = null; save(); } });
note = (local() || {}).note || ''; show();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { st.textContent = 'Your note stays in this browser (sign in to claude.ai to save it)'; st.classList.add('bad'); return; }
  st.textContent = 'Your note saves automatically';
  db.collection(COL).onSnapshot((snap) => { let n = ''; for (const d of snap.docs) if (d.id === 'general') n = (d.data() || {}).text || ''; note = n; local({ note }); show(); });
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB');
