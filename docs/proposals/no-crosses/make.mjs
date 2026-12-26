// The BEFORE / AFTER page of the crosses that were taken out of the art (user, 2026-12-26; an equal plus is fine, only a
// plus with a longer bottom counts). The moving ones are recorded from the real effect code, old and new.
// Usage: node docs/proposals/no-crosses/make.mjs <folder with the old src/> <out.html>
//   (old src: git archive 'Hero pages: leftovers of the old page removed...' src package.json | tar -x -C <folder>)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [oldRoot, out] = process.argv.slice(2);
const now = new URL('../../../', import.meta.url).pathname;
const { partArt, artPixels, artSize } = await import(pathToFileURL(now + 'src/systems/pixelArt.js'));
const { bodyBox } = await import(pathToFileURL(now + 'src/systems/statusFx.js'));
const enemies = JSON.parse(fs.readFileSync(now + 'src/data/enemies.json', 'utf8'));
const find = (o, id) => { if (!o || typeof o !== 'object') return null; if (o.id === id && o.parts) return o; if (o[id] && o[id].parts) return o[id]; for (const v of Object.values(o)) { const f = find(v, id); if (f) return f; } return null; };
const foe = find(enemies, 'risen_skeleton');
if (!foe) throw new Error('no risen_skeleton');
const body = [];
for (const p of Object.values(foe.parts)) { const a = partArt(p), { w, h } = artSize(a); artPixels(a).forEach((r, y) => r.forEach((c, x) => { if (c !== null) body.push([Math.round(p.x - w / 2) + x, Math.round(p.y - h / 2) + y, 1, 1, c, 1]); })); }
const box = bodyBox(foe.parts, foe.height), N = 40, STEP = 45;
const r2 = (d) => d.map((e) => [...e.slice(0, 5), Math.round(e[5] * 100) / 100]);
async function side(root) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(root, 'src/data', f + '.json'), 'utf8'));
  const M = (f) => import(pathToFileURL(path.resolve(root, 'src', f + '.js')));
  const S = await M('systems/statusFx'), H = await M('systems/hitFx'), G = await M('entities/grave');
  const icon = (f, id) => { const v = J(f)[id]; return { palette: v.palette, rows: v.rows }; };
  const u = { ...box, x: box.cx, y: box.bot, side: -1 };
  const mark = [], holy = [];
  for (let i = 0; i < N; i++) mark.push(r2(S.statusLook({ graveMark: { age: 9999 } }, box, i * STEP * 1.05).draws));
  for (let i = 0; i < N; i++) { // fly in (14 frames), burst (slowed down to be seen), rest
    const from = { x: -46, y: box.mid }, q = i / 14;
    holy.push(r2(i < 14 ? H.projectileFx('holy', from, { x: from.x + (box.cx - box.hw - from.x) * q, y: box.mid }, i * STEP) : i < 32 ? H.impactFx('holy', (i - 14) / 18, u, i * STEP, 0, from).draws : []));
  }
  const stone = []; let col = 0;
  const g = { fillStyle(c, a = 1) { col = [c, a]; return g; }, fillRect(x, y, w, h) { stone.push([x, y, w, h, ...col]); return g; } };
  G.drawGrave(g, 1);
  return { bash: icon('skillIcons', 'defense_bash'), sanctuary: icon('skillIcons', 'sanctuary'), grave: icon('statusIcons', 'graveMark'), passive: icon('skillIcons', 'passive_cleric'), martyr: icon('itemIcons', 'martyrs_shield'), mark, holy, stone: [stone] };
}
const DATA = { body, step: STEP, before: await side(oldRoot), after: await side(now) };
const CARDS = [
  ['The ones you picked', [
    ['bash', 'Defense Bash', 'Knight skill icon. The shield now carries a sun.'],
    ['sanctuary', 'Sanctuary', 'Cleric skill icon. The shield now carries a leaf, like the staff.'],
    ['grave', 'Grave Mark', 'Status icon over the health bar. The tombstone is now a small skull.'],
    ['mark', 'Grave Mark on an enemy', 'The sign floating over its head is now the same skull.'],
    ['holy', 'Holy hit', 'The spear lost its crossbar, and lands as a round gold burst.']]],
  ['Found while checking every icon', [
    ['passive', 'Cleric passive', 'Skill icon. A heart under the halo.'],
    ['martyr', "Martyr's Shield", 'Item icon. A red heart on the shield.'],
    ['stone', 'Fallen hero tombstone', 'Stands where a hero died. Now has worn lines of writing.']]],
];
fs.writeFileSync(out, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Crosses before and after</title>
<meta name="claude:search" content="A before and after page for a pixel-art dungeon game. Eight pictures, icons and moving effects, each show the old drawing with a cross beside the new drawing without one. Equal plus signs used for healing are left as they were.">
<style>
:root { color-scheme: dark; }
* { box-sizing: border-box; min-width: 0; }
body { margin: 0; background: #0f1220; color: #f2ead8; font: 16px/1.5 system-ui, sans-serif; overflow-x: clip; }
main { max-width: 1120px; margin: 0 auto; padding: 24px 16px 56px; }
h1 { font-size: 34px; line-height: 1.05; margin: 0 0 10px; }
h2 { font-size: 22px; line-height: 1.2; margin: 34px 0 12px; }
h3 { font-size: 18px; margin: 0; }
p { margin: 0; max-width: 62ch; color: #c9c6d2; }
.list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 16px; }
article { background: #1a2036; }
article div.t { padding: 12px 14px 16px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }
figure { margin: 0; background: #37333a; }
figcaption { padding: 6px 12px; font-size: 14px; color: #c9c6d2; background: #232a45; }
figure + figure figcaption { background: #f0b84a; color: #1a1408; font-weight: 700; }
canvas { display: block; width: 100%; aspect-ratio: 1; image-rendering: pixelated; }
</style></head><body><main>
<h1>Crosses, before and after</h1>
<p>Only shapes with a longer bottom part were changed. The equal plus signs for healing are the same as before.</p>
${CARDS.map(([t, l]) => `<h2>${t}</h2><div class="list">${l.map(([k, n, d]) => `<article><div class="two"><figure><figcaption>Before</figcaption><canvas data-k="${k}" data-s="before" role="img" aria-label="${n}, before"></canvas></figure><figure><figcaption>After</figcaption><canvas data-k="${k}" data-s="after" role="img" aria-label="${n}, after"></canvas></figure></div><div class="t"><h3>${n}</h3><p>${d}</p></div></article>`).join('')}</div>`).join('\n')}
</main><script>
{
const D = ${JSON.stringify(DATA)};
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hex = (c) => '#' + c.toString(16).padStart(6, '0');
const VIEW = { mark: [-18, -34, 36], holy: [-24, -30, 36], stone: [-8, -14, 16] }; // left, top, size in game pixels
const list = [...document.querySelectorAll('canvas')].map((c) => {
  const k = c.dataset.k, v = D[c.dataset.s][k], g = c.getContext('2d');
  if (v.rows) {
    const n = v.rows.length, pad = n > 7 ? 2 : 1, z = Math.floor(320 / (n + pad * 2)); c.width = c.height = z * (n + pad * 2);
    v.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = hex(Number(v.palette[parseInt(ch, 36)])); g.fillRect((x + pad) * z, (y + pad) * z, z, z); } }));
    return null;
  }
  const [l, t, s] = VIEW[k], z = Math.floor(360 / s); c.width = c.height = z * s;
  const paint = (a) => { for (const [x, y, w, h, col, al] of a) { g.globalAlpha = al; g.fillStyle = hex(col); g.fillRect((x - l) * z, (y - t) * z, w * z, h * z); } g.globalAlpha = 1; };
  const show = (i) => { g.clearRect(0, 0, c.width, c.height); if (k !== 'stone') paint(D.body); paint(v[i % v.length]); };
  show(k === 'holy' ? 17 : 0);
  return v.length > 1 ? show : null;
}).filter(Boolean);
if (!still) { let last = -1; const tick = (t) => { const i = Math.floor(t / 70); if (i !== last) { last = i; for (const s of list) s(i); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
}
</script></body></html>
`);
console.log('written', out, Math.round(fs.statSync(out).size / 1024) + ' KB');
