// PHASE 3 of the First Hero (user picked: 'his armour breaks', 'a bit bigger'): inside the armour is a body of black smoke with the SAME eyes and the SAME sword.
// 51 pixels high (he was 41), typed new. LOOKS only, round 2 (user on round 1: 'more variation, these designs make sense but not clean and not tidy enough').
// CLEAN = smooth edges, three calm tones of smoke (x core, s edge, i lit side), one cape, no crumbs, ONE glowing thing per design.
// Usage: node scripts/art/boss-draw/first-hero-phase3.mjs   -> docs/proposals/art-redraw/first-hero/phase3.json. [x, y, rows]; middle = x 23, soles = y 40.
import fs from 'node:fs';
import { SWORD, LEG, RUNES } from './first-hero-art.mjs';
import { LAYERS } from './first-hero-looks.mjs';
import { part } from './first-hero-party-rig.mjs';

const INK = { ...LAYERS.COLOURS, ...LAYERS.STAR_CLOTH, x: '221d2e', s: '3a3150', i: '4f4676', 4: 'ffc4ae', 5: 'e2745f', 6: '8f4a78' }, PICS = 12;
const flip = ([x, y, rows]) => { const w = Math.max(...rows.map((r) => r.length)), swap = { a: 'c', c: 'a', u: 'R', R: 'u', i: 's' }; return [47 - x - w, y, rows.map((r) => [...r.padEnd(w, '.')].reverse().map((c) => swap[c] || c).join(''))]; };
const move = ([x, y, rows], dx, dy) => [x + dx, y + dy, rows], cut = ([x, y, rows], a, b) => [x, y + a, rows.slice(a, b)];

// ---- smoke, clean
const HOOD_S = [13, -11, ['............ss', '..........ssxs', '.........sixs', '........sixxs', '........sixxxs', '.......sixxxxs', '......sixxxxxxs', '.....sixxxxxxxxs', '....sixxxkkkxxxxs', '...sixxkkkkkkkxxxs', '..sixxkkkkkkkkkxxxs', '..sixkkkkkkkkkkkxxs',
  '.sixxkkyykkkyykkxxxs', '.sixxkkkkykykkkkxxxs', '.sixxxkkkkkkkkkxxxxs', '..sixxkkkkkkkkkxxxs', '..sixxxkkkkkkkxxxxs', '...sixxxkkkkkxxxxs', '....ssxxxxxxxxxss']];
const TORSO = [13, 7, ['.......xxxxxxx', '....ssxxxxxxxxxss', '..ssixxxxxxxxxxxxss', '.siixxxxxxxxxxxxxxxs', 'siixxxxxxxxxxxxxxxxxs', 'sixxxxxxxxxxxxxxxxxxs', 'sixxxxxxxxxxxxxxxxxxs', '.sixxxxxxxxxxxxxxxxs', '.sixxxxxxxxxxxxxxxxs', '..sixxxxxxxxxxxxxxs', '...sixxxxxxxxxxxxs', '...sixxxxxxxxxxxxs', '....sixxxxxxxxxxs', '....sixxxxxxxxxxs', '....sixxxxxxxxxxs']];
const ARM = [7, 9, ['....ssss.', '..ssixxxs', '.siixxxxs', '.sixxxxxs', 'ssixxxxxs', 's.sixxxxs', '..sixxxs.', '..sixxxs.', '..sixxxs.', '.ssixxxs.', 's.sixxxs.', '..sixxxs.', '.sixxxxs.', '.sixxxxs.', '.sixxxxs.', '.sixxxxs.', '..sixxxs.', '..sixxxs.', '..ssssss.', '..sixixis', '..sixixis', '..sixixis', '...sssss.']];
const FREE = [flip(cut(ARM, 0, 17)), [31, 26, ['.sixxxs..', '.sixxxxs.', '.sixxxxxs', '.sxsxxsxs', '.sx.sx.sx', '..s..s..s']]];
const LEGS = [14, 21, ['..sixxxxxxxxxxxs', '..sixxxxxxxxxxxs', '.sixxxxxsxxxxxxxs', '.sixxxxs.sixxxxxs', '.sixxxxs.sixxxxxs', '.sixxxs...sixxxxs', '.sixxxs...sixxxxs', '..sixxs...sixxxs', '..sixxs....sixxs', '..sixxs....sixxs', '..sixxs....sixxs', '.sixxxs....sixxxs', '.sixxxs....sixxxs', '.sixxs......sixxs', '..sixs......sixs', '..sxs.......sxs', '...s.........s']];
const TRAIL = [13, 20, ['..sixxxxxxxxxxxxxxs..', '..sixxxxxxxxxxxxxxs..', '..sixxxxxxxxxxxxxxs..', '.sixxxxxxsxxxxxxxxxs.', '.sixxxxxxsxxxxxxxxxs.', '.sixxxxxsxxxxxsxxxxs.', '.sixxxxxsxxxxxsxxxxs.', 'sixxxxxxsxxxxxxsxxxxs', 'sixxxxxsxxxxxxxsxxxxs', 'sixxxxxsxxxxxxxsxxxxs', 'sixxxxs.sixxxxs.sixxs', '.sixxxs.sixxxxs.sixxs', '.sixxs..sixxxxxs.sixs', '..sixs...sixxxxs.sxs.', '...sxs...sixxxs..ss..', '....ss....sixxs......', '...........sixs......', '...........sxs.......', '............s........']];
// ---- his blue cloth, bigger
const HOOD_B = [13, -11, ['.........eee', '.........euRe', '........eurRe', '.......eurrRRe', '......eurrrrRRe', '.....eurreeerrRe', '....eurreQQQerrRe', '...eurreQkkkQerrRe', '..eurreQkkkkkQerrRe', '..eurrQkkkkkkkQrrRe', '.eurreQkkkkkkkQerrRe', '.etrrQkkkkkkkkkQrrtRe',
  '.etrQkkyykkkyykkQrtRe', '.eurQkkkkykykkkkQrrRe', '.eurQkkkkkkkkkkkQrrRe', '.eurrQkkkkkkkkkQrrRRe', '..eurrQkkkkkkkQrrRRe', '...eurrQkkkkkQrrRRe', '....eurrQQQQQrrRRe', '.....eeerrrrrRRee', '........eeeee']];
