// Every item has a 16x16 pixel icon (itemIcons.json); the framed icon is 20x20 with the rarity frame.
import fs from 'fs';
import { framedIconPixels, FRAMED_SIZE } from '../../src/systems/itemIcons.js';
import { artPixels } from '../../src/systems/pixelArt.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const items = r('items.json'), icons = r('itemIcons.json'), rar = r('rarities.json');
const ids = Object.keys(items).filter((k) => !k.startsWith('_'));
const missing = ids.filter((id) => !icons[id]);
ok('every item has an icon', missing.length === 0, missing.join());
const bad = Object.entries(icons).filter(([, a]) => a.rows.length !== 16 || a.rows.some((row) => row.length !== 16) || artPixels(a).flat().every((c) => c === null));
ok('every icon is 16x16 and not empty', bad.length === 0, bad.map(([id]) => id).join());
// Centred: the filled pixels sit in the middle (at most 1 pixel off on each axis).
const off = Object.entries(icons).filter(([, a]) => {
  const px = artPixels(a); const xs = [], ys = [];
  px.forEach((row, y) => row.forEach((c, x) => { if (c !== null) { xs.push(x); ys.push(y); } }));
  const left = Math.min(...xs), right = 15 - Math.max(...xs), top = Math.min(...ys), bottom = 15 - Math.max(...ys);
  return Math.abs(left - right) > 1 || Math.abs(top - bottom) > 1;
});
ok('every icon is centred', off.length === 0, off.map(([id]) => id).join());
const g = framedIconPixels(icons.excalibur, rar.legendary.frame);
ok('framed icon is 20x20 with the rarity edge colour', g.length === FRAMED_SIZE && g[0].length === FRAMED_SIZE && g[0][5] === Number(rar.legendary.frame.edge) && g[1][1] === Number(rar.legendary.frame.stud));
ok('every rarity has a frame', Object.values(rar).every((x) => x.frame && x.frame.edge));
// The frame's inside is exactly 16x16 (light line on all four sides), so a centred icon has the same gap on every side.
// Measured on an EMPTY frame: an icon may share a colour with its frame (Excalibur's gold = the legendary edge).
const bare = framedIconPixels(null, rar.legendary.frame);
const inside = bare.map((row) => row.filter((c) => c === Number(rar.legendary.frame.fill)).length);
ok('the frame leaves a 16x16 inside', inside.filter((n) => n === 16).length === 16 && bare[10][18] === Number(rar.legendary.frame.hi) && bare[18][10] === Number(rar.legendary.frame.hi));
// ICON STYLE v2 (scripts/art/item-icons.mjs): icons built from a letter map are EXACTLY centred, use only the shared
// palette, and itemIcons.json holds what the script builds (nobody edited a new-style icon by hand).
const { buildAll, style } = await import('../art/item-icons.mjs');
const built = buildAll();
const v2 = Object.keys(built);
ok('new-style icons exist for real items', v2.length > 0 && v2.every((id) => icons[id]), v2.filter((id) => !icons[id]).join());
const exact = v2.filter((id) => {
  const px = artPixels(built[id]); const xs = [], ys = [];
  px.forEach((row, y) => row.forEach((c, x) => { if (c !== null) { xs.push(x); ys.push(y); } }));
  return Math.min(...xs) + Math.max(...xs) !== 15 || Math.min(...ys) + Math.max(...ys) !== 15;
});
ok('new-style icons are exactly centred', exact.length === 0, exact.join());
const shared = new Set([style.outline, ...[style.palette, style.polishPalette].flatMap((p) => Object.entries(p).filter(([k]) => k !== '_about').map(([, v]) => v))].map((c) => '0x' + c));
const stray = v2.filter((id) => built[id].palette.some((c) => !shared.has(c)));
ok('new-style icons use only the shared palette', stray.length === 0, stray.join());
const stale = v2.filter((id) => JSON.stringify(icons[id]) !== JSON.stringify(built[id]));
ok('itemIcons.json matches the icon script (run node scripts/art/item-icons.mjs)', stale.length === 0, stale.join());
