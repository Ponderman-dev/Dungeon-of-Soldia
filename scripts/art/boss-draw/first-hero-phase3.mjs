// PHASE 3 of the First Hero (user picked: 'his armour breaks', 'a bit bigger'): hood and armour shatter, inside is a body of black smoke with the SAME eyes, held
// together by glowing salmon runes. 51 pixels high (he was 41), typed new, same pixel size, SAME sword. LOOKS only: three options for the user to pick from.
// Usage: node scripts/art/boss-draw/first-hero-phase3.mjs   -> docs/proposals/art-redraw/first-hero/phase3.json. [x, y, rows]; middle = x 23, soles = y 40.
import fs from 'node:fs';
import { SWORD, LEG, RUNES } from './first-hero-art.mjs';
import { LAYERS } from './first-hero-looks.mjs';
import { smoke } from './first-hero-party.mjs';
import { part } from './first-hero-party-rig.mjs';

const INK = { ...LAYERS.COLOURS, ...LAYERS.STAR_CLOTH, x: '1f1b28', s: '332c3e', o: '483f54', 4: 'ffc4ae', 5: 'e2745f', 6: '8f4a78' }, PICS = 12;
const flip = ([x, y, rows]) => { const w = Math.max(...rows.map((r) => r.length)), swap = { a: 'c', c: 'a' }; return [47 - x - w, y, rows.map((r) => [...r.padEnd(w, '.')].reverse().map((c) => swap[c] || c).join(''))]; };
const move = ([x, y, rows], dx, dy) => [x + dx, y + dy, rows];

// ---- the smoke body
const HEAD = [12, -10, [
  '.........o.............', '........os.......o.....', '....o...osx.....os.....', '....so...sxo...osx..o..', '....osx..sxxo.osxx..so.', '.o...sxo.oxxxsxxxs.osx.', '.so..sxxosxxxxxxxxosxs.', '.osx.oxxxxxxxxxxxxxxxo.', '..sxsxxxxxkkkkkxxxxxs..',
  '..osxxxxkkkkkkkkkxxxso.', '...sxxxkkkkkkkkkkkxxs..', '...sxxxkyykkkyykxxxxs..', '...osxxkkkykykkkxxxso..', '....sxxxkkkkkkkkxxxs...', '....osxxkkkkkkkxxxso...', '.....osxxkkkkkxxxso....', '......osxxxxxxxxso.....', '......sxxxxxxxxxxs.....']];
const TORSO = [13, 8, [
  '..osxxxxxxxxxxxxxso..', '.osxxxxxxxxxxxxxxxso.', 'osxxxxxxxxxxxxxxxxxso', 'sxxxsxxxxxxxxxxxsxxxs', 'sxxsoxxxxxxxxxxxosxxs', 'osxxsxxxxxxxxxxxsxxso', '.sxxxxxxxxxxxxxxxxxs.', '.osxxsxxxxxxxxxsxxso.', '..sxxxsxxxxxxxsxxxs..', '..osxxxsxxxxxsxxxso..', '...sxxxxxxxxxxxxxs...', '...osxxxxxxxxxxxso...', '....sxxxxxxxxxxxs....', '....sxxxxxxxxxxxs....', '...osxxxxxxxxxxxso...', '...sxxxxxxxxxxxxxs...']];