const CLOAK = [6, 8, ['...........eeeeeeeeeeeee', '........eeeurrrrrrrrrrrReee', '......eeurrrrrrrrrrrrrrrrrRee', '.....eurrrrrrGGrrrrrGGrrrrrrRe', '....eurrrrrrrrGGGgGGGrrrrrrrrRe', '....eurrrrrRrrrrGwGrrrrRrrrrrRe', '...eurrrrrRrrrrrrGrrrrrrRrrrrrRe', '...eurrrrrRrrrrrrrrrrrrrRrrrrrRe', '...eurrrrRrrrrrrrrrrrrrrrRrrrrRe', '..eurrrrrRrrrrrrrrrrrrrrrRrrrrrRe', '..eurrrrRrrrrrrrrrrrrrrrrrRrrrrRe', '..eurrrrRrrrrRrrrrrrrRrrrrRrrrrRe', '.eurrrrRrrrrrRrrrrrrrRrrrrrRrrrrRe', '.eurrrReurrrReurrrrrReurrrReurrrRe', '.eurrRe.eurrRe.eurrRe.eurrRe.eurRe', '.eurRe...eurRe..eRRe...eurRe..eRRe', '.eRRe.....eRRe...ee.....eRRe...eRe', '.eee.......ee............ee.....ee']];
const SCARF = [13, 6, ['...ee.........eee', '..eurreeeeeeeerrRe', '.eurrrrrrrrrrrrrRRe', '.euurrrrrrrrrrrRRRe', '..eeRRrrrrrrrRRRee', '....eeeeRRReeee', '........eee']];
const SKIRT = [14, 22, ['..eurrrrrrrrrrRe', '..eurrrrtttrrrRe', '.eurrrrrrtrrrrrRe', '.eurrrRrrrrrRrrRe', '.eurrrRrrrrrRrrRe', 'eurrrRRrrrrrRRrrRe', 'eurrrReurrrReRrrRe', 'eurrRe.eurRe.eRrRe', 'eRRee...eRe...eRRe', 'eee......e.....eee']];
// ---- steel
const PLATE_L = [13, 9, ['...ddddd', '..dabbbbb', '.dabbbbbbb', '.dabbbbbbc', '.dabbbbbbbc', '.dabbbbbbc', '..dabbbbc', '..dddddddd', '...dabbbbc', '...dabbbc', '...dddddd', '...GgggwwG', '...GgwwggG', '....GGGGG']];
const SHOULDER = [6, 7, ['....P...P....', '...PqP.PqP...', '..PqppPqppP..', '.PqpppqpppvP.', 'PqpppqpppvvP.', 'PqppvqppvvvP.', '.PvvvvvvvvP..', '..PPPPPPPP...']];
const GLOVE = [8, 21, ['.ddddddd', 'dabbbbcd', '.dabbbcd', '.ddddddd', '..dabbcd', '..dddddd', '.dabbbcd', '.dbdbdbd', '.dbdbdbd', '.dbdbdbd', '..ddddd.']];
const CROWN = [14, -11, ['.........d', '.........da.', '...d....dabd....d', '...dad..dabd..dad', '...dabd.dabcd.dacd', '...dabbdabbcddabcd', '...dabbbabbbcabbcd', '..GgggwwggggwwgggGG', '..GGGGGGGGGGGGGGGGG']];
const PAD = [6, 8, ['...ddddd...', '..dabbbbdd.', '.dabbbbbbcd', 'dabbbbbbccd', 'dGgggwwgGGd', '.GGGGGGGGG.']];
const RIBS = [11, 8, ['.......ddd...', '....ddabbbd..', '..ddabbbbbbdd', '.dabbbbbbbbbb', '.dabbbbbbbdad', '.dabbbbbbda..', '..dabbbda....', '..ddabbd.....', '...dabbda....', '...ddabbd....', '....dabbda...', '....ddabbda..', '.....dabbbdad', '.....ddabbbbb', '.....GggwwgGw', '.....GGGGGGGG']];
const BELT = [14, 21, ['..GggggwwwggggG', '..GgGGGGwGGGGgG', '...GG..GGG..GG']];
const legA = [13, 26, LEG.tall2], BOOTS = [cut(legA, 8, 15), flip(cut(legA, 8, 15))];
// ---- the one glowing thing
const RUNE = ['....4....', '4...4...4', '.4..4..4.', '..4.4.4..', '...444...', '....4....', '...444...', '..4...4..', '.4.....4.', '4.......4'];
const HEART = ['....6...', '...656..', '..6556..', '.655456.', '.6544556', '65444456', '65444456', '.654456.', '..6556..', '...66...'], HEART2 = ['...6....', '...656..', '..65556.', '.6554556', '65444556', '65444456', '65444456', '.654456.', '..6556..', '...66...'];

