// FLOOR THEMES (systems/floorThemes.js): which floors look different, and that every picture can be drawn from the data.
import fs from 'fs';
import { themeFor, themePixels } from '../../src/systems/floorThemes.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const dungeon = r('dungeons.json').A, themes = r('floorThemes.json'), art = r('floorArt.json');
const size = { width: 130, height: 282, wallH: 67 };

const list = dungeon.floorThemes, first = Math.min(...list.map((t) => t.from));
ok('floors before the first theme are plain', themeFor(dungeon, first - 1) === null);
ok('every theme in the dungeon has its look', list.every((t) => themes[t.theme]));
for (const t of list.filter((x) => x.steps)) {
  const steps = []; for (let n = t.from; n <= t.to; n++) steps.push(themeFor(dungeon, n).step);
  ok(`${t.theme}: one step more on every floor, the boss floor keeps the last one`, steps.every((s, i) => s === Math.min(t.steps, i + 1)), steps.join());
  ok(`${t.theme}: it ends on a boss floor`, !!dungeon.bosses[t.to]);
}
for (const t of list.filter((x) => themes[x.theme].boss)) {
  const l = themeFor(dungeon, t.to), B = themes[t.theme].boss, all = { ...themes[t.theme].sprites, ...B.sprites }, pal = { ...themes[t.theme].palette, ...B.palette };
  ok(`${t.theme}: only the boss floor is the boss room`, l.boss && !themeFor(dungeon, t.to - 1).boss && l.key !== themeFor(dungeon, t.to - 1).key);
  ok(`${t.theme}: every thing in the boss room has its sprite and colours`, [...B.under, ...B.wall, ...B.props].every(([, name]) => all[name] && [...all[name].join('')].every((c) => c === '.' || pal[c])));
}
const open = list.find((t) => t.to === undefined);
ok('the last theme goes on all the way down', [open.from, open.from + 50, 199, 500].every((n) => { const l = themeFor(dungeon, n); return l && (l.id === open.theme || list.some((t) => t.theme === l.id && n >= t.from && n <= t.to)); }));

// Special rooms keep their own props: a theme of props only gives the plain floor, the others only their stones.
for (const t of list) { const l = themeFor(dungeon, t.from, true); ok(`${t.theme}: a special room`, themes[t.theme].kind === 'props' ? l === null : l.room && l.key.endsWith('-np')); }

// Every different picture: whole colours everywhere, the same picture twice, and a look that differs from the others.
const seen = new Map(); let bad = [], again = true;
for (const t of list) for (let n = t.from; n <= (t.to || t.from + 19); n++) for (const room of [false, true]) {
  const l = themeFor(dungeon, n, room); if (!l || seen.has(l.key)) continue;
  const p = themePixels(l, art, size).pixels;
  if (p.length !== size.width * size.height || p.some((c) => !Number.isInteger(c) || c < 0 || c > 0xffffff)) bad.push(l.key);
  if (!seen.size) again = themePixels(l, art, size).pixels.every((c, i) => c === p[i]);
  seen.set(l.key, p.join());
}
ok('every picture is drawn', !bad.length, bad.join());
ok('the same floor is always the same picture', again);
ok('no two pictures are the same', new Set(seen.values()).size === seen.size, String(seen.size));
