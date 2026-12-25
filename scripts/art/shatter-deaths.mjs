// SHATTER DEATHS (session 78, user notes on the review page: War Drum 'it should broken to pieces, when died',
// Phylactery 'it should break, shatter to pieces when dying'). usage: node scripts/art/shatter-deaths.mjs
// The one `body` picture is cut into SHARDS (the cell nearest to each seed point). Every shard is its own part whose
// resting picture is EMPTY (picture 1 = the shard), and `body` gets an extra picture without the broken bit, so all the
// other clips look exactly as before. Death: it shakes, cracks, then the shards burst up and out, spin and drop on the floor.
// Run it AFTER enemy-anims.mjs if that is ever re-run for these two (it rebuilds them as one piece).
import fs from 'node:fs';
import { grid, cut, part, build } from './anim-kit.mjs';

const FILE = new URL('../../src/data/enemies.json', import.meta.url);
// seeds = [row, col] points in the body picture; keepFrom = picture rows from here down stay standing (the Phylactery's base)
const WHAT = {
  war_drum: { seeds: [[3, 3], [3, 10], [8, 2], [9, 11], [10, 6], [16, 3], [16, 10]] },
  phylactery: { seeds: [[4, 12], [11, 9], [11, 16], [18, 13], [22, 3], [22, 23], [25, 9], [25, 17], [30, 13]], keep: 'wvuo' }, // v2 (boss-draw/crystal.mjs): the bony hand stays standing
};
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
// `node shatter-deaths.mjs phylactery` = only that one. keep = colours that stay (letters of crystal.mjs PAL, by their place in it).
const only = process.argv.slice(2), LETTERS = 'abcdefgwvuo';
for (const [id, { seeds, keepFrom = Infinity, keep = '' }] of Object.entries(WHAT)) {
  if (only.length && !only.includes(id)) continue;
  const stays = new Set([...keep].map((c) => LETTERS.indexOf(c).toString(36)));
  const def = data[id], B = def.parts.body, pal = B.art.palette, ox = B.x - B.w / 2, oy = B.y - B.h / 2;
  const blank = (p) => p.art.rows.map((r) => '.'.repeat(r.length));
  const nearest = (y, x) => seeds.reduce((best, s, i) => { const d = (s[0] - y) ** 2 + (s[1] - x) ** 2; return d < best[1] ? [i, d] : best; }, [0, Infinity])[0];
  const g = grid(B.art.rows), parts = { body: { ...B } };
  delete parts.body.frames;
  seeds.forEach((_, i) => {
    const piece = cut(g, (y, x) => y < keepFrom && !stays.has(g[y][x]) && nearest(y, x) === i);
    if (!piece.some((r) => r.some((c) => c !== '.'))) return;
    const flat = piece.flatMap((r, y) => r.map((c, x) => (c !== '.' ? [x, y] : null)).filter(Boolean));
    const mx = flat.reduce((n, c) => n + c[0], 0) / flat.length + 0.5, my = flat.reduce((n, c) => n + c[1], 0) / flat.length + 0.5;
    const p = part(piece, pal, ox, oy, [ox + mx, oy + my]); // it spins around its own middle
    p.frames = [p.art.rows]; p.art = { palette: pal, rows: blank(p) };
    parts['shard' + (i + 1)] = p;
  });
  parts.body.frames = [g.map((r) => r.join(''))]; // what is left standing (nothing, or the base)
  const names = Object.keys(parts).filter((k) => k !== 'body');
  // where each shard is at a moment: k = 0 (whole) .. 1 (lying on the floor)
  const fly = (k, lift) => Object.fromEntries(names.map((n, i) => {
    const p = parts[n], side = p.x === 0 ? (i % 2 ? 1 : -1) : Math.sign(p.x), out = (p.x * 1.5 + side * (3 + (i % 3) * 2)) * k;
    const floor = -(p.y + p.h / 2) - 0.5 - (i % 2), up = -(4 + (i % 3) * 2) * lift;
    return [n, [side * (70 + i * 35) * k, out, floor * k * k + up, 1]];
  }));
  const whole = (x, a = 0) => ({ body: [a, x, 0, 0] });
  const broken = (k, lift) => ({ body: [0, 0, 0, 1], ...fly(k, lift) });
  def.parts = parts;
  def.anims.death = build(parts, { length: 760, keys: [
    [0, 'ease', whole(0)], [50, 'ease', whole(-1, -3)], [100, 'ease', whole(1, 3)], [150, 'ease', whole(-1, -2)], [200, 'ease', whole(0)],
    [201, 'easeOut', broken(0, 0)], [340, 'easeOut', broken(0.45, 1)], [470, 'easeIn', broken(0.75, 0.8)], [600, 'easeIn', broken(1, 0)], [640, 'ease', broken(1, 0.15)], [690, 'ease', broken(1, 0)], [760, 'ease', broken(1, 0)]] });
  console.log(id, names.length, 'shards');
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
