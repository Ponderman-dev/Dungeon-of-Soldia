// Tutorial hand review page (session 75): the 3 hand options (hands.json) playing on real game frames (the skill tap
// tip and the drag tip, white dot hidden), each with a PICK button saved to the review page's db (handPick/choice).
// Usage: node docs/proposals/tutorial-hand/make-hand-review.mjs <outDir> <clean-skill.png> <clean-drag.png> <target-skill.json> <target-drag.json>
// Publish <outDir>/index.html + hand/*.png to the REVIEW PAGE (https://claude.ai/artifact/NySVH2UUozwNNSYuky9xBN).
import fs from 'fs';
import path from 'path';
const [out, skillPng, dragPng, skillT, dragT] = process.argv.slice(2);
const hands = JSON.parse(fs.readFileSync(new URL('./hands.json', import.meta.url)));
fs.mkdirSync(path.join(out, 'hand'), { recursive: true });
fs.copyFileSync(skillPng, path.join(out, 'hand/skill.png'));
fs.copyFileSync(dragPng, path.join(out, 'hand/drag.png'));
const data = {
  hands: Object.fromEntries(['A', 'B', 'C'].map((k) => [k, hands[k]])),
  skill: JSON.parse(fs.readFileSync(skillT, 'utf8')),
  drag: JSON.parse(fs.readFileSync(dragT, 'utf8')),
};
const json = JSON.stringify(data).replace(/</g, '\\u003c');
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tutorial hand: pick one</title>
<meta name="claude:search" content="A review page for a pixel-art mobile game: three pixel hand pointers for the how-to-play tutorial, each shown tapping a skill button and dragging a hero onto an enemy on real game screenshots, with a pick button for each.">
<style>
:root{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:#0e1124;color:#f4e6c4;font:16px/1.5 system-ui,sans-serif}
main{max-width:1240px;margin:0 auto;padding:16px}
h1{font-size:32px;line-height:1.05;margin:8px 0 4px;color:#fff}
.lead{margin:0 0 16px;color:#cfc3a6}
.status{padding:10px 14px;background:#1b2040;border:2px solid #e8b84e;margin-bottom:16px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px}
.card{background:#171b36;border:2px solid #2e3561;padding:12px}
.card.picked{border-color:#e8b84e;box-shadow:0 0 0 2px #e8b84e inset}
.card h2{margin:0 0 4px;font-size:20px;color:#fff}
.card p{margin:0 0 10px;color:#cfc3a6;font-size:15px}
.sprite{display:flex;justify-content:center;align-items:center;height:130px;background:#0b0d1c;margin-bottom:8px}
canvas{display:block;width:100%;image-rendering:pixelated;background:#000;margin-bottom:8px}
.lbl{font-size:13px;color:#9f97b8;margin:2px 0}
button{width:100%;min-height:48px;font:700 17px system-ui;background:#7a2a2a;color:#fff;border:2px solid #e8b84e;cursor:pointer}
button:focus-visible{outline:3px solid #fff}
.picked button{background:#e8b84e;color:#140c1c}
@media(prefers-reduced-motion:reduce){canvas{animation:none}}
</style></head><body><main>
<h1>Tutorial hand: pick one</h1>
<p class="lead">Each option plays on real game frames: tapping a ready skill (tip 6) and dragging a hero onto an enemy (tip 9). Drawn at the game's pixel size.</p>
<div class="status" id="status">No pick yet.</div>
<div class="grid" id="grid"></div>
</main>
<script>
{
const D = ${json};
const OPTS = [...Object.entries(D.hands).map(([k, h]) => ({ k, ...h })), { k: 'dot', name: 'Today: white dot', about: 'The plain touch dot the tutorial uses now (keep it, no hand).' }];
const grid = document.getElementById('grid');
const crops = { skill: { y: 640, h: 204 }, drag: { y: 360, h: 300 } };
grid.innerHTML = OPTS.map((o) => '<div class="card" id="c-' + o.k + '"><h2></h2><p></p><div class="sprite"><canvas class="big" width="1" height="1" style="width:auto;margin:0;background:none"></canvas></div>' +
  '<div class="lbl">Tapping the skill</div><canvas class="tap" width="390" height="' + crops.skill.h + '"></canvas>' +
  '<div class="lbl">Dragging a hero onto an enemy</div><canvas class="drag" width="390" height="' + crops.drag.h + '"></canvas>' +
  '<button type="button" data-k="' + o.k + '">PICK THIS</button></div>').join('');
for (const o of OPTS) { const c = document.getElementById('c-' + o.k); c.querySelector('h2').textContent = o.name; c.querySelector('p').textContent = o.about; }
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
// A hand option as a tiny canvas (1 px per art pixel).
const sprite = (h) => {
  const w = Math.max(...h.rows.map((r) => r.length)), c = document.createElement('canvas');
  c.width = w; c.height = h.rows.length;
  const g = c.getContext('2d');
  h.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = h.colors[ch]; g.fillRect(x, y, 1, 1); } }));
  return c;
};
const disc = (g, x, y, r, col, a) => { g.globalAlpha = a; g.fillStyle = col; for (let dy = -r; dy < r; dy += 2) { const half = Math.round(Math.sqrt(Math.max(0, r * r - (dy + 1) * (dy + 1))) / 2) * 2; g.fillRect(Math.round(x - half), Math.round(y + dy), half * 2, 2); } g.globalAlpha = 1; };
const ring = (g, x, y, r, a) => { g.globalAlpha = a; g.fillStyle = '#fff'; for (let k = 0; k < 40; k++) { const t = (k / 40) * Math.PI * 2; g.fillRect(Math.round((x + Math.cos(t) * r) / 2) * 2 - 1, Math.round((y + Math.sin(t) * r) / 2) * 2 - 1, 2, 2); } g.globalAlpha = 1; };
const ease = (v) => 0.5 - Math.cos(Math.PI * Math.max(0, Math.min(1, v))) / 2;
// The pointer at a spot: hand = fingertip on (x, y), drawn at 2 screen px per art px; press = pushed 2 px down; a = alpha.
const pointer = (g, o, spr, x, y, press, a, r = 10) => {
  if (!spr) { disc(g, x, y, Math.round((r - press * 2) / 2) * 2 + 2, '#000', a * 0.8); disc(g, x, y, Math.round((r - press * 2) / 2) * 2, '#fff', a * 0.9); return; }
  g.globalAlpha = a; g.drawImage(spr, Math.round(x - o.tip[0] * 2), Math.round(y - o.tip[1] * 2 + press * 2), spr.width * 2, spr.height * 2); g.globalAlpha = 1;
};
(async () => {
  const [bgSkill, bgDrag] = await Promise.all([img('hand/skill.png'), img('hand/drag.png')]);
  const views = OPTS.map((o) => {
    const c = document.getElementById('c-' + o.k), spr = o.rows ? sprite(o) : null;
    const big = c.querySelector('.big');
    if (spr) { big.width = spr.width * 6; big.height = spr.height * 6; const bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(spr, 0, 0, big.width, big.height); }
    else { big.width = 60; big.height = 60; disc(big.getContext('2d'), 30, 30, 22, '#000', 0.8); disc(big.getContext('2d'), 30, 30, 18, '#fff', 0.9); }
    return { o, spr, tap: c.querySelector('.tap').getContext('2d'), drag: c.querySelector('.drag').getContext('2d') };
  });
  const T0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = (now) => {
    const t = still ? 600 : now - T0;
    for (const v of views) {
      // TAP: comes in, presses, a ripple, fades.
      const g = v.tap; g.imageSmoothingEnabled = false;
      g.drawImage(bgSkill, 0, crops.skill.y, 390, crops.skill.h, 0, 0, 390, crops.skill.h);
      const { x, y } = D.skill.tap, ty = y - crops.skill.y, P = t % 1500;
      if (P < 250) pointer(g, v.o, v.spr, x + 10 * (1 - P / 250), ty + 14 * (1 - P / 250), 0, P / 250);
      else if (P < 400) pointer(g, v.o, v.spr, x, ty, (P - 250) / 150, 1);
      else if (P < 900) { const q = (P - 400) / 500; ring(g, x, ty, 10 + 20 * q, 1 - q); pointer(g, v.o, v.spr, x, ty, 1 - q, 1); }
      else if (P < 1100) pointer(g, v.o, v.spr, x, ty, 0, 1 - (P - 900) / 200);
      // DRAG: press the hero, slide along the gold dashes, let go on the enemy.
      const h = v.drag; h.imageSmoothingEnabled = false;
      h.drawImage(bgDrag, 0, crops.drag.y, 390, crops.drag.h, 0, 0, 390, crops.drag.h);
      const f = { x: D.drag.drag.from.x, y: D.drag.drag.from.y - crops.drag.y }, to = { x: D.drag.drag.to.x, y: D.drag.drag.to.y - crops.drag.y };
      const len = Math.hypot(to.x - f.x, to.y - f.y), ux = (to.x - f.x) / len, uy = (to.y - f.y) / len;
      h.fillStyle = '#e8b84e'; h.globalAlpha = 0.9;
      for (let d = 0; d < len; d += 12) for (let q = 0; q < 6 && d + q < len; q += 2) h.fillRect(Math.round(f.x + ux * (d + q)) - 1, Math.round(f.y + uy * (d + q)) - 1, 3, 3);
      h.globalAlpha = 1;
      const Q = t % 2400;
      if (Q < 300) pointer(h, v.o, v.spr, f.x + 10 * (1 - Q / 300), f.y + 14 * (1 - Q / 300), 0, Q / 300);
      else if (Q < 450) pointer(h, v.o, v.spr, f.x, f.y, (Q - 300) / 150, 1);
      else if (Q < 1500) { const e = ease((Q - 450) / 1050); pointer(h, v.o, v.spr, f.x + (to.x - f.x) * e, f.y + (to.y - f.y) * e, 1, 1); }
      else if (Q < 1900) { const q = (Q - 1500) / 400; ring(h, to.x, to.y, 10 + 20 * q, 1 - q); pointer(h, v.o, v.spr, to.x, to.y, 1 - q, 1 - q); }
    }
    if (!still) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
// PICK: saved to the page's database (handPick/choice); the picked card is framed in gold.
const status = document.getElementById('status');
const show = (k) => { for (const o of OPTS) document.getElementById('c-' + o.k).classList.toggle('picked', o.k === k); const o = OPTS.find((x) => x.k === k); status.textContent = o ? 'Your pick: ' + o.name + ' (saved).' : 'No pick yet.'; };
let db = null;
(window.claude?.use?.('db') ?? Promise.resolve(null)).then(async (d) => {
  db = d;
  if (!db) { status.textContent = 'Saving is not available here: tell Claude your pick in the chat.'; return; }
  try { const s = await db.doc('handPick/choice').get(); if (s && s.exists !== false && s.data) show((typeof s.data === 'function' ? s.data() : s.data)?.pick); } catch {}
});
grid.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-k]');
  if (!b) return;
  show(b.dataset.k);
  if (!db) { status.textContent += ' Not saved: tell Claude in the chat.'; return; }
  try { await db.doc('handPick/choice').set({ pick: b.dataset.k, at: Date.now() }); }
  catch { status.textContent = 'Could not save the pick: tell Claude in the chat.'; }
});
}
</script>
</body></html>
`;
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('wrote', path.join(out, 'index.html'));
