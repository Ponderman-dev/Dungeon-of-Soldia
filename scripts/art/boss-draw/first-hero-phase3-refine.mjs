// PHASE 3 of the First Hero, REFINING (user: "let's get 1A and 3C for now, we can start refine from there"). 4A = 1A 'half broken', 4B = 3C 'helmet in his hand'.
// Broken steel gets a pale torn rim; the salmon light is only in the wound and the runes (no light line round every break, no loose chips, no crumbs).
// PICKED BY THE USER: the body 5A + burning edges 8B + the black flame sword 6C = look('final', 'F1', k) = his phase 3 look. The other looks stay here only as history.
// Usage: node scripts/art/boss-draw/first-hero-phase3-refine.mjs   -> docs/proposals/art-redraw/first-hero/phase3-4a.json and phase3-4b.json (one card each). [x, y, rows]; middle = x 23, soles = y 40.
import fs from 'node:fs';
import * as ONE from './first-hero-art.mjs';
import { SWORD, LEG } from './first-hero-art.mjs';
import { LAYERS } from './first-hero-looks.mjs';
import { part } from './first-hero-party-rig.mjs';

const INK = { ...LAYERS.COLOURS, ...LAYERS.STAR_CLOTH, x: '221d2e', s: '3a3150', i: '4f4676', 4: 'ffc4ae', 5: 'e2745f', 6: '8f4a78' }, PICS = 12;
const flip = ([x, y, rows]) => { const w = Math.max(...rows.map((r) => r.length)), swap = { a: 'c', c: 'a', u: 'R', R: 'u', i: 's' }; return [47 - x - w, y, rows.map((r) => [...r.padEnd(w, '.')].reverse().map((c) => swap[c] || c).join(''))]; };
const move = ([x, y, rows], dx, dy) => [x + dx, y + dy, rows], xy = (q) => q.split(',').map(Number);
const HELM = [11, -11, ['...........eee...........', '..........eurRe..........', '..........eurRRe.........', '.........eurrrRe.........', '........eurreerRe........', '.......eurreQQerRe.......', '......eurreQaaQerRe......', '.....eurrrQdabdQrrRe.....', '....eurrrQddabddQrrRe....', '...eutrrQdaabbcdQrrtRe...', '..eutrrkQdabbbcdQkrrtRe..', '..etrrkkdabbbbccdkkrrtRe.',
  '..etrrkkkyykbkyykkkrrtRe.', '.eurrrdkkkkybykkkkdrrrRe.', '.eurrrdabkkkbkkkcddrrrRe.', '.eerrrdabbkkbkkbccdrrRRe.', '..eurrrdabbkbkbccdrrRRe..', '...eurrdaabbkbbccdrrRe...', '....eurrdaabkbccdrrRe....', '.....eerrdaabccdrrRe.....', '......eeeddddddeeee......']];
const CHEST = [11, 9, ['......GgG.......GgG......', '....GgwGdddddddddGwgG....', '...dGgwGabbbdbbbcGwgGd...', '...dGgwGabbbdbbccGwgGd...', '...daGwgGabbdbbcGgwGcd...', '...dabGwgGggwggGgwGbcd...', '...dabbGGwwwwwwwGGbccd...', '...dabbbdGGGGGGGdbbccd...', '....dabbbbbbdbbbbbccd....', '....ddabbbbbdbbbbccdd....', '.....ddddddddddddddd.....', '.....dabbbbbdbbbbccd.....', '......dabbbbdbbbccd......', '.....GgggwwwwwwwgggG.....', '.....GgGGGGwwwGGGGgG.....', '......GG..GgwgG..GG......']];
// shoulders (user: 'neat it up a bit, the shoulders are no good'): a small round plate that slopes down from the neck, arm slim with an elbow; the fur LIES on it
const ARM = [5, 9, ['......dddd.', '....ddabbbd', '...daabbbcd', '..daabbbbcd', '.daabbbbccd', '.GgabbbccgG', '..GgwwwwgG.', '...dddddd..', '...NnnnnN..', '...NnnNnN..', '...dddddd..', '..dabbbcd..', '..daabbcd..', '...dabbcd..', '...dabbcd..', '..daabbccd.', '..daabbccd.', '..GgwwwwgG.', '...dddddd..', '..dabbbcd..', '..dabdbdcd.', '..dbddbddd.', '..dabdbdcd.', '...dddddd..']];
const FUR = [5, 7, ['......PPPP..', '....PPqqqpPP', '..PPqqpqqppP', '.PqqqpPqqpvP', 'PqqppPqqppvP', 'PqpvPPqppvP.', '.PpvPPppvP..', '.PvP..PvP...', '..P....P....']];
const FLAME = [11, -14, ['...........s.............', '...........ss............', '......s....sis...........', '......ss..sixs.....s.....', '......sis.sixxs...ss.....', '.......sixsixxxs.sxs.....', '...s...sixxxxxxs.sxs.....', '...ss..sixxxxxxxsxxs..s..', '...sis.sixxxxxxxxxxs.ss..', '....sixsixxxxxxxxxxxsxs..', '....sixxxxxxxxxxxxxxxxs..', '.....sixxxxxxxxxxxxxxs...', '.....sixxxkkkkkkkxxxxs...', '......sixkkkkkkkkkxxs....', '......sixkkkkkkkkkxxs....',
  '......sixyykkkyykxxs.....', '......sixkkykykkkxxs.....', '......sixkkkkkkkkxxs.....', '.......sixkkkkkkxxs......', '........sixkkkkxxs.......', '.........sixxxxxs........', '.........sixxxxxs........', '.......sixxxxxxxxxs......', '.....sixxxxxxxxxxxxxs....']];
