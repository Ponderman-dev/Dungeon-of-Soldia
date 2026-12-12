// ENEMY SPRITE REVIEW (session 67): every regular enemy's OLD picture beside its NEW one, both at the size the game
// draws them (3x, times `drawScale` / `artScale`), with a hero for scale. Published over the review page (CLAUDE.md:
// reuse it). No picks: the user answers in chat.
// Usage: node docs/proposals/skill-fx/make-sprite-review.mjs <out.html> [old commit, default 2d831c3]
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const out = process.argv[2], commit = process.argv[3] || '2d831c3';
const root = new URL('../../../', import.meta.url).pathname;
const now = JSON.parse(fs.readFileSync(root + 'src/data/enemies.json', 'utf8'));
const old = JSON.parse(execSync(`git -C ${root} show ${commit}:src/data/enemies.json`, { maxBuffer: 1 << 28 }).toString());
const heroes = JSON.parse(fs.readFileSync(root + 'src/data/heroes.json', 'utf8'));
const hero = (Array.isArray(heroes) ? heroes : Object.values(heroes.heroes || heroes)).find((h) => h && h.parts && (h.id === 'knight' || h.name === 'Knight'));
const slim = (d) => ({ name: d.name, drawScale: d.drawScale, artScale: d.artScale, tier: d.tier,
  parts: Object.values(d.parts).map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, art: p.art })) });
const GROUPS = [
  ['Human-shaped (3x, Orc Brute 4x)', ['goblin', 'goblinArcher', 'bandit', 'orcBrute', 'skeletonArcher', 'risen_skeleton', 'cultist', 'sapper', 'shaman', 'shieldbearer', 'acolyte', 'blinkimp', 'ice_knight']],
  ['Creatures (snapped to 2x, 3x or 4x)', ['slime', 'bat', 'rat', 'spider', 'spiderling', 'fireImp', 'swarmling', 'frostWisp', 'shadeWisp', 'stormSprite', 'ghost', 'banshee', 'puffshroom', 'mushling', 'beetle', 'boneRat', 'hound', 'golem', 'worm', 'sentinel', 'mimic']],
];
const data = { hero: slim(hero), groups: GROUPS.map(([title, ids]) => ({ title, rows: ids.map((id) => ({ id, old: slim(old[id]), now: slim(now[id]) })) })) };
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia Heroes Pages</title>
<style>
  body { margin: 0; background: #17131d; color: #e9e2d6; font: 14px/1.4 system-ui, sans-serif; }
  main { max-width: 430px; margin: 0 auto; padding: 14px 10px 40px; }
  h1 { font-size: 18px; margin: 0 0 4px; } h2 { font-size: 15px; margin: 22px 0 6px; color: #f0a58a; }
  p { margin: 4px 0 10px; color: #b9b0a4; }
  .row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; margin: 0 0 6px; }
  .cell { background: #3a3a3a; border: 2px solid #2a2433; text-align: center; padding: 4px 0 2px; }
  .cell canvas { display: block; margin: 0 auto; image-rendering: pixelated; }
  .cell small { color: #cfc7ba; font-size: 11px; }
  .name { grid-column: 1 / -1; font-weight: 600; margin-top: 6px; }
  .head { position: sticky; top: 0; background: #17131d; padding: 6px 0; z-index: 2; }
  .head .cell { background: #2a2433; padding: 4px 0; font-weight: 600; }
</style></head><body><main>
<h1>Enemy sprites: old and new</h1>
<p>Each enemy's old picture beside its new one, both at the size the game draws them. The Knight on the right is there for scale. Small "fodder" enemies are drawn a third smaller again from floor 4 on, old and new alike.</p>
<div class="row head"><div class="cell">OLD</div><div class="cell">NEW</div><div class="cell">Knight</div></div>
<div id="list"></div>
</main>
<script>
const DATA = ${JSON.stringify(data)};
const H = 100;
const zoom = (def) => (def.artScale ? Math.max(2, Math.round((def.drawScale ?? 3) * def.artScale)) : def.drawScale ?? 3); // = systems/drawZoom.js
function draw(def) {
  const s = zoom(def);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9;
  for (const p of def.parts) { x0 = Math.min(x0, p.x - p.w / 2); x1 = Math.max(x1, p.x + p.w / 2); y0 = Math.min(y0, p.y - p.h / 2); }
  x0 = Math.floor(x0); x1 = Math.ceil(x1); y0 = Math.floor(y0);
  const small = document.createElement('canvas'); small.width = x1 - x0; small.height = -y0;
  const c = small.getContext('2d');
  for (const p of def.parts) p.art.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return;
    c.fillStyle = '#' + p.art.palette[parseInt(ch, 36)].slice(2); c.fillRect(Math.round(p.x - p.w / 2 - x0) + x, Math.round(p.y - p.h / 2 - y0) + y, 1, 1); }));
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(small.width * s)); cv.height = H;
  const k = cv.getContext('2d'); k.imageSmoothingEnabled = false;
  k.drawImage(small, 0, H - 4 - Math.round(small.height * s), cv.width, Math.round(small.height * s));
  return cv;
}
const cell = (def, label) => { const d = document.createElement('div'); d.className = 'cell'; d.appendChild(draw(def)); const t = document.createElement('small'); t.textContent = label; d.appendChild(t); return d; };
const tall = (def) => Math.round(-Math.min(...def.parts.map((p) => p.y - p.h / 2)) * zoom(def));
const list = document.getElementById('list');
for (const g of DATA.groups) {
  const h = document.createElement('h2'); h.textContent = g.title; list.appendChild(h);
  for (const r of g.rows) {
    const row = document.createElement('div'); row.className = 'row';
    const n = document.createElement('div'); n.className = 'name'; n.textContent = r.now.name; row.appendChild(n);
    row.appendChild(cell(r.old, tall(r.old) + ' px tall')); row.appendChild(cell(r.now, tall(r.now) + ' px tall')); row.appendChild(cell(DATA.hero, tall(DATA.hero) + ' px'));
    list.appendChild(row);
  }
}
</script></body></html>
`;
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024), 'KB');