const ARM = [7, 9, ['....ossx.', '..osxxxxs', '.osxxxxxs', '.sxxxsxxs', 'osxxsoxxs', 'sxxxxxxso', 'sxxxxxxs.', 'osxxxxxs.', '.sxxxxs..', '.sxxxso..', '.osxxs...', '.sxxxs...', '.sxxxxs..', 'osxxxxs..', 'osxxxxs..', '.sxxxxs..', '.osxxso..', '..sxxs...', '..sxxso..', '.osxxxs..', '.sxsxsxs.', '.sxsxsxs.', '..ssxss..']];
const CLAW = [31, 9, ['.xsso....', 'sxxxxso..', 'sxxxxxso.', 'sxxsxxxs.', 'sxxosxxso', 'osxxxxxxs', '.sxxxxxxs', '.sxxxxxso', '..sxxxxs.', '..osxxxs.', '...sxxso.', '...sxxxs.', '..sxxxxs.', '..sxxxxso', '..sxxxxso', '..osxxxs.', '...sxxso.', '...sxxs..', '..osxxxs.', '..sxxxxxs', '.sxsxxsxs', '.sx.sx.sx', '.s..sx..s', '.o...s..o', '.....o...']];
const LEGS = [13, 23, ['..osxxxxxxxxxxxxxxs..', '..sxxxxxxxsxxxxxxxs..', '.osxxxxxxssxxxxxxxso.', '.sxxxxxxs..sxxxxxxs..', '.sxxxxxxs..sxxxxxxxs.', '.sxxxxxs....sxxxxxxs.', '.osxxxxs....osxxxxs..', '..sxxxxs.....sxxxxs..', '..osxxs......osxxxs..', '..sxxxs.......sxxxs..', '.osxxxs.......sxxxso.', '.sxxxxs......osxxxxs.', '.sxxxs........sxxxxs.', '.osxxs........osxxs..', '..sxx.s........sxxso.', '.s.xs..........s.x.s.', '..o.s...........os...', '......................']];
const TAIL = [10, 22, ['.....osxxxxxxxxxxxxxso....', '....osxxxxxxxxxxxxxxxxs...', '....sxxxsxxxxxxxxsxxxxso..', '...osxxsoxxxxxxxxosxxxxs..', '...sxxxsxxxxsxxxxxsxxxxso.', '..osxxxxxxxsosxxxxxxsxxxs.', '..sxxsxxxxxxsxxxxxxxosxxs.', '..sxsosxxxxxxxxxxxxxxsxxso', '.osxxsxxxxxsxxxxsxxxxxxxs.', '.sxxxxxxsxxxxxxsosxxxxxs..', '.sxxsxxsosxxxxxxsxxxxxso..', '.osxosxxsxxxxxxxxxxxxs....', '..so.osxxxxxsxxxxxxxso....', '..o....sxxxxxxxxxxso......', '....o...osxxxxxxxs....o...', '...os.....sxxxxso....so...', '..........osxxs...o.......', '............sxso..........', '.............so...........']];
// ---- what is left of the armour. 5 = the light inside, at the break
const MASK = [12, -10, ['', '', '', '', '.........d', '.......ddab5', '......dabbb4', '.....dabbbc5', '....dabbbbcd', '....dabbbbbcd', '....dabbbddk', '....dabk', '....dabbk', '....dabbbk', '....dabbbbk', '.....dabbbc5', '.....ddabbc4', '.......dabb5', '........ddd']];
const BREAST = [13, 9, ['.GGggG5', 'GgwwggGG5', 'GwgddbbbcG', '.GdaabbbccG5', '.dabbbbbbcd5', '.dabbabbccd', '..dabbbbcd5', '..dabbbccd5', '...dabbcd', '...ddabccd5', '....dabcd5', '...GgggGG', '...GwwwgG5', '....GGgG']];
const PAULDRON = [5, 7, ['....P....P...', '..P.PqP.PqP..', '..PqPpqPpqqP.', '.PqppqPppqvP.', 'PqppvPqpqvvP.', 'PpqvvPpqvvPP.', '.PvvPPqvvP...', '..PPP.PPP....']];
const PLATES = [6, 21, ['.ddddddd.', 'dabbbbccd', '.dabbbcd.', '.ddddddd.', '..dabcd..', '..ddddd..', '.dabbbcd.', '.dddddd..', '.dabdbdc.', '.dbddbdd.', '..ddddd..']];
const SKIRT = [13, 22, ['...errrrrrrrrrrrRe...', '..eurrrrtttrrrrrRRe..', '..eurrrrrtrrrrrrrRe..', '.eurrRrrrrrrrRrrrRRe.', '.eurrRrrrrrrrRrrrrRe.', 'eurrRRrrrrrrrRRrrrRRe', 'eurrRRerrrrrReRRrrrRe', 'errRRe.errrRRe.eRrrRe', 'eRRe...eerrRe...eRrRe', 'eRe......eRRe....eRRe', 'ee........ee......ee.']];
const COLLAR = [10, 6, ['.ee....................ee..', 'eurree..............eeerrRe', 'eurrrreeeeeeeeeeeeeerrrrrRe', '.errttrrrruurrruurrrrttrRRe', '..eRrrttrrrrrrrrrrrttrRRRe.', '...eeRRrttrrrrrrttrRRRee...', '.....eeeRRRrrrrRRReee......', '.........eeRRRRee..........', '...........eeee............']];
// a rag of the hood still on one side of his head, its point torn off
const RAG = [26, -9, ['...e........', '..eue..e....', '..eurReue...', '...eurrrRe..', '...eeurrrRe.', '.....eurrtRe', '......errrRe', '......eurrRe', '.....eurrRRe', '.....errrRe.', '....eurrRRe.', '....errrRe..', '...eurrRRe..', '..eurrrRe...', '.eurrrRRe...', 'eurrrRRe....']];
const legA = [13, 26, LEG.tall2], CHIPS = [[['.ad', 'abd', 'bd.'], ['ab', 'd.'], ['.d', 'ac', 'd.'], ['GgG', '.G.'], ['dabd', '.dcd'], ['a.', 'bd'], ['Gw', '.G']]][0];
const chips = (list) => list.map(([x, y, i]) => [x, y, CHIPS[i]]);
// C: the halves of his helmet (MASK, twice) and the plates hang in the air where they burst apart
const PLATE = [-2, 12, ['..GGGGG...', '.GgwwggGG.', 'GwgdddggwG', 'dabbbbccGd', 'dabbbbbccd', '.dabbbbcd.', '..dabbccd.', '...dabcd..', '....ddd...']];
const SHIN = [3, 29, ['.ddddd.', 'dabbccd', 'dabbbcd', '.dabbcd', '.dabcd.', '..dbcd.', '..GggG.', '...GG..']];