// THE RUNES, drawn again (user: 'we need to change these runes they almost all looks like *'): own invented signs, no lines crossing in the middle, every outline different
const SIGNS = {
  carved: [['4..4.', '4.4.4', '44.4.', '4.4..', '44...', '4....', '4....'], ['..4..', '.4.4.', '4...4', '.4.4.', '..4..', '..4..', '.44..'], ['..4..', '.4.4.', '4...4', '..4..', '.4.4.', '4...4'], ['4....', '44...', '4.4..', '4..4.', '4.4..', '44...', '4....'], ['44444', '4...4', '4...4', '.4.4.', '.4.4.', '..4..', '..4..']],
  seals: [['.444.', '4..4.', '4.4..', '4.4..', '4.4..', '4..4.', '.444.'], ['44444', '4...4', '.4.4.', '..4..', '.4.4.', '4...4', '44444'], ['..4..', '.4.4.', '4...4', '4.4.4', '4...4', '.4.4.', '..4..'], ['4.4.4', '4.4.4', '44444', '..4..', '..4..', '..4..', '.444.'], ['44444', '4...4', '4.4.4', '4.4.4', '4.4.4', '4.4.4']],
  maze: [['44444', '....4', '444.4', '4.4.4', '4...4', '44444'], ['4.444', '4.4.4', '4.4.4', '4.4.4', '4.4.4', '444.4'], ['..4..', '..4..', '44444', '4...4', '4.4.4', '4.4.4', '4.444'], ['4.4.4', '4.4.4', '4.444', '4....', '4....', '44444'], ['4...4', '4.4.4', '4.4.4', '444.4', '....4', '44444']],
};
let RUNES = SIGNS.carved;
const using = (set, draw) => (k) => { RUNES = SIGNS[set]; try { return draw(k); } finally { RUNES = SIGNS.carved; } };
const LEGL = [13, 26, LEG.tall2], LEGR = flip(LEGL), ARMR = flip(ARM), sword = SWORD.map((l) => move(l, -4, 1));
const SKIRT = [13, 22, ['...errrrrrrrrrrrRe...', '..eurrrrtttrrrrrRRe..', '..eurrrrrtrrrrrrrRe..', '.eurrRrrrrrrrRrrrRRe.', '.eurrRrrrrrrrRrrrrRe.', 'eurrRRrrrrrrrRRrrrRRe', 'eurrRRerrrrrReRRrrrRe', 'errRRe.errrRRe.eRrrRe', 'eRRe...eerrRe...eRrRe', 'eRe......eRRe....eRRe', 'ee........ee......ee.']];
const COLLAR = [10, 6, ['.ee....................ee..', 'eurree..............eeerrRe', 'eurrrreeeeeeeeeeeeeerrrrrRe', '.errttrrrruurrruurrrrttrRRe', '..eRrrttrrrrrrrrrrrttrRRRe.', '...eeRRrttrrrrrrttrRRRee...', '.....eeeRRRrrrrRRReee......', '.........eeRRRRee..........', '...........eeee............']];
const SKIRT_B = [14, 23, ['..eurrrrrrrrrrRe', '..eurrrrtttrrrRe', '.eurrrrrrtrrrrrRe', '.eurrrRrrrrrRrrRe', '.eurrrRrrrrrRrrRe', 'eurrrRRrrrrrRRrrRe', 'eurrrReurrrReRrrRe', 'eurrRe.eurRe.eRrRe', 'eRRee...eRe...eRRe', 'eee......e.....eee']];
const RAG = [26, -9, ['...e........', '..eue..e....', '..eurReue...', '...eurrrRe..', '...eeurrrRe.', '.....eurrtRe', '......errrRe', '......eurrRe', '.....eurrRRe', '.....errrRe.', '....eurrRRe.', '....errrRe..', '...eurrRRe..', '..eurrrRe...', '.eurrrRRe...', 'eurrrRRe....']];
const CLAW = [31, 9, ['.xsso....', 'sxxxxso..', 'sxxxxxso.', 'sxxsxxxs.', 'sxxosxxso', 'osxxxxxxs', '.sxxxxxxs', '.sxxxxxso', '..sxxxxs.', '..osxxxs.', '...sxxso.', '...sxxxs.', '..sxxxxs.', '..sxxxxso', '..sxxxxso', '..osxxxs.', '...sxxso.', '...sxxs..', '..osxxxs.', '..sxxxxxs', '.sxsxxsxs', '.sx.sx.sx', '.s..sx..s', '.o...s..o', '.....o...']];
const flat = (...layers) => { const m = new Map(); for (const [x, y, rows] of layers) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.' || c === ' ') return; if (!INK[c]) throw new Error('no colour ' + c); const q = `${x + i},${y + j}`; m.delete(q); m.set(q, INK[c]); })); return m; };
const inside = (x, y, poly) => { let hit = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [x1, y1] = poly[a], [x2, y2] = poly[b]; if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) hit = !hit; } return hit; };
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const EYES = new Set(['20,1', '21,1', '25,1', '26,1', '22,2', '24,2']), nearEye = (x, y) => [...EYES].some((q) => { const [a, b] = xy(q); return Math.abs(a - x) < 2 && Math.abs(b - y) < 2; });
const lick = (m, k, above) => new Map([...m].map(([q, c]) => { const [x, y] = xy(q); return [`${x + (y < above ? Math.round(Math.sin((k / PICS) * Math.PI * 2 + y * 0.45) * Math.min(1.3, (above - y) * 0.16)) : 0)},${y}`, c]; }));

