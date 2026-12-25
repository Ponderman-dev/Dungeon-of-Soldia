// PHASE 3 of the First Hero, REFINING (user: "let's get 1A and 3C for now, we can start refine from there"). 4A = 1A 'half broken', 4B = 3C 'helmet in his hand'.
// Broken steel gets a pale torn rim; the salmon light is only in the wound and the runes (no light line round every break, no loose chips, no crumbs).
// Usage: node scripts/art/boss-draw/first-hero-phase3-refine.mjs   -> docs/proposals/art-redraw/first-hero/phase3-refine.json. [x, y, rows]; middle = x 23, soles = y 40.
import fs from 'node:fs';
import { SWORD, LEG, RUNES } from './first-hero-art.mjs';
import { LAYERS } from './first-hero-looks.mjs';
import { part } from './first-hero-party-rig.mjs';

const INK = { ...LAYERS.COLOURS, ...LAYERS.STAR_CLOTH, x: '221d2e', s: '3a3150', i: '4f4676', 4: 'ffc4ae', 5: 'e2745f', 6: '8f4a78' }, PICS = 12;
const flip = ([x, y, rows]) => { const w = Math.max(...rows.map((r) => r.length)), swap = { a: 'c', c: 'a', u: 'R', R: 'u', i: 's' }; return [47 - x - w, y, rows.map((r) => [...r.padEnd(w, '.')].reverse().map((c) => swap[c] || c).join(''))]; };
const move = ([x, y, rows], dx, dy) => [x + dx, y + dy, rows], xy = (q) => q.split(',').map(Number);
const HELM = [11, -11, ['...........eee...........', '..........eurRe..........', '..........eurRRe.........', '.........eurrrRe.........', '........eurreerRe........', '.......eurreQQerRe.......', '......eurreQaaQerRe......', '.....eurrrQdabdQrrRe.....', '....eurrrQddabddQrrRe....', '...eutrrQdaabbcdQrrtRe...', '..eutrrkQdabbbcdQkrrtRe..', '..etrrkkdabbbbccdkkrrtRe.',
  '..etrrkkkyykbkyykkkrrtRe.', '.eurrrdkkkkybykkkkdrrrRe.', '.eurrrdabkkkbkkkcddrrrRe.', '.eerrrdabbkkbkkbccdrrRRe.', '..eurrrdabbkbkbccdrrRRe..', '...eurrdaabbkbbccdrrRe...', '....eurrdaabkbccdrrRe....', '.....eerrdaabccdrrRe.....', '......eeeddddddeeee......']];
const CHEST = [11, 9, ['......GgG.......GgG......', '....GgwGdddddddddGwgG....', '...dGgwGabbbdbbbcGwgGd...', '...dGgwGabbbdbbccGwgGd...', '...daGwgGabbdbbcGgwGcd...', '...dabGwgGggwggGgwGbcd...', '...dabbGGwwwwwwwGGbccd...', '...dabbbdGGGGGGGdbbccd...', '....dabbbbbbdbbbbbccd....', '....ddabbbbbdbbbbccdd....', '.....ddddddddddddddd.....', '.....dabbbbbdbbbbccd.....', '......dabbbbdbbbccd......', '.....GgggwwwwwwwgggG.....', '.....GgGGGGwwwGGGGgG.....', '......GG..GgwgG..GG......']];
const ARM = [5, 10, ['..ddddd..', '.dabbbcd.', 'daabbbccd', 'dabbbbccd', 'GggwwwggG', '.GGGGGGG.', '..NnnnN..', '..NnNnN..', '..NnnnN..', '..NNnNN..', '.ddddddd.', '.dabbbcd.', 'daabbbccd', '.ddabcdd.', '..dabcd..', '..dabcd..', '.GgwwwgG.', '.dabbbcd.', '.ddddddd.', '.dabdbdcd', '.dbddbddd', '.dabdbdcd', '..dddddd.']];
const FUR = [3, 5, ['....P....P...', '..P.PqP.PqP..', '..PqPpqPpqqP.', '.PqppqPppqvP.', 'PqppvPqpqvvP.', 'PpqvvPpqvvPP.', '.PvvPPqvvP...', '..PPP.PPP....']];
const FLAME = [11, -14, ['...........s.............', '...........ss............', '......s....sis...........', '......ss..sixs.....s.....', '......sis.sixxs...ss.....', '.......sixsixxxs.sxs.....', '...s...sixxxxxxs.sxs.....', '...ss..sixxxxxxxsxxs..s..', '...sis.sixxxxxxxxxxs.ss..', '....sixsixxxxxxxxxxxsxs..', '....sixxxxxxxxxxxxxxxxs..', '.....sixxxxxxxxxxxxxxs...', '.....sixxxkkkkkkkxxxxs...', '......sixkkkkkkkkkxxs....', '......sixkkkkkkkkkxxs....',
  '......sixyykkkyykxxs.....', '......sixkkykykkkxxs.....', '......sixkkkkkkkkxxs.....', '......sixxkkkkkkxxxs.....', '......sixxxkkkkxxxxs.....', '......sixxxxxxxxxxxs.....', '......sixxxxxxxxxxxs.....', '.....sixxxxxxxxxxxxxs....', '.....sixxxxxxxxxxxxxs....']];
