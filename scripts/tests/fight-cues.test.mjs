// The small pictures that took the place of fight words (systems/cueFx.js) and the shields' line (systems/shieldFx.js).
import fs from 'fs';
import { CUES, CUE_MS, CUE_OF, cueOf, bloodthirstFx, huntEye, bodyColors } from '../../src/systems/cueFx.js';
import { KINDS, shieldKind, shapeOf, edgeLine, shieldLook } from '../../src/systems/shieldFx.js';
import { artPixels, partArt } from '../../src/systems/pixelArt.js';
import { bodyBox } from '../../src/systems/statusFx.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const clean = (d) => d.every((p) => p.length === 6 && p.every((n) => Number.isFinite(n)));
const u = { x: 60, y: 50, top: 28, mid: 39, bot: 50, hw: 6, wx: 66, wtop: 30 }, v = { x: 30, y: 60, top: 38, mid: 49, bot: 60, hw: 6 };
const c = { u, v, colors: [0x6a4aa8, 0x9a78d8], stacks: ['poison', 'burn', 'bleed', 'poison'], arrowX: 50, arrowY: 20, at: 500 };
const bad = [], empty = [];
for (const k of Object.keys(CUES)) {
  let drawn = 0;
  for (let q = 0; q < 1; q += 0.04) { const o = CUES[k](q * CUE_MS[k], k === 'revived' ? { u } : c, 1234 + q * 900); if (!clean(o.draws) || (o.back && !clean(o.back))) bad.push(k); drawn += o.draws.length; }
  if (!drawn) empty.push(k);
}
ok('every cue draws clean pixels', !bad.length, [...new Set(bad)].join());
ok('every cue has a length and shows something', !empty.length && Object.keys(CUES).every((k) => CUE_MS[k] > 0), empty.join());
ok('every word points to a real cue', Object.values(CUE_OF).every((k) => k === null || CUES[k]));
ok('a count in the label does not matter, an unknown word still shows', cueOf('Detonate x3!') === 'detonate' && cueOf('Souls x12!') === null && cueOf('Feed x2') === null && cueOf('DOOM!') === undefined);
ok('Bloodthirst beats and steams, the hunting eye opens', bloodthirstFx(900, { ...u, x: 0 }, 900).draws.length > 0 && huntEye(20, u).length === 1 && huntEye(200, u).length > 20);
ok('the bits of a split body have its own colours', bodyColors([[[0x9a78d8, 0x9a78d8, 0x111111, null]]])[0] === 0x9a78d8);
const icons = r('statusIcons.json');
ok('Souls, Grudge and Feed have icons', ['souls', 'grudge', 'feed'].every((k) => icons[k] && icons._order.includes(k)));
// The shield's line
const knight = r('heroes.json').find((h) => h.id === 'knight'), box = { ...bodyBox(knight.parts, knight.height), x: 0 };
const parts = (angle = 0) => Object.values(knight.parts).map((p) => { const px = artPixels(partArt(p)), w = Math.max(...px.map((l) => l.length)); return { pixels: px, x: p.x, y: p.y, ax: w / 2, ay: px.length / 2, angle }; });
const on = shapeOf(parts()), line = edgeLine(on), mirrored = edgeLine(on, true);
ok('the line goes round the figure, nothing under the feet', line.some(([, , n]) => n === 0) && line.some(([, , n]) => n === 1) && line.every(([, y]) => y < -1));
ok('facing left = the same line mirrored', line.length === mirrored.length && line.every(([x, y, n], i) => mirrored[i][0] === -x - 1 && mirrored[i][1] === y && mirrored[i][2] === n));
ok('a turned part keeps its size (no holes, nothing lost)', Math.abs(shapeOf(parts(30)).size - on.size) < on.size * 0.25);
const show = (k, s, h = Infinity, broke = false) => shieldLook(k, line, box, s, h, broke, 777);
ok('every shield draws clean pixels: arriving, standing, hit, breaking', KINDS.every((k) => [show(k, 50), show(k, 900), show(k, 900, 60), show(k, 900, 200, true)].every((d) => clean(d) && d.length)));
ok('it runs up from the feet', show('plain', 60).length < show('plain', 400).length);
ok('a broken one is gone at the end', KINDS.every((k) => show(k, 900, 700, true).filter((d) => d[5] > 0.02).length === 0));
const st = (key) => ({ type: key.split(':')[0], key });
ok('an item shield wins over a plain one; invulnerable over both', shieldKind([st('shield:aegis'), st('shield:mage_ward')]) === 'aegis' && shieldKind([st('shield:x')]) === 'plain' && shieldKind([st('shield:fireheart'), st('invulnerable:phoenix_feather')]) === 'phoenix' && shieldKind([]) === null);
