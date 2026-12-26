// WALLET UI review page (round 1). Pictures come from shoot.cjs (the game's own drawing code, mock.js).
// Usage: node docs/proposals/wallet-ui/make-wallet-review.mjs <folder with the pictures> <out.html>
// Goes on the shared REVIEW PAGE as index.html (patch mode): bosses.js and last3x.js (other chats' cards) go into <main>, under this review: keep both lines.
// Answers: db collection `wallet1`: doc per group { pick 'A' / 'B' / 'C' or 'good' / 'change', text }.
import fs from 'node:fs';
const [, , dir, out] = process.argv;
const img = (n) => 'data:image/png;base64,' + fs.readFileSync(`${dir}/${n}.png`).toString('base64');
const GROUPS = [
  { id: 'login', title: 'First screen', text: 'How the game asks for a wallet. Playing as a guest always works.', pick: true, shots: [
    ['loginA', 'Two buttons', 'The choice is clear, and the title stays open and calm.'], ['loginB', 'Welcome window', 'Also says why a wallet helps, before asking.'], ['loginC', 'Quiet corner', 'Tap to start stays as it is. Connecting is a small button at the top.']] },
  { id: 'profile', title: 'Profile page', text: 'Shown with a wallet connected and Seeker perks active.', pick: true, shots: [
    ['profileA', 'Two new boxes', 'Your page as it is now, with a wallet box and a Seeker box above the tabs.'], ['profileB', 'New wallet tab', 'The top stays the same. Wallet, perks and help live in a fourth tab.'], ['profileC', 'Adventurer pass', 'A big hero card with your wallet and Seeker sign, then one row for each page.']] },
  { id: 'connect', title: 'Connecting, and playing as a guest', text: 'The guest box would follow the profile look you pick.', shots: [
    ['waiting', 'While your wallet opens', 'Says plainly that it is free and nothing is paid.'], ['guest', 'Profile as a guest', 'One clear button to connect later.']] },
  { id: 'seeker', title: 'Seeker perks', text: 'Opened from the profile. The daily perk is now 3 reroll tokens (one token = new item cards, once per reward screen) plus 1 resurrection a day (after a defeat, go back 5 floors).', shots: [
    ['seekerFound', 'Token found', 'One tap turns the perks on.'], ['seekerActive', 'Perks active', 'Each perk has its own button.'], ['seekerNone', 'No token', 'Says what to do next instead of only saying no.']] },
  { id: 'help', title: 'Help', text: 'Short answers in simple words.', shots: [
    ['help', 'The questions', 'Wallet, Seeker and safety.'], ['article', 'One answer', 'Always ends with the safety reminder.']] },
];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia skin review</title>
<meta name="claude:search" content="A review page for a pixel-art dungeon game. Phone-sized pictures of new wallet login, profile, Seeker perks and help screens, with buttons to pick one of three looks and boxes for notes. Boss animation cards follow underneath. Dark navy with gold buttons.">
<style>
:root { color-scheme: dark; }
* { box-sizing: border-box; min-width: 0; }
body { margin: 0; background: #0f1220; color: #f2ead8; font: 16px/1.5 system-ui, sans-serif; overflow-x: clip; }
.wrap, main { max-width: 1240px; margin: 0 auto; padding: 20px 16px 32px; }
h1 { font-size: 34px; line-height: 1.05; margin: 0 0 8px; }
h2 { font-size: 24px; line-height: 1.2; margin: 0 0 4px; }
h3 { font-size: 18px; margin: 12px 0 2px; }
p { margin: 0; max-width: 66ch; color: #c9c6d2; }
section.g { padding: 36px 0 0; }
.shots { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 28px 24px; margin: 16px 0; }
figure { margin: 0; max-width: 390px; display: flex; flex-direction: column; }
figure p { flex: 1; }
figure img { display: block; width: 100%; height: auto; image-rendering: pixelated; border: 2px solid #2b3558; }
figure.on img { border-color: #f0b84a; }
button { font: inherit; min-height: 44px; padding: 8px 14px; color: #f2ead8; background: #2b3558; border: 0; cursor: pointer; }
figure button { width: 100%; margin-top: 10px; }
button.on { background: #f0b84a; color: #1a1408; font-weight: 700; }
button:focus-visible, textarea:focus-visible { outline: 3px solid #fff; outline-offset: 1px; }
.row { display: flex; gap: 8px; margin-bottom: 10px; }
textarea { display: block; width: 100%; max-width: 760px; min-height: 72px; font: inherit; color: #f2ead8; background: #1a2036; border: 1px solid #46527e; padding: 10px; resize: vertical; }
.st { min-height: 20px; font-size: 13px; color: #c9c6d2; }
</style></head><body>
<div class="wrap">
<h1>Wallet and profile screens</h1>
<p>Pick one login and one profile. Tell me what to change on the rest. These are pictures, not the game yet. The name, address and numbers are samples.</p>
${GROUPS.map((g) => `<section class="g" id="g-${g.id}"><h2>${esc(g.title)}</h2><p>${esc(g.text)}</p><div class="shots">${g.shots.map(([n, t, d], i) => { const k = 'ABC'[i]; return `<figure data-k="${k}"><img src="${img(n)}" width="390" height="844" alt="${esc(g.title)}: ${esc(t)}"><h3>${g.pick ? k + '. ' : ''}${esc(t)}</h3><p>${esc(d)}</p>${g.pick ? `<button data-v="${k}" aria-pressed="false">Pick ${k}</button>` : ''}</figure>`; }).join('')}</div>${g.pick ? '' : '<div class="row"><button data-v="good" aria-pressed="false">Good</button><button data-v="change" aria-pressed="false">Change</button></div>'}<textarea id="note-${g.id}" aria-label="Note for ${esc(g.title)}" placeholder="${g.pick ? 'Mix parts if you like, for example: A, but with the pass from C' : 'What should change?'}"></textarea><div class="st" role="status"></div></section>`).join('\n')}
</div>
<main></main>
<script>
{
const IDS = ${JSON.stringify(GROUPS.map((g) => g.id))}, COL = 'wallet1', KEY = 'soldia-wallet1', dirty = new Set(), chain = {};
let notes = {}, db = null;
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const box = (id) => document.getElementById('g-' + id), status = (id, s) => { box(id).querySelector('.st').textContent = s; };
function paint(id) {
  const n = notes[id] || {}, b = box(id), ta = b.querySelector('textarea');
  for (const x of b.querySelectorAll('button')) { const on = x.dataset.v === n.pick; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); if (x.dataset.v.length === 1) x.textContent = (on ? 'Picked ' : 'Pick ') + x.dataset.v; }
  for (const f of b.querySelectorAll('figure')) f.classList.toggle('on', f.dataset.k === n.pick);
  if (document.activeElement !== ta) ta.value = n.text || '';
}
function save(id) {
  try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {}
  if (!db) { status(id, 'Saved on this device only'); return; }
  status(id, 'Saving...');
  chain[id] = (chain[id] || Promise.resolve()).then(async () => {
    const v = notes[id] || {}, sent = JSON.stringify(v);
    try { await db.collection(COL).doc(id).set({ pick: v.pick || '', text: v.text || '', updatedAt: new Date().toISOString() }); if (JSON.stringify(notes[id]) === sent) { dirty.delete(id); status(id, 'Saved'); } }
    catch (e) { status(id, 'Could not save. Your note is kept on this device.'); }
  });
}
for (const id of IDS) {
  let tm; const b = box(id), ta = b.querySelector('textarea');
  for (const x of b.querySelectorAll('button')) x.onclick = () => { const now = (notes[id] || {}).pick === x.dataset.v ? '' : x.dataset.v; notes[id] = { ...(notes[id] || {}), pick: now }; dirty.add(id); paint(id); save(id); };
  ta.addEventListener('input', () => { notes[id] = { ...(notes[id] || {}), text: ta.value }; dirty.add(id); status(id, 'Typing...'); clearTimeout(tm); tm = setTimeout(() => save(id), 700); });
  paint(id);
}
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (IDS.includes(d.id) && !dirty.has(d.id)) { const v = d.data() || {}; notes[d.id] = { pick: v.pick || '', text: v.text || '' }; paint(d.id); } }, () => {});
  for (const id of dirty) save(id); // tapped before the page was connected
})();
}
</script>
<script src="bosses.js"></script>
<script src="last3x.js"></script>
</body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB');