const flat = (layers) => { const m = new Map(); for (const [x, y, rows] of layers) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.' || c === ' ') return; if (!INK[c]) throw new Error('no colour ' + c); const q = `${x + i},${y + j}`; m.delete(q); m.set(q, INK[c]); })); return m; };
const glow = (m, rows, x0, y0, k) => { const on = new Set(); rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') on.add(`${x0 + i},${y0 + j}`); })); const bright = Math.sin((k / PICS) * Math.PI * 2) > 0; for (const q of m.keys()) { if (on.has(q)) { m.set(q, INK[4]); continue; } const [x, y] = q.split(',').map(Number); if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => on.has(`${x + a},${y + b}`))) m.set(q, INK[bright ? 5 : 6]); } return m; };
// one cape, like his old one but longer: smooth edge, a clean notch at the end, three runes
const cape = (k, [x0, y0] = [32, 10], [x1, y1] = [76, -3], half = 4.4) => { const ph = (k / PICS) * Math.PI * 2, L = x1 - x0, m = new Map(), mid = (t) => y0 + (y1 - y0) * t + Math.sin(t * 6 - ph) * 3.4 * t;
  for (let x = x0; x <= x1; x++) { const t = (x - x0) / L, h = half * (0.7 + 0.45 * Math.sin(0.3 + t * 2.3)), c = mid(t), a = Math.round(c - h), b = Math.round(c + h), notch = (t - 0.88) / 0.12; for (let y = a; y <= b; y++) { const v = (y - c) / h, open = notch > 0 ? notch * 0.75 : -1; if (Math.abs(v) < open) continue; m.set(`${x},${y}`, y === a || y === b || x === x1 || (open > 0 && Math.abs(v) < open + 0.25) ? INK.e : v < -0.45 ? INK.u : v > 0.45 ? INK.R : INK.r); } }
  for (const [t, i] of [[0.24, 0], [0.48, 1], [0.72, 2]]) RUNES[i].forEach((r, j) => [...r].forEach((c, n) => { const q = `${Math.round(x0 + L * t) - 2 + n},${Math.round(mid(t)) - 3 + j}`; if (c !== '.' && m.has(q)) m.set(q, INK[4]); })); return m; };
const sway = (m, k, above) => new Map([...m].map(([q, c]) => { const [x, y] = q.split(',').map(Number); return [`${x + (y < above ? Math.round(Math.sin((k / PICS) * Math.PI * 2 + y * 0.5) * Math.min(1, (above - y) * 0.2)) : 0)},${y}`, c]; }));
const sword = SWORD.map((l) => move(l, -3, 0));
// B: left of the break = the knight, right of it = the smoke. BREAK = the x of the break, row by row from y -11
const BREAK = [24, 24, 23, 22, 22, 23, 24, 25, 25, 24, 23, 23, 23, 23, 23, 24, 25, 24, 23, 22, 22, 23, 24, 25, 25, 24, 23, 22, 22, 23, 24, 24, 23], left = (m) => new Map([...m].filter(([q]) => { const [x, y] = q.split(',').map(Number); return x < (BREAK[y + 11] ?? 23); }));
const FACE = [13, -11, ['', '', '', '', '', '', '', '........Qabb', '.......Qaabbb', '......Qaabbbb', '......Qabbbbb', '.....Qabbbbbb', '', '', '....Qkkabbkkk', '.....Qabbbbkk', '......Qabbbbk', '.......Qabbbb']];

const LOOKS = {
  A: ['A: Hood of smoke', 'His hood is still there, but it is smoke now. One rune on his chest holds him together.', (k) => [cape(k), glow(flat([LEGS, TORSO]), RUNE, 19, 12, k), flat([ARM, ...FREE, ...sword]), flat([SCARF]), sway(flat([HOOD_S]), k, -5)]],
  B: ['B: Split in two', 'One clean break from head to belt: left the knight, right the smoke. The light shines out of the break.', (k) => { const knight = left(flat([move(TORSO, 0, 0), PLATE_L, HOOD_B, FACE])), m = new Map([...flat([LEGS, legA, flip(legA), TORSO, SKIRT]), ...sway(flat([HOOD_S]), k, -5), ...knight]);
    for (let y = -8; y <= 21; y++) { const x = BREAK[y + 11]; if (y >= 0 && y <= 3) continue; if (m.has(`${x},${y}`)) { m.set(`${x},${y}`, INK[4]); if (m.has(`${x + 1},${y}`)) m.set(`${x + 1},${y}`, INK[Math.sin((k / PICS) * Math.PI * 2) > 0 ? 5 : 6]); } } return [cape(k), m, flat([...FREE, ARM, GLOVE, SHOULDER, ...sword])]; }],
  C: ['C: Broken crown', 'His helmet broke open at the top and sits on the smoke like a crown. Steel shoulders and his gold belt are left.', (k) => [cape(k), glow(flat([LEGS, TORSO]), RUNES[1], 21, 13, k), flat([BELT, ARM, ...FREE, PAD, flip(PAD), ...sword]), flat([cut(HOOD_S, 6, 19)]), flat([CROWN])]],
  D: ['D: Empty cloak', 'No armour and no legs: only his blue hood and a heavy torn cloak are left, with smoke inside.', (k) => { const robe = flat([CLOAK]); glow(robe, RUNE.slice(1, 9), 19, 15, k); return [new Map([...sway(new Map([...flat([TRAIL])].map(([q, c]) => { const [x, y] = q.split(',').map(Number); return [`${x},${-y}`, c]; })), k, -31)].map(([q, c]) => { const [x, y] = q.split(',').map(Number); return [`${x},${-y}`, c]; })), flat([ARM, ...FREE]), robe, flat([[7, 27, ARM[2].slice(18)], ...sword, HOOD_B])]; }],
  E: ['E: Burning heart', 'His chest plate is torn open like ribs, and inside burns what kept him alive. His boots are left too.', (k) => [cape(k), flat([LEGS, ...BOOTS, TORSO]), flat([RIBS, flip(RIBS), [16, 7, ['GG...........GG', 'GwG.........GwG', '.GgG.......GgG.', '..GG.......GG..']]]), flat([[19, 12, Math.floor(k / 3) % 2 ? HEART2 : HEART]]), flat([ARM, ...FREE, ...sword]), sway(flat([HOOD_S]), k, -5)]],
};
const box = (m) => { const p = part([m]); delete p.frames; return p; };
export const look = (id, k) => Object.fromEntries(LOOKS[id][2](k).map((m, i) => ['p' + i, box(m)]));
const him = JSON.parse(fs.readFileSync('docs/proposals/art-redraw/first-hero/party.json')).options[0];
fs.writeFileSync('docs/proposals/art-redraw/first-hero/phase3.json', JSON.stringify({ id: 'first_hero_phase3', note: 'first_hero_phase3_round2', name: 'Phase 3: his armour breaks', zoom: 3, per: 1, bare: true, verdict: true, options: [{ ...him, label: 'Now', idea: 'As he is now, for size.' }, ...Object.entries(LOOKS).map(([id, [label, idea]]) => ({ label, idea, parts: look(id, 0), film: { ms: 110, pics: Array.from({ length: PICS }, (_, k) => look(id, k)) } }))] }));