// cracks of light running over the smoke [x, y, rows]
const VEINS = { arm: [9, 11, ['....4', '...45', '...4.', '..54.', '..4..', '..45.', '...4.', '...4.', '..45.', '.54..', '.4...', '.45..', '..4..', '..4..']], claw: [32, 12, ['.4....', '.45...', '..4...', '..454.', '...4.5', '...4..', '...45.', '....4.', '....4.', '...54.', '...4..', '...4..', '...45.', '....4.']],
  legL: [16, 25, ['...4.', '..45.', '..4..', '.54..', '.4...', '.45..', '..4..', '..4..', '.45..', '.4...']], legR: [26, 25, ['.4....', '.45...', '..4...', '..45..', '...4..', '...4..', '..54..', '...4..', '...45.', '....4.']],
  belly: [18, 23, ['.....4......', '.....45.....', '......4.....', '.....54.....', '.....4......', '....45......', '....4....4..', '....45..44..', '.....4..4...', '.....444....', '......4.....', '......45....', '.......4....']] };
// round, not flat: the side the light comes from is a little paler
const round = (m) => { const out = new Map(m); for (const [q, c] of m) { if (c !== INK.x) continue; const [x, y] = q.split(',').map(Number); let n = 0; while (m.has(`${x - 1 - n},${y}`) && n < 6) n++; if (n >= 1 && n < 4 + ((y * 7) % 3 ? 0 : 1)) out.set(q, INK.s); } return out; };
// ---- light: a rune (4) with a glow on what is round it (5, then 6; softly pulsing)
const BIG = ['....4....', '4...4...4', '.4..4..4.', '..4.4.4..', '...444...', '....4....', '...444...', '..4...4..', '.4..4..4.', '4...4...4', '....4....'];
const light = (m, rows, x0, y0, k, far = true, next = INK[5]) => { const on = new Set(); rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') on.add(`${x0 + i},${y0 + j}`); })); const wide = Math.sin((k / PICS) * Math.PI * 2) > -0.2;
  for (const q of m.keys()) { if (on.has(q)) { m.set(q, INK[4]); continue; } const [x, y] = q.split(',').map(Number), near = (l) => l.some(([a, b]) => on.has(`${x + a},${y + b}`)); if (near([[1, 0], [-1, 0], [0, 1], [0, -1]])) m.set(q, next); else if (far && near(wide ? [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]])) m.set(q, INK[6]); } };