// his bare helmet, without the hood
const BARE = [16, -8, ['.......d.......', '.....ddadd.....', '....daabccd....', '...daabdbccd...', '..daabbdbbccd..', '..dabbbdbbbcd..', '.daabbbdbbbccd.', '.dkkbbbdbbbkkd.', '.dkkkkbdbkkkkd.', '.dkkyykbkyykkd.', '.dakkkykykkkcd.', '.dabkkkdkkkbcd.', '.dabbkkdkkbbcd.', '.daabbkdkbbccd.', '..dabbkdkbbcd..', '..daabkdkbccd..', '...dabbdbbcd...', '....ddddddd....']];
const FINGERS = [ARMR[0], ARMR[1] + 20, ARMR[2].slice(20)];
// ---- INSTEAD OF RUNES (user: 'hm nah is there anything we can do other than runes?'). DECO = null: runes; else how cape, chest and blade are lit
let DECO = null;
const tune = { fire: 0.32, spine: false }; // where the burning part of the capes begins (first-hero-break.mjs lets it climb)
const deco = (name, draw) => (k) => { DECO = name; try { return draw(k); } finally { DECO = null; } };
const noise = (n) => { const v = Math.sin(n * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
// pixels [x, y] of a jagged line through points; glow = light on it, one soft step round it
const jag = (points) => { const out = []; for (let i = 1; i < points.length; i++) { const [x1, y1] = points[i - 1], [x2, y2] = points[i], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let j = 0; j <= n; j++) out.push([Math.round(x1 + ((x2 - x1) * j) / n), Math.round(y1 + ((y2 - y1) * j) / n)]); } return out; };
const glowLine = (m, pixels, soft, sides = [[0, 1], [1, 0]]) => { const on = new Set(pixels.map((q) => q.join()).filter((q) => m.has(q))); for (const q of on) { m.set(q, INK[4]); const [x, y] = xy(q); for (const [a, b] of sides) { const n = `${x + a},${y + b}`; if (m.has(n) && !on.has(n)) m.set(n, INK[soft]); } } };
// a pair of eyes like his own; now and then they blink
const PAIR = ['44...44', '.44.44.'], pairOfEyes = (m, x, y, k, i) => { if ((k + i * 4) % PICS === 0) return; PAIR.forEach((l, b) => [...l].forEach((c, a) => { const q = `${x - 3 + a},${y + b}`; if (c === '4' && m.has(q)) m.set(q, INK.y); })); };
// burning edge: the last pixels glow, the next ones are still hot; it flickers
const burn = (m, where, k) => { const all = new Set(m.keys()), ring = (set) => [...set].filter((q) => { const [x, y] = xy(q); return NEXT.some(([a, b]) => !set.has(`${x + a},${y + b}`)); }), one = new Set(ring(all)), rest = new Set([...all].filter((q) => !one.has(q))), two = ring(rest); for (const q of one) { const [x, y] = xy(q), h = where(x, y); if (h <= 0) continue; const f = noise(x * 7 + y * 13 + (k >> 1) * 31); m.set(q, f < h * 0.45 ? INK[4] : INK[5]); } for (const q of two) { const [x, y] = xy(q); if (where(x, y) > 0.25) m.set(q, INK[6]); } };
function capeDeco(m, { whole, k, x0, L, half, mid, cut, runes }) { const at = (t, v) => [Math.round(x0 + L * t), Math.round(mid(t) + v * half)];
  if (DECO === 'cracks') { const line = [[0.08, 0], [0.24, -0.3], [0.32, 0.25], [0.5, -0.15], [0.58, 0.3], [0.78, -0.1], [0.92, 0]].map((q) => at(...q)); glowLine(m, [...jag(line), ...(half > 4 ? jag([line[3], at(0.6, -0.8)]) : []), ...jag([line[2], at(0.42, 0.8)])], '6', [[0, 1]]); }
  if (DECO === 'burn') burn(m, (x) => ((x - x0) / L - tune.fire) / 0.5, k);
  if (DECO === 'ember') burn(m, (x) => ((x - x0) / L - 0.74) / 0.55, k);
  if (DECO === 'eyes') { const all = new Set(m.keys()); for (const q of all) { const [x, y] = xy(q); if ((x - x0) / L > 0.06 && [1, 2].every((d) => all.has(`${x},${y + d}`) && all.has(`${x},${y - d}`) && all.has(`${x + d},${y}`))) m.set(q, INK.x); } (half > 4 ? [0.24, 0.45, 0.66] : [0.42]).forEach((t, i) => pairOfEyes(m, ...at(t, -0.05), k, i + half)); }
  if (DECO === 'gold') { const all = new Set(m.keys()), inner = (n) => [...all].filter((q) => { const [x, y] = xy(q); return (x - x0) / L < 0.97 && [n, -n].some((d) => all.has(q) && !all.has(`${x},${y + d}`)) && ![1, -1].some((d) => !all.has(`${x},${y + d}`)); }); for (const q of inner(2)) { const [x, y] = xy(q); m.set(q, all.has(`${x},${y - 2}`) ? INK.G : (x + 2) % 7 < 2 ? INK.w : INK.g); } if (whole) for (const q of all) { const [x, y] = xy(q); if (all.has(`${x + 1},${y}`) && !all.has(`${x + 2},${y}`) && (x - x0) / L > 0.7 && all.has(`${x},${y - 1}`) && all.has(`${x},${y + 1}`)) m.set(q, y % 5 < 2 ? INK.w : INK.g); } } }

const pulse = (k) => Math.sin((k / PICS) * Math.PI * 2) > -0.3;
const put = (...maps) => new Map(maps.flatMap((m) => [...m]));
// steel broken off: the hole shows what is under it; the steel at the break gets a pale torn rim
function torn(m, holes, under = new Map(), rim = 'a') { const gone = new Set([...m.keys()].filter((q) => { const [x, y] = xy(q); return holes.some((p) => inside(x + 0.01, y + 0.01, p)); })), left = new Map([...m].filter(([q]) => !gone.has(q)));
  for (const q of left.keys()) { const [x, y] = xy(q); if (!EYES.has(q) && NEXT.some(([a, b]) => gone.has(`${x + a},${y + b}`))) left.set(q, INK[rim]); } return put(under, left); }
// the smoke in the shape of the armour, pale on the side of the light
const inner = (m) => new Map([...m.keys()].map((q) => { const [x, y] = xy(q); return [q, !m.has(`${x - 1},${y}`) ? INK.s : !m.has(`${x - 2},${y}`) ? INK.i : NEXT.some(([a, b]) => !m.has(`${x + a},${y + b}`)) ? INK.s : INK.x]; }));
const smoke = (l) => flat([l[0], l[1], l[2].map((r) => r.replace(/o/g, '.'))]);
// thin lines of light, with one soft step round them
const light = (m, rows, x0, y0, k, soft = '6') => { const on = new Set(); rows.forEach((r, j) => [...r].forEach((c, i) => { const q = `${x0 + i},${y0 + j}`; if (c !== '.' && m.has(q)) on.add(q); })); for (const q of m.keys()) { if (on.has(q)) { m.set(q, INK[4]); continue; } const [x, y] = xy(q); if (soft && pulse(k) && NEXT.some(([a, b]) => on.has(`${x + a},${y + b}`))) m.set(q, INK[soft]); } return m; };
// one torn cape: smooth edge, folds along it, the end split in long points. runes = [where, which]
function cape(k, { from, to, half, ends = [-0.55, 0.15, 0.75], cut = 0.66, runes = [], tears = [], ph0 = 0, whole = false }) { const [x0, y0] = from, [x1, y1] = to, ph = (k / PICS) * Math.PI * 2 + ph0, L = x1 - x0, m = new Map(), mid = (t) => y0 + (y1 - y0) * t ** 0.85 + Math.sin(t * 5.6 - ph) * 2.6 * t;
  for (let x = x0; x <= x1; x++) { const t = (x - x0) / L, h = half * (0.72 + 0.45 * Math.sin(0.35 + t * 2.4)), c = mid(t); let low = h; for (const [at, deep, wide] of tears) low -= Math.max(0, 1 - Math.abs(t - at) / wide) * deep * h;
    for (let y = Math.round(c - h); y <= Math.round(c + low); y++) { const v = (y - c) / h; if (whole) { if (t > 0.95 - 0.06 * v) continue; } else if (t > cut) { const u = (t - cut) / (1 - cut); if (!ends.some((e, i) => Math.abs(v - e) < 0.46 * (1 - u / [0.78, 1, 0.6][i % 3]))) continue; }
      const fold = Math.abs(v - 0.12 - 0.2 * Math.sin(t * 5 + 1)) < 0.12 && t > 0.12; m.set(`${x},${y}`, v < -0.45 ? INK.u : v > 0.45 || fold ? INK.R : INK.r); } }
  for (let n = 0; n < 3; n++) for (const q of [...m.keys()]) { const [x, y] = xy(q); if (x > x0 && NEXT.filter(([a, b]) => m.has(`${x + a},${y + b}`)).length < 1 + (n < 2)) m.delete(q); }
  const shape = new Set(m.keys()); for (const q of shape) { const [x, y] = xy(q); if (x > x0 && NEXT.some(([a, b]) => !shape.has(`${x + a},${y + b}`))) m.set(q, INK.e); }
  if (DECO) { capeDeco(m, { whole, k, x0, L, half, mid, cut, runes }); return m; }
  for (const [t, i] of runes) light(m, RUNES[i], Math.round(x0 + L * t) - 2, Math.round(mid(t)) - 3, k, null); return m; }
// the hood without a helmet in it: dark, with the eyes
const faceless = (m) => new Map([...m].map(([q, c]) => { const [x, y] = xy(q); return [q, EYES.has(q) ? INK.y : 'abcdQk'.split('').some((l) => INK[l] === c) && y > -7 ? (y > 6 ? INK.x : INK.k) : c]; }));
const ragged = (m, holes) => { const left = new Map([...m].filter(([q]) => { const [x, y] = xy(q); return !holes.some((p) => inside(x + 0.01, y + 0.01, p)); })); for (const q of left.keys()) { const [x, y] = xy(q); if (NEXT.some(([a, b]) => m.has(`${x + a},${y + b}`) && !left.has(`${x + a},${y + b}`))) left.set(q, INK.e); } return left; };

const BIGCLAW = [30, 9, ['...sssss.......', '.ssixxxxss.....', 'sixxxxxxxxs....', 'sixxxxxxxxxs...', 'sixxxxxxxxxs...', '.sixxxxxxxxs.s.', '.sixxxxxxxxxss.', '..sixxxxxxxxs..', '..sixxxxxxxxs..', '...sixxxxxxxs..', '...sixxxxxxxs.s', '...sixxxxxxxss.', '..sixxxxxxxxs..', '..sixxxxxxxxs..', '..sixxxxxxxxxs.', '..sixxxxxxxxxs.', '..sixxxxxxxxxxs', '..sixxxxxxxxxxs', '.sixxxxxxxxxxxs', '.sixxsxxxsxxxxs', '.sixs.sixs.sixxs', '.sixs.sixs..sixs', '.sxs..sixs..sixs', '.ss...sxs....sxs', '.s....ss.....sxs', '......s.......ss', '...............s']];
const VEIN = ['....4....', '....44...', '.....4...', '....44...', '....4....', '...44....', '...4.....', '...44....', '....4....', '....44...', '.....4...', '.....44..', '......4..', '.....44..', '.....4...', '....44...', '....4....'];

const FIRE = ['..4..', '..44.', '.444.', '.4444', '44444', '.444.', '..4..'], THIN = ['4...', '4...', '.4..', '.4..', '..4.', '..4.', '.4..', '.4..', '..4.', '..4.', '...4', '...4'];
const BELT = [13, 22, ['.GgggwwwwwwwwwwwgggG.', '..GGGGGGgwwwgGGGGGG..']];
const LOW_HOLE = [[18, 13], [21, 14], [24, 12], [28, 14], [29, 17], [27, 18], [26, 20.5], [22, 20.5], [18, 19], [19, 17]], LOW_FIRE = [LOW_HOLE, ['..4..', '.44..', '.444.', '44444', '44444', '.444.'], 21, 14, '5'];
const CHEST_HALF = [[24, 8], [22, 12], [25, 14], [22, 17], [25, 20], [23, 26], [38, 26], [38, 8]], CHEST_HOLE = [[19, 12], [22, 13], [24, 11], [27, 13], [28, 17], [26, 18], [25, 21], [22, 19], [19, 19], [20, 16]];
const HELM_HALF = [[22, -9], [24, -5], [22, -3], [23, 0], [23, 4], [25, 6], [22, 11], [34, 11], [34, -10]];
const chestWith = (hole, rows, x, y, k, soft) => { const c = flat(CHEST); return torn(c, [hole], light(inner(c), rows, x, y, k, soft)); };
const UPPER = { from: [29, 7], to: [78, -5], half: 5, runes: [[0.2, 0], [0.4, 1], [0.6, 2]] }, LOWER = { from: [33, 9], to: [68, 22], half: 3.6, ends: [-0.4, 0.5], runes: [[0.36, 3]], ph0: 1.4 };

const heldHelmet = () => torn(flat(...[BARE].map((l) => move([l[0], l[1], l[2].map((r) => r.replace(/y/g, 'k'))], 13, 34))), [[[27, 24], [27, 32], [32, 31], [34, 33], [36, 30], [38, 34], [40, 31], [45, 32], [45, 24]], [[36, 32], [38, 32], [37.5, 36], [36.5, 38]]]);
const HOOD_HOLES = [[[11, -5], [16, -5], [14, -2], [16, 0], [10, 1]], [[29, -10], [28, -7], [31, -5], [36, -5], [36, -10]], [[34, 5], [31, 6], [32, 8], [30, 11], [36, 11]]], emptyHood = () => ragged(faceless(flat(HELM)), HOOD_HOLES), fullHood = () => ragged(flat(HELM), HOOD_HOLES);
const smokeArm = (k) => torn(flat(ARMR), [[[30, 18], [34, 21], [36, 18], [39, 21], [44, 18], [44, 40], [30, 40]]], light(inner(flat([ARMR[0], ARMR[1], ARMR[2].slice(0, 20)])), ['.4..', '.44.', '..4.', '..4.', '.44.', '.4..'], 34, 21, k));

// ---- 4A: half of him is smoke
function half(k, { capes = [LOWER, UPPER], back = [], big = false, hood = false, rag = true, helm = HELM_HALF, wound = [CHEST_HALF, RUNES[0], 26, 14, '6'], bareArm = true } = {}) { const arm = flat(ARM), head = lick(flat(FLAME), k, -3);
  const claw = big ? light(flat(BIGCLAW), VEIN, 32, 12, k) : light(smoke(CLAW), THIN, 34, 13, k);
  const top = hood ? [torn(flat(HELM), [[[23, -13], [25, -9], [22, -7], [24, -4], [22, -2], [23, 0], [23, 4], [25, 6], [23, 8], [26, 11], [40, 12], [40, -13]]])] : [...(rag ? [flat(RAG)] : []), torn(flat(BARE), [helm])];
  return [...back, ...capes.map((c) => cape(k, c)), flat(LEGL), torn(flat(LEGR), [[[26, 24], [34, 24], [34, 33], [31, 31], [29, 34], [26, 31]]], inner(flat(LEGR))), head, big ? new Map() : claw, chestWith(...wound.slice(0, 4), k, wound[4]), flat(move(SKIRT, 0, 1)), flat(BELT), big ? claw : new Map(),
    bareArm ? torn(arm, [[[4, 16.5], [16, 16.5], [15, 19], [12, 21], [10, 19], [7, 22], [4, 20]]], inner(arm)) : arm, flat(...sword), flat(FUR), flat(COLLAR), ...top].filter((m) => m.size); }

// ---- 4B: his broken helmet in his hand
// HIS SPINE hangs from the helmet (user: 'adds like a spine under the helmet like he ripped his head apart'): typed bones, upright and lying; embers between them
const BONE = { L: 'eadfd0', m: 'c2ad9c', n: '94796e' }, BONES = { big: ['mLLLn', 'n.m.n', '..*..'], tip: ['mLLn.', '..m..', '.....'] }, JOINTS = 3; // user: 'half the spine lenghts' (it was 6)
const spine = (points, k) => { const m = new Map(); points.forEach(([x, y, dx, dy], j) => { const rows = BONES[j === JOINTS - 1 ? 'tip' : 'big'], lying = Math.abs(dx) > Math.abs(dy), way = (lying ? dx : dy) < 0 ? -1 : 1;
  rows.forEach((q, b) => [...q].forEach((c, a) => { if (c === '.') return; const u = (b - 1) * way, v = a - 2; m.set(`${Math.round(x) + (lying ? u : v)},${Math.round(y) + (lying ? v : u)}`, c === '*' ? INK[(k + j * 2) % 6 < 3 ? 5 : 6] : BONE[c]); })); }); return m; };
const hangingSpine = (k) => Array.from({ length: JOINTS }, (_, j) => [36 + [0, 1, 1][j] + Math.sin((k / PICS) * Math.PI * 2 - j * 0.6) * j * 0.4, 45 + j * 3, 0, 1]);
const SMOKE_FINGERS = [31, 28, ['..ixxxxxs.', '.ixxxxxxs.', '.ixxixxixs', 'ixxsixsixs', 'ixs.ixsixs', 'ixs.ixs.is', '.s..is..s.', '.....s....']], TRAIL = { from: [31, 8], to: [72, 19], half: 6, ends: [-0.6, 0.05, 0.7], cut: 0.68, runes: [[0.42, 0], [0.64, 1]] };
function bare(k, { capes = [TRAIL], back = [], head = 'hood', arm = 'steel', wound = [CHEST_HOLE, FIRE, 21, 13, '5'], mantle = false, cracks = null } = {}) { const armR = flat(ARMR), chest = chestWith(...wound.slice(0, 4), k, wound[4]); if (cracks) for (const [x, y] of cracks) if (chest.has(`${x},${y}`)) chest.set(`${x},${y}`, pulse(k) ? INK[5] : INK[6]);
  const helmet = heldHelmet();
  const right = arm === 'smoke' ? smokeArm(k) : torn(armR, [[[37, 8], [36, 11], [39, 12], [40, 14], [45, 13], [45, 8]]], inner(armR));
  const hood = head === 'hood' ? [emptyHood()] : [lick(flat(FLAME), k, -3)];
  return [...back, ...capes.map((c) => cape(k, c)), torn(flat(LEGL), [[[12, 28], [16, 30], [18, 28], [20, 32], [17, 33], [15, 35], [12, 33]]], inner(flat(LEGL))), flat(LEGR), ...(head === 'flame' ? hood : []), chest, flat(SKIRT_B), flat(ARM, ...sword), right, helmet, flat(arm === 'smoke' ? SMOKE_FINGERS : FINGERS), flat(FUR), ...(mantle || head === 'flame' ? [flat(COLLAR)] : []), ...(head === 'hood' ? hood : [flat(RAG)])]; }
// one whole cape hanging down behind him, its hem torn in long points (dark: it is behind him)
const HEM = [[-1, 27], [-0.86, 38], [-0.66, 31], [-0.5, 39], [-0.3, 32], [-0.08, 37], [0.14, 31], [0.36, 38], [0.52, 30], [0.72, 39], [0.88, 31], [1, 34]];
const hanging = (k) => { const m = new Map(), ph = (k / PICS) * Math.PI * 2; for (let y = 8; y <= 41; y++) { const w = 13 + Math.min(1, (y - 8) / 9) * 5 + (y - 8) * 0.16, sway = Math.sin(ph - y * 0.16) * Math.max(0, y - 16) * 0.05; for (let x = Math.ceil(23 - w); x <= 23 + w; x++) { const v = (x - 23) / w, a = HEM.findIndex((h) => h[0] >= v), [v0, y0] = HEM[Math.max(0, a - 1)], [v1, y1] = HEM[Math.max(1, a)], hem = y0 + ((y1 - y0) * (v - v0)) / (v1 - v0); if (y > hem) continue;
    const f = Math.sin(v * 15 + y * 0.05); m.set(`${Math.round(x + sway)},${y}`, v < -0.86 ? INK.u : f > 0.55 ? INK.r : INK.R); } }
  const all = new Set(m.keys()); for (const q of all) { const [x, y] = xy(q); if (NEXT.some(([a, b]) => !all.has(`${x + a},${y + b}`))) m.set(q, INK.e); } return [m]; };

// ---- THE USER'S MIX: '4A-3 body, 4B-2 head, and helmet' (the half broken body, the empty hood, his helmet in his hand)
function mixed(k, steel, blade) { const claw = light(smoke([CLAW[0], CLAW[1], CLAW[2].slice(0, 21)]), THIN, 34, 13, k);
  return [cape(k, LOWER), cape(k, UPPER), flat(LEGL), torn(flat(LEGR), [[[26, 24], [34, 24], [34, 33], [31, 31], [29, 34], [26, 31]]], inner(flat(LEGR))), ...(steel ? [] : [claw]), (DECO ? chestWith(CHEST_HALF, { cracks: ['...4.', '..4..', '..44.', '...4.', '..4..', '.4...', '.44..', '..4..'], burn: FIRE, eyes: ['.......', '.......', ...PAIR], gold: FIRE }[DECO], DECO === 'eyes' ? 25 : 26, 14, k, DECO === 'eyes' ? null : '5') : chestWith(CHEST_HALF, RUNES[4], 26, 14, k, '6')), flat(move(SKIRT, 0, 1)), flat(BELT), ...(steel ? [smokeArm(k)] : []), ...(tune.spine ? [spine(hangingSpine(k), k)] : []), heldHelmet(), flat(SMOKE_FINGERS), ...(blade ? [darkBlade(k, blade)] : []), flat(ARM, ...sword), flat(FUR), flat(COLLAR), emptyHood()]; }

// ---- THE DARK SWORD (user: 'also make his sword extend with darkness and rune'): his own sword stays inside, black smoke makes it longer, runes burn in the dark part
const GRIP_AT = [13, 34], SLOPE = [-0.53, 0.848], SMALL = [['4..', '444', '4.4', '4.4'], ['444', '4.4', '4.4', '..4'], ['44.', '.4.', '.44', '.4.']];
const BLADES = {
  long: { len: 41, half: (u) => (u < 5 ? 1.5 + u * 0.3 : u > 33 ? Math.max(0, (41 - u) * 0.4) : 2.9), signs: [[21, SMALL[0]], [26.5, SMALL[1]], [32, SMALL[2]]] },
  great: { len: 42, half: (u) => (u < 6 ? 1.5 + u * 0.5 : u > 32 ? Math.max(0, (42 - u) * 0.5) : 4.5 + (u - 6) * 0.03), signs: [[22.2, 2], [31, 0]] },
  flame: { len: 41, half: (u, side, k) => { const t = (((u * 0.17 + side * 0.23) % 1) + 1) % 1, big = u < 6 ? 0.3 + u * 0.11 : 1, end = u > 32 ? Math.max(0, (41 - u) / 9) : 1; return (3.8 + (1 - t) * 2.4 + Math.sin((k / PICS) * Math.PI * 2 + u * 0.7 + side) * 0.5) * big * end; }, signs: [[22.2, 2], [30.6, 0]] },
};
function darkBlade(k, kind, grow = 1, HILT = GRIP_AT, ALONG = SLOPE, top = 30, low = 72) { const reach = 12 + (BLADES[kind].len - 12) * grow; const { len, half, signs } = BLADES[kind], m = new Map();
  for (let y = top; y < low; y++) for (let x = -24; x < 24; x++) { const dx = x - HILT[0], dy = y - HILT[1], u = dx * ALONG[0] + dy * ALONG[1], v = dx * ALONG[1] - dy * ALONG[0]; if (u < 1 || u > len) continue; const h = u > reach ? 0 : half(u, Math.sign(v) || 1, k) * (grow < 1 ? Math.min(1, (reach - u) / 6) : 1); if (h > 0.35 && Math.abs(v) <= h) m.set(`${x},${y}`, INK.x); }
  const all = new Set(m.keys()); for (const q of all) { const [x, y] = xy(q); if (NEXT.some(([a, b]) => !all.has(`${x + a},${y + b}`))) m.set(q, all.has(`${x - 1},${y}`) ? INK.s : INK.i); }
  const spot = (u, v) => [Math.round(HILT[0] + ALONG[0] * u + ALONG[1] * v), Math.round(HILT[1] + ALONG[1] * u - ALONG[0] * v)], along = (x, y) => (x - HILT[0]) * ALONG[0] + (y - HILT[1]) * ALONG[1];
  if (DECO === 'cracks') { const line = [[13, 0], [18, 1.6], [21, -1.2], [25, 1.4], [28, -1.6], [32, 1], [35, -0.8], [39, 0]].map((q) => spot(...q)); glowLine(m, [...jag(line), ...jag([line[2], spot(24.5, -3.6)]), ...jag([line[3], spot(28, 3.8)]), ...jag([spot(3, 3.4), spot(7, 2.6), spot(11, 4)])], '5'); }
  if (DECO === 'burn') burn(m, (x, y) => (along(x, y) - 4) / 16, k);
  if (DECO === 'eyes') [[21, 0.2], [28.2, 0]].forEach(([u, v], i) => pairOfEyes(m, ...spot(u, v), k, i + 7));
  if (DECO === 'gold') for (const [x, y] of jag([spot(13, 0), spot(37, 0)])) for (const [a, c] of [[0, 'y'], [1, '5']]) if (m.has(`${x + a},${y}`)) m.set(`${x + a},${y}`, INK[c]);
  if (DECO) return m;
  for (const [u, sign] of signs) { const rows = Array.isArray(sign) ? sign : RUNES[sign]; light(m, rows, Math.round(HILT[0] + ALONG[0] * u - rows[0].length / 2), Math.round(HILT[1] + ALONG[1] * u - rows.length / 2), k, null); } return m; }

// ---- PHASE 1 drawn again (user: 'how do we tackle his phase 1 looks?', then 'i like 8B' for phase 3): the SAME knight before he breaks, at his own size
// (first-hero-art.mjs): the steel chest with gold straps, scarf, round sloping shoulders and fur of phase 3, all whole; no runes
const WHOLE_UP = { from: [29, 15], to: [61, 7], half: 4.1, whole: true }, WHOLE_LOW = { from: [31, 18], to: [55, 27], half: 3, whole: true, ph0: 1.4 };
const phase1 = (k, capes) => { const leg = [14, 28, ONE.LEG.stand]; return [...capes.map((c) => cape(k, c)), flat(leg), flat(flip(leg)), flat(ONE.TORSO), flat(ONE.ARM.R), flat(ONE.SKIRT), flat(ONE.ARM.L, ...ONE.SWORD), flat(...ONE.MANTLE), flat(ONE.HEAD)]; };

const CARDS = {
  final: ['Phase 3: your pick', 'first_hero_phase3_final', {
    F1: ['8B + 6C', 'The burning edges on his capes, and the black flame sword burning the same way.', (k) => { tune.spine = true; const layers = deco('burn', (n) => mixed(n, false, 'flame'))(k); tune.spine = false; return layers; }],
  }],
  one: ['Phase 1: his new look', 'first_hero_phase1', {
    P1: ['9A: One cape', 'The same knight as phase 3, but nothing is broken yet. One clean cape with a gold border, no runes.', deco('gold', (k) => phase1(k, [WHOLE_UP]))],
    P2: ['9B: Two capes', 'Two capes, just like in phase 3, both whole and with the gold border.', deco('gold', (k) => phase1(k, [WHOLE_LOW, WHOLE_UP]))],
    P3: ['9C: Embers', 'Two torn capes without gold. Only the tips glow a little: the fire of phase 3 has already started.', deco('ember', (k) => phase1(k, [{ ...WHOLE_LOW, whole: false, ends: [-0.4, 0.5] }, { ...WHOLE_UP, whole: false }]))],
  }],
  deco: ['Instead of runes: 4 ideas', 'first_hero_phase3_deco', {
    D1: ['8A: Cracks of light', 'One long crack of light runs through his cape, his chest and the dark blade, like the one in his smoke arm.', deco('cracks', (k) => mixed(k, false, 'great'))],
    D2: ['8B: Burning edges', 'The ends of his cape and the edge of the dark blade glow and burn away, like paper in a fire.', deco('burn', (k) => mixed(k, false, 'great'))],
    D3: ['8C: Eyes in the dark', 'Eyes like his own look out of the cape and the blade, and they blink: the fallen heroes are in there.', deco('eyes', (k) => mixed(k, false, 'great'))],
    D4: ['8D: Gold trim', 'No magic signs at all: a gold border on the cape, and the orange line of his own sword runs on through the dark blade.', deco('gold', (k) => mixed(k, false, 'great'))],
  }],
  runes: ['New runes: 3 sets', 'first_hero_phase3_runes', {
    R1: ['7A: Carved', 'Straight cuts, like signs scratched into stone with a knife.', using('carved', (k) => mixed(k, false, 'great'))],
    R2: ['7B: Seals', 'Old seals: a moon, an hourglass, an eye, a trident, a gate.', using('seals', (k) => mixed(k, false, 'great'))],
    R3: ['7C: Maze', 'Square lines that turn in on themselves, like a labyrinth.', using('maze', (k) => mixed(k, false, 'great'))],
  }],
  sword: ['Phase 3: the dark sword', 'first_hero_phase3_sword', {
    S1: ['6A: Long and thin', 'The smoke carries on in the line of his sword, twice as long, with three small runes.', (k) => mixed(k, false, 'long')],
    S2: ['6B: Great sword', 'The dark grows into a wide, heavy blade with two big runes. His own sword is its core.', (k) => mixed(k, false, 'great')],
    S3: ['6C: Black flame', 'The dark burns round his sword with ragged, moving edges, two big runes in it.', (k) => mixed(k, false, 'flame')],
  }],
  mix: ['Your mix', 'first_hero_phase3_mix', {
    M1: ['5A: Your mix', 'The body of 4A-3, the head of 4B-2, and his helmet in his hand. That whole arm is smoke.', (k) => mixed(k, false)],
    M2: ['5B: With the steel shoulder', 'The same, but the arm is the one of 4B-2: a steel shoulder, and smoke from the elbow down.', (k) => mixed(k, true)],
  }],
  a: ['Half broken: 4 versions', 'first_hero_phase3_4a', {
    A1: ['4A: No half hood', 'The rag of the hood beside his head is gone: half helmet, half smoke, and the scarf round his neck.', (k) => half(k, { rag: false, capes: [LOWER, { ...UPPER, from: [30, 10] }] })],
    A2: ['4A-2: Big claw', 'The smoke arm has grown into a huge claw, bigger than his sword arm. One wide cape.', (k) => half(k, { big: true, capes: [{ ...UPPER, half: 6, to: [80, -4] }] })],
    A3: ['4A-3: Hood still up', 'The good half keeps the hood and the helmet, the other half is torn away in one line from top to belt. You see both of him at once.', (k) => half(k, { hood: true, bareArm: false })],
    A4: ['4A-4: Fire inside', 'Only the lower part of his helmet is left and the smoke burns out of the top. A fire in his chest, his torn cape hangs down behind him.', (k) => half(k, { capes: [], back: hanging(k), helm: [[14, -10], [14, -3], [17, 0], [19, -1], [23, 0], [23, 4], [26, 3], [28, 7], [34, 6], [34, -10]], wound: LOW_FIRE })],
  }],
  b: ['Helmet in his hand: 4 versions', 'first_hero_phase3_4b', {
    B1: ['4B: Helmet in his hand', 'His broken helmet in his hand, a fire in his chest.', (k) => bare(k)],
    B2: ['4B-2: Smoke hand', 'The steel of that arm is gone too: a hand of smoke holds the helmet. One rune in the hole in his chest.', (k) => bare(k, { arm: 'smoke', wound: [[[20, 13], [21, 11], [24, 9.5], [25, 12], [28, 13], [27, 16], [30, 18], [26, 19], [25, 21.5], [22, 20], [18, 20], [19, 17], [17, 15]], RUNES[0], 21, 13, '6'] })],
    B3: ['4B-3: No hood', 'The hood is ripped off as well: his head is black smoke now, with a rag of the hood round his neck. Two torn capes.', (k) => bare(k, { head: 'flame', wound: LOW_FIRE, capes: [LOWER, UPPER] })],
    B4: ['4B-4: Cracked open', 'The light cracks out from the hole over his whole chest plate. A heavy collar, and the torn cape hangs down behind him.', (k) => bare(k, { mantle: true, wound: LOW_FIRE, capes: [], back: hanging(k), cracks: [[18, 18], [17, 18], [16, 17], [15, 17], [28, 17], [29, 17], [30, 18], [31, 18], [22, 11], [22, 10], [20, 21]] })],
  }],
};
const box = (m) => { const p = part([m]); delete p.frames; return p; };
export const look = (card, id, k) => Object.fromEntries(CARDS[card][2][id][2](k).map((m, i) => ['p' + i, box(m)]));
// for the moment his armour breaks (first-hero-break.mjs)
export const PIECES = { INK, PICS, NEXT, EYES, FIRE, UPPER, LOWER, CLAW, THIN, SMOKE_FINGERS, CHEST_HALF, SKIRT, BELT, ARM, FUR, COLLAR, LEGL, LEGR, sword, tune, deco, xy, flat, torn, inner, smoke, light, move, cape, chestWith, darkBlade, heldHelmet, emptyHood, fullHood, mixed, spine, hangingSpine, JOINTS };
if (process.argv[1]?.endsWith('first-hero-phase3-refine.mjs')) for (const [c, [name, note, looks]] of Object.entries(CARDS)) fs.writeFileSync(`docs/proposals/art-redraw/first-hero/phase3-${c.length > 1 ? c : '4' + c}.json`, JSON.stringify({ id: 'first_hero_phase3', note, name, zoom: 3, per: 1, bare: true, verdict: true, options: Object.entries(looks).map(([id, [label, idea]]) => ({ label, idea, parts: look(c, id, 0), film: { ms: 110, pics: Array.from({ length: PICS }, (_, k) => look(c, id, k)) } })) }));