const LEGL = [13, 26, LEG.tall2], LEGR = flip(LEGL), ARMR = flip(ARM), sword = SWORD.map((l) => move(l, -5, 1));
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
const FINGERS = [33, 29, ['dabdbdcd', 'dabdbdcd', '.dd.dd.d']];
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
function cape(k, { from, to, half, ends = [-0.55, 0.15, 0.75], cut = 0.66, runes = [], tears = [], ph0 = 0 }) { const [x0, y0] = from, [x1, y1] = to, ph = (k / PICS) * Math.PI * 2 + ph0, L = x1 - x0, m = new Map(), mid = (t) => y0 + (y1 - y0) * t ** 0.85 + Math.sin(t * 5.6 - ph) * 2.6 * t;
  for (let x = x0; x <= x1; x++) { const t = (x - x0) / L, h = half * (0.72 + 0.45 * Math.sin(0.35 + t * 2.4)), c = mid(t); let low = h; for (const [at, deep, wide] of tears) low -= Math.max(0, 1 - Math.abs(t - at) / wide) * deep * h;
    for (let y = Math.round(c - h); y <= Math.round(c + low); y++) { const v = (y - c) / h; if (t > cut) { const u = (t - cut) / (1 - cut); if (!ends.some((e, i) => Math.abs(v - e) < 0.46 * (1 - u / [0.78, 1, 0.6][i % 3]))) continue; }
      const fold = Math.abs(v - 0.12 - 0.2 * Math.sin(t * 5 + 1)) < 0.12 && t > 0.12; m.set(`${x},${y}`, v < -0.45 ? INK.u : v > 0.45 || fold ? INK.R : INK.r); } }
  for (let n = 0; n < 3; n++) for (const q of [...m.keys()]) { const [x, y] = xy(q); if (x > x0 && NEXT.filter(([a, b]) => m.has(`${x + a},${y + b}`)).length < 1 + (n < 2)) m.delete(q); }
  const shape = new Set(m.keys()); for (const q of shape) { const [x, y] = xy(q); if (x > x0 && NEXT.some(([a, b]) => !shape.has(`${x + a},${y + b}`))) m.set(q, INK.e); }
  for (const [t, i] of runes) light(m, RUNES[i], Math.round(x0 + L * t) - 2, Math.round(mid(t)) - 3, k, null); return m; }
// the hood without a helmet in it: dark, with the eyes
const faceless = (m) => new Map([...m].map(([q, c]) => { const [x, y] = xy(q); return [q, EYES.has(q) ? INK.y : 'abcdQk'.split('').some((l) => INK[l] === c) && y > -7 ? (y > 6 ? INK.x : INK.k) : c]; }));
const ragged = (m, holes) => { const left = new Map([...m].filter(([q]) => { const [x, y] = xy(q); return !holes.some((p) => inside(x + 0.01, y + 0.01, p)); })); for (const q of left.keys()) { const [x, y] = xy(q); if (NEXT.some(([a, b]) => m.has(`${x + a},${y + b}`) && !left.has(`${x + a},${y + b}`))) left.set(q, INK.e); } return left; };