const body = (layers) => round(flat(layers)), veins = (m, ...list) => { for (const l of list) light(m, l[2].map((r) => r.replace(/5/g, '.')), l[0], l[1], 0, false, INK[6]); };
const flat = (layers) => { const m = new Map(); for (const [x, y, rows] of layers) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.' || c === ' ') return; if (!INK[c]) throw new Error('no colour ' + c); const q = `${x + i},${y + j}`; m.delete(q); m.set(q, INK[c]); })); return m; };
const shift = (m, f) => new Map([...m].map(([q, c]) => { const [x, y] = q.split(',').map(Number), [a, b] = f(x, y); return [`${x + Math.round(a)},${y + Math.round(b)}`, c]; }));
const hash = (n) => { const v = Math.sin(n * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
// his cape, torn in two long tails; the ends fall apart into smoke; runes burn on it
const tail = (k, [x0, y0], [x1, y1], half, runes, ph0) => { const ph = (k / PICS) * Math.PI * 2 + ph0, L = x1 - x0, mid = (t) => y0 + (y1 - y0) * t ** 0.8 + Math.sin(t * 6.2 - ph) * 3.2 * t, m = new Map();
  for (let x = x0; x <= x1; x++) { const t = (x - x0) / L, h = half * (0.62 + 0.5 * Math.sin(0.5 + t * 2.4)) , c = mid(t), top = h + (hash(Math.floor(x / 2) + ph0 * 7) - 0.5) * 1.6 * t, low = h + hash(Math.floor(x / 3) + 40 + ph0 * 7) * 2.6 * t;
    for (let y = Math.round(c - top); y <= Math.round(c + low); y++) { const v = y - c, gone = (t - 0.72) / 0.28, slit = t > 0.5 && Math.abs(v - 0.6) < (t - 0.5) * 1.8; if (slit) continue; const n = hash((x >> 1) * 13 + (y >> 1) * 29 + ph0); if (gone > 0 && n < gone * 0.95) continue;
      m.set(`${x},${y}`, gone > 0 && n < gone + 0.35 ? (gone > 0.6 ? INK.o : INK.s) : y === Math.round(c - top) || y === Math.round(c + low) ? INK.e : v < -h * 0.4 ? INK.u : v > h * 0.45 ? INK.R : INK.r); } }
  for (const [t, i] of runes) light(m, RUNES[i], Math.round(x0 + L * t) - 2, Math.round(mid(t)) - 3, k, false); return m; };
const cape = (k, up) => new Map([...tail(k, [33, 9], [70, 20], 3.6, [[0.34, 2]], 1.6), ...tail(k, [32, 7], [78, up], 4.6, [[0.2, 0], [0.42, 1], [0.63, 2]], 0)]);
const licks = (m, k) => shift(m, (x, y) => [y < -2 ? Math.sin((k / PICS) * Math.PI * 2 + y * 0.9) * Math.min(1.2, (-2 - y) * 0.22) : 0, 0]);
const sword = SWORD.map((l) => move(l, -4, 1)), hover = (l, k, i) => move(l, 0, Math.round(Math.sin((k / PICS) * Math.PI * 2 + i * 1.3)));

const LOOKS = {
  A: ['A: Half broken', 'One side of helmet, chest and shoulder still holds, the other side has burst open: black smoke with light in the cracks.', (k) => { const b = new Map([...body([LEGS]), ...flat([legA, flip(legA)]), ...body([TORSO])]); light(b, BIG, 21, 12, k); const claw = body([CLAW]); veins(claw, VEINS.claw); const top = flat([move(BREAST, 0, 1), ARM, PLATES, ...sword, COLLAR, PAULDRON]); return [cape(k, -4), b, claw, flat([SKIRT]), top, flat([RAG]), licks(body([HEAD]), k), flat([MASK, ...chips([[41, 26, 0], [43, 21, 1]]).map((l, i) => hover(l, k, i))])]; }],
  B: ['B: Only smoke', 'All armour gone. Light runs through his arms and legs and one big rune holds him together; a rag of the hood round his neck.', (k) => { const b = body([LEGS, TORSO]); light(b, BIG, 19, 13, k); veins(b, VEINS.legL, VEINS.legR); const claw = body([CLAW]), arm = body([ARM]); veins(claw, VEINS.claw); veins(arm, VEINS.arm); return [cape(k, -4), b, claw, arm, flat(sword), flat([COLLAR]), licks(body([HEAD]), k)]; }],
  C: ['C: Burst apart', 'His helmet and plates hang in the air around him, held by the light. No legs any more, his body ends in a trail of smoke.', (k) => { const b0 = body([TAIL]); veins(b0, VEINS.belly); const b = shift(b0, (x, y) => [y > 26 ? Math.sin((k / PICS) * Math.PI * 2 - y * 0.35) * (y - 26) * 0.12 : 0, 0]), t = body([TORSO]); light(t, BIG, 19, 10, k); const claw = body([CLAW]), arm = body([ARM]); veins(claw, VEINS.claw); veins(arm, VEINS.arm); return [cape(k, -4), b, t, claw, arm, flat(sword), licks(body([HEAD]), k), flat([move(MASK, -10, -2), move(flip(MASK), 10, 3), PLATE, move(flip(PLATE), 0, 3), move(SHIN, 36, 4)].map((l, i) => hover(l, k, i)))]; }],
};
const box = (m) => { const p = part([m]); delete p.frames; return p; };
export const look = (id, k) => { const all = LOOKS[id][2](k), out = { smoke: box(shift(smoke(k, false), (x, y) => [0, -1])) }; all.forEach((m, i) => { out['p' + i] = box(m); }); return out; };
const him = JSON.parse(fs.readFileSync('docs/proposals/art-redraw/first-hero/party.json')).options[0];
fs.writeFileSync('docs/proposals/art-redraw/first-hero/phase3.json', JSON.stringify({ id: 'first_hero_phase3', name: 'Phase 3: his armour breaks', zoom: 3, per: 1, bare: true, verdict: true, options: [{ ...him, label: 'Now', idea: 'As he is now, for size.' }, ...Object.entries(LOOKS).map(([id, [label, idea]]) => ({ label, idea, parts: look(id, 0), film: { ms: 110, pics: Array.from({ length: PICS }, (_, k) => look(id, k)) } }))] }));
