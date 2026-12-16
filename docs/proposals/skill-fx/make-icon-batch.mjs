// ITEM ICON REVIEW (session 72): every polished item icon, old next to now, in its rarity frame at x3 (reward card
// size) + small (fight size). Each card has three buttons: OK / FIX / NEW (NEW = draw this one again from scratch).
// FIX opens a slot for that icon at the bottom of the page with a note box. db collection `iconReview<N>`: one doc
// per item id { mark: 'ok' | 'fix' | 'new', note }. The icons come from the real build (scripts/art/item-icons.mjs),
// the old ones from git. Published over the review page (CLAUDE.md: reuse).
// Usage: node docs/proposals/skill-fx/make-icon-batch.mjs <out.html> <round number> <id> <id> ...
//        add --new <file.json> ({ id: { palette, rows } }) to show trial icons that are not in the game yet.
//        add --old <commit> for icons whose old drawing is older (the 6 style v2 icons: 3f76a07).
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { buildAll } from '../../../scripts/art/item-icons.mjs';

const argv = process.argv.slice(2); const at = argv.indexOf('--new');
const trial = at < 0 ? {} : JSON.parse(fs.readFileSync(argv.splice(at, 2)[1], 'utf8'));
const oc = argv.indexOf('--old'); const oldArg = oc < 0 ? null : argv.splice(oc, 2)[1]; // --old <commit>: take the old drawings from another commit
const [out, batch, ...ids] = argv;
const root = new URL('../../../', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(root + 'src/data/' + f, 'utf8'));
const items = read('items.json'), rarities = read('rarities.json'), built = { ...read('itemIcons.json'), ...buildAll(), ...trial };
const OLD_COMMIT = oldArg || '7d2a95d'; // session 71's end: 114 icons still in the old style
const old = JSON.parse(execSync(`git -C ${root} show ${OLD_COMMIT}:src/data/itemIcons.json`, { maxBuffer: 1e8 }));
const data = {
  frames: Object.fromEntries(Object.entries(rarities).map(([k, v]) => [k, v.frame])),
  icons: ids.map((id) => { if (!built[id]) throw new Error('no new icon: ' + id); const it = items[id] || { name: id.replace(/_/g, ' '), rarity: 'common' }; return { id, name: it.name, rarity: rarities[it.rarity] ? it.rarity : 'common', old: old[id], now: built[id] }; }),
};

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia item icons: batch review</title>
<meta name="claude:search" content="A review page for the item icons of the game Dungeon of Soldia. Each pixel-art item icon is shown as it was before next to its current drawing, inside its rarity frame, plus a small version as seen in a fight. Mark each icon OK, FIX or NEW; an icon marked FIX gets a note box at the bottom of the page. Also called the icon review.">
<style>
  :root { color-scheme: dark; }
  body { margin: 0; background: #0e0d1a; color: #f4e6c4; font: 15px/1.4 system-ui, sans-serif; }
  main { max-width: 430px; margin: 0 auto; padding: 12px 10px 60px; }
  h1 { font-size: 20px; margin: 4px 0 2px; }
  h2 { font-size: 16px; margin: 26px 0 6px; padding-top: 10px; border-top: 2px solid #2a3050; color: #e8b84e; }
  .bar { position: sticky; top: 0; z-index: 2; background: #0e0d1a; padding: 6px 0; font-size: 13px; color: #9aa3c0; display: flex; gap: 10px; flex-wrap: wrap; }
  .bar b { color: #f4e6c4; } .bar .bad { color: #f25a4a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .card { background: #141a2e; border: 2px solid #2a3050; padding: 6px; min-width: 0; }
  .card.ok { border-color: #2f7a3a; } .card.fix { border-color: #e8b84e; } .card.new { border-color: #a45be6; }
  .card h3 { font-size: 13px; margin: 0 0 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pair { display: flex; align-items: flex-end; gap: 6px; }
  .pair figure { margin: 0; text-align: center; font-size: 11px; color: #9aa3c0; }
  canvas { display: block; width: 60px; height: 60px; image-rendering: pixelated; margin-bottom: 2px; }
  canvas.small { width: 40px; height: 40px; }
  .marks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; margin-top: 6px; }
  .marks button { min-height: 36px; font: 700 13px system-ui, sans-serif; color: #f4e6c4; background: #0e0d1a; border: 2px solid #46507a; cursor: pointer; padding: 0; }
  .marks button:focus-visible, textarea:focus-visible { outline: 2px solid #f4e6c4; outline-offset: 2px; }
  .marks button.on.ok { background: #2f7a3a; border-color: #2f7a3a; }
  .marks button.on.fix { background: #e8b84e; border-color: #e8b84e; color: #0e0d1a; }
  .marks button.on.new { background: #a45be6; border-color: #a45be6; }
  .slot { display: grid; grid-template-columns: 40px 1fr; gap: 8px; align-items: start; margin-bottom: 12px; }
  .slot canvas { width: 40px; height: 40px; }
  .slot label { display: block; font-weight: 700; font-size: 14px; margin-bottom: 4px; }
  textarea { display: block; width: 100%; box-sizing: border-box; min-height: 64px; background: #141a2e; color: #f4e6c4; border: 2px solid #46507a; padding: 8px; font: inherit; resize: vertical; }
  .saved { font-size: 12px; color: #9aa3c0; min-height: 16px; margin: 2px 0 0; } .saved.ok { color: #5fe36a; } .saved.bad { color: #f25a4a; }
  .empty { color: #9aa3c0; margin: 0; }
</style></head><body><main>
<h1>Item icons</h1>
<div class="bar" id="bar" aria-live="polite"></div>
<div class="grid" id="grid"></div>
<h2>Fix notes</h2>
<p class="empty" id="empty">Press FIX on an icon and its note box appears here.</p>
<div id="slots"></div>
</main>
<script>
const DATA = ${JSON.stringify(data)};
const COL = 'iconReview${batch}', KEY = 'soldia-icon-review${batch}';
const MARKS = [['ok', 'OK'], ['fix', 'FIX'], ['new', 'NEW']];
let state = {}, db = null, online = 'Connecting…';
const cards = {}, slots = {}, queue = {};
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
  return cv;
}
function fig(cv, text) { const f = document.createElement('figure'); f.append(cv, document.createTextNode(text)); return f; }
// One write at a time per doc: a newer change waits for the running one, then sends the latest state.
function save(id) {
  local(state);
  const el = slots[id] && slots[id].saved;
  const say = (t, cls) => { if (el) { el.textContent = t; el.className = 'saved ' + (cls || ''); } };
  if (!db) { say('Kept in this browser only', 'bad'); return; }
  if (queue[id]) { queue[id] = 'again'; return; }
  queue[id] = 'busy';
  (async () => {
    try {
      const v = state[id], ref = db.collection(COL).doc(id);
      if (!v || !v.mark) await ref.delete(); else await ref.set({ mark: v.mark, note: v.note || '', updatedAt: new Date().toISOString() });
      say('Saved', 'ok'); online = 'Saves automatically';
    } catch (e) { say('Could not save: ' + (e && e.message ? e.message : 'try again'), 'bad'); online = 'Could not save: ' + (e && e.message ? e.message : 'try again'); }
    const again = queue[id] === 'again'; queue[id] = null; bar(); if (again) save(id);
  })();
}
function bar() {
  const n = { ok: 0, fix: 0, new: 0 }; for (const v of Object.values(state)) if (v && n[v.mark] !== undefined) n[v.mark]++;
  const left = DATA.icons.length - n.ok - n.fix - n.new, el = document.getElementById('bar'); el.textContent = '';
  for (const [t, v] of [['OK', n.ok], ['FIX', n.fix], ['NEW', n.new], ['left', left]]) { const s = document.createElement('span'); const b = document.createElement('b'); b.textContent = v; s.append(t + ' ', b); el.appendChild(s); }
  const s = document.createElement('span'); s.textContent = online; if (/Could not|browser/.test(online)) s.className = 'bad'; el.appendChild(s);
}
function render(id) {
  const mark = (state[id] || {}).mark || '', c = cards[id];
  c.card.className = 'card ' + mark;
  for (const [k] of MARKS) { c.btn[k].className = k + (mark === k ? ' on' : ''); c.btn[k].setAttribute('aria-pressed', String(mark === k)); }
  if (mark === 'fix' && !slots[id]) addSlot(id); else if (mark !== 'fix' && slots[id]) { slots[id].el.remove(); delete slots[id]; }
  if (slots[id] && document.activeElement !== slots[id].ta) slots[id].ta.value = (state[id] || {}).note || '';
  document.getElementById('empty').hidden = Object.keys(slots).length > 0;
}
function addSlot(id) {
  const icon = cards[id].icon, el = document.createElement('div'); el.className = 'slot';
  const right = document.createElement('div'), label = document.createElement('label'), ta = document.createElement('textarea'), saved = document.createElement('p');
  label.textContent = icon.name; label.htmlFor = 'note-' + id; ta.id = 'note-' + id; ta.placeholder = 'What to fix on this icon…'; saved.className = 'saved';
  let t = null;
  const push = () => { t = null; state[id] = { mark: 'fix', note: ta.value }; save(id); };
  ta.addEventListener('input', () => { saved.textContent = 'Typing…'; saved.className = 'saved'; clearTimeout(t); t = setTimeout(push, 900); });
  ta.addEventListener('blur', () => { if (t) { clearTimeout(t); push(); } });
  right.append(label, ta, saved); el.append(framed(icon, icon.now, 'now', true), right);
  // keep the slots in the same order as the cards
  const order = DATA.icons.map((i) => i.id), box = document.getElementById('slots');
  const next = order.slice(order.indexOf(id) + 1).find((x) => slots[x]);
  box.insertBefore(el, next ? slots[next].el : null);
  slots[id] = { el, ta, saved };
}
function setMark(id, k) {
  const cur = state[id] || {};
  state[id] = cur.mark === k ? { mark: '', note: cur.note || '' } : { mark: k, note: cur.note || '' };
  render(id); bar(); save(id);
}
const grid = document.getElementById('grid');
for (const icon of DATA.icons) {
  const card = document.createElement('div'), h = document.createElement('h3'), pair = document.createElement('div'), marks = document.createElement('div'), btn = {};
  h.textContent = icon.name; pair.className = 'pair'; marks.className = 'marks';
  pair.append(fig(framed(icon, icon.old, 'old'), 'old'), fig(framed(icon, icon.now, 'now'), 'now'), fig(framed(icon, icon.now, 'now, small', true), 'small'));
  for (const [k, text] of MARKS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-label', text + ': ' + icon.name); b.addEventListener('click', () => setMark(icon.id, k)); marks.appendChild(b); btn[k] = b; }
  card.append(h, pair, marks); grid.appendChild(card); cards[icon.id] = { card, btn, icon };
}
state = local() || {};
for (const id of Object.keys(cards)) render(id); bar();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { online = 'Kept in this browser only (sign in to claude.ai to save)'; bar(); return; }
  online = 'Saves automatically'; bar();
  db.collection(COL).onSnapshot((snap) => {
    const next = {}; for (const d of snap.docs) { const v = d.data() || {}; if (cards[d.id]) next[d.id] = { mark: v.mark || '', note: v.note || '' }; }
    for (const id of Object.keys(cards)) if (queue[id] || (slots[id] && document.activeElement === slots[id].ta)) next[id] = state[id]; // don't undo what is being typed / sent
    state = next; local(state); for (const id of Object.keys(cards)) render(id); bar();
  });
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB');