const LOOKS = {
  A: ['4A: Half broken (from 1A)', 'Half his helmet, his fur and one side of the chest plate still hold. The rest of him is smoke, and one rune in his chest keeps him together.', (k) => {
    const chest = flat(CHEST), wound = light(inner(chest), RUNES[0], 26, 14, k, '6'), arm = flat(ARM), claw = light(smoke(CLAW), ['4...', '4...', '.4..', '.4..', '..4.', '..4.', '.4..', '.4..', '..4.', '..4.', '...4', '...4'], 33, 13, k), head = lick(flat(FLAME), k, -3), helm = flat(BARE);
    return [cape(k, { from: [33, 9], to: [68, 22], half: 3.6, ends: [-0.4, 0.5], runes: [[0.36, 2]], ph0: 1.4 }), cape(k, { from: [32, 7], to: [78, -5], half: 5, runes: [[0.2, 0], [0.4, 1], [0.6, 2]] }), flat(LEGL), torn(flat(LEGR), [[[26, 24], [34, 24], [34, 33], [31, 31], [29, 34], [26, 31]]], inner(flat(LEGR))), head, claw,
      torn(chest, [[[24, 8], [22, 12], [25, 14], [22, 17], [25, 20], [23, 26], [38, 26], [38, 8]]], wound), flat(move(SKIRT, 0, 1)), flat([13, 22, ['.GgggwwwwwwwwwwwgggG.', '..GGGGGGgwwwgGGGGGG..']]), torn(arm, [[[4, 13], [14, 13], [14, 18], [11, 20], [9, 18], [7, 21], [4, 19]]], inner(arm)), flat(...sword), flat(COLLAR), flat(FUR), flat(RAG),
      torn(helm, [[[22, -9], [24, -5], [22, -3], [23, 0], [23, 4], [25, 6], [22, 11], [34, 11], [34, -10]]])]; }],
  B: ['4B: Helmet in his hand (from 3C)', 'He took off his broken helmet and holds it by the split top. Nothing is left under the hood but his eyes, and the hole in his chest still burns.', (k) => {
    const chest = flat(CHEST), wound = light(inner(chest), ['..4..', '..44.', '.444.', '.4444', '44444', '.444.', '..4..'], 21, 13, k, '5'), armR = flat(ARMR), helmet = torn(flat(...[BARE].map((l) => move([l[0], l[1], l[2].map((r) => r.replace(/y/g, 'k'))], 14, 34))), [[[28, 24], [28, 32], [33, 31], [35, 33], [37, 30], [39, 34], [41, 31], [46, 32], [46, 24]], [[37, 32], [39, 32], [38.5, 36], [37.5, 38]]], new Map());
    return [cape(k, { from: [31, 8], to: [72, 19], half: 6, ends: [-0.6, 0.05, 0.7], cut: 0.68, runes: [[0.42, 0], [0.64, 1]], tears: [[0.3, 0.5, 0.06]] }), torn(flat(LEGL), [[[12, 28], [16, 30], [18, 28], [20, 32], [17, 33], [15, 35], [12, 33]]], inner(flat(LEGL))), flat(LEGR), torn(chest, [[[19, 12], [22, 13], [24, 11], [27, 13], [28, 17], [26, 18], [25, 21], [22, 19], [19, 19], [20, 16]]], wound), flat(SKIRT_B), flat(ARM, ...sword), flat(FUR),
      torn(armR, [[[36, 8], [38, 12], [40, 11], [41, 14], [45, 13], [45, 8]]], inner(armR)), helmet, flat(FINGERS), ragged(faceless(flat(HELM)), [[[11, -5], [16, -5], [14, -2], [16, 0], [10, 1]], [[29, -10], [28, -7], [31, -5], [36, -5], [36, -10]], [[34, 5], [31, 6], [32, 8], [30, 11], [36, 11]]])]; }],
};
const box = (m) => { const p = part([m]); delete p.frames; return p; };
export const look = (id, k) => Object.fromEntries(LOOKS[id][2](k).map((m, i) => ['p' + i, box(m)]));
fs.writeFileSync('docs/proposals/art-redraw/first-hero/phase3-refine.json', JSON.stringify({ id: 'first_hero_phase3', note: 'first_hero_phase3_round4', name: 'Phase 3, refining 1A and 3C', zoom: 3, per: 1, bare: true, verdict: true, options: Object.entries(LOOKS).map(([id, [label, idea]]) => ({ label, idea, parts: look(id, 0), film: { ms: 110, pics: Array.from({ length: PICS }, (_, k) => look(id, k)) } })) }));
