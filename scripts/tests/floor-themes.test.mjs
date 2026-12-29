// FLOOR THEMES (systems/floorThemes.js): which floors look different, and that every picture can be drawn from the data.
import fs from 'fs';
import { themeFor, themePixels, walkLooks } from '../../src/systems/floorThemes.js';
import { enemiesForFloor } from '../../src/systems/dungeon.js';
import { roomForFloor } from '../../src/systems/rooms.js';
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
for (const t of list) { const l = themeFor(dungeon, t.from, true); ok(`${t.theme}: a special room`, ['props', 'road'].includes(themes[t.theme].kind) ? l === null : l.room && l.key.endsWith('-np')); }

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

// THE LONG ROAD AFTER THE KRAKEN: a walk that does not count as floors, then the castle gate with a fight.
const at = dungeon.walk.before, R = themes[dungeon.walk.theme], walk = walkLooks(dungeon, at);
ok('road: one picture per entry, only before the gate', walk.length === R.floors.length && walk.every((l, i) => l.road && !l.gate && l.layout === i) && !walkLooks(dungeon, at - 1).length && !walkLooks(dungeon, at + 1).length);
ok('road: the gate is the floor right after the walk', themeFor(dungeon, at).gate && [at - 1, at + 1].every((n) => !themeFor(dungeon, n).road));
ok('road: the gate is a fight, never a special room', enemiesForFloor(dungeon, at, Math.random, {}, r('enemies.json')).length > 0 && roomForFloor(r('rooms.json'), dungeon, at, null, () => 0) === null);
const names = R.floors.flatMap((f) => f.things.map((t) => t[0]));
ok('road: every thing on it has its sprite and colours', names.every((n) => R.sprites[n] || R.live[n]) && [...Object.values(R.sprites), ...Object.values(R.live)].flat().every((row) => [...row].every((c) => c === '.' || R.palette[c])));
{ // the top rows of one floor and the bottom rows of the next are neighbours on one road: the join looks no rougher than the rows around it
  const row = (p, y) => p.slice(y * size.width, (y + 1) * size.width), light = (c) => (c >> 16) + ((c >> 8) & 255) + (c & 255);
  const jump = (a, b) => a.reduce((t, c, i) => t + Math.abs(light(c) - light(b[i])), 0) / a.length;
  const pics = walk.map((l) => themePixels(l, art, size).pixels);
  const usual = Math.max(...pics.map((p) => Math.max(...Array.from({ length: 40 }, (_, y) => jump(row(p, y + 1), row(p, y))))));
  const joins = pics.slice(1).map((p, i) => jump(row(p, size.height - 1), row(pics[i], 0)));
  ok('road: no seam between two pictures', joins.every((j) => j <= usual), `${Math.max(...joins).toFixed(1)} <= ${usual.toFixed(1)}`);
}
