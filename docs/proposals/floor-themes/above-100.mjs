// THE WAY TO SELA (135-139) AND VHAROX (155-159) AND THEIR ROOMS (140, 160) (samples). Built on the catacombs (`old`), drawn by the game's own `buildUp`.
// Sela: covered mirrors, then bare ones, then broken ones, then SHE looks out of them. Vharox (user: 'a bit more'): his storm breaks the wall open floor by floor until he looks in.
// Style as in boss-rooms.mjs: small hand-typed sprites, flat shades, big = a stack; props only along the wall and at the far edges, flat things in the fight area.
// Run: node docs/proposals/floor-themes/above-100.mjs <out folder>  -> floor-135..140, 155..160 .png
import fs from 'node:fs';
import * as L from './lib.mjs';
import { buildUp } from '../../../src/systems/floorThemes.js';
import { hex, grid, seeded } from './below-100.mjs';
const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true });
const put = (g, rows, x, y, only) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.' && g[y + j]?.[x + i] && (!only || only.includes(g[y + j][x + i]))) g[y + j][x + i] = c; }));
const from = (rows) => { const g = grid(rows[0].length, rows.length); put(g, rows, 0, 0); return g; };

// ---- SELA: mirrors
const top = ['.........H.........', '.......gHGHg.......', '....H..GHLHG..H....', '...gHGGHkkkHGGHg...', '...GHkkkaaakkkHG...', '..GHkaaaaaaaaakHG..', '.gHkaaaaaaaaaaakHg.', '.GHkaaaaaaaaaaakgG.'];
const midRow = ['.GHkaaaaaaaaaaakgG.', '.GHkaaaaaaaaaaakgG.', '.HGkaaaaaaaaaaakGg.', '.GHkaaaaaaaaaaakgG.', '.GGkaaaaaaaaaaakgg.'];
const foot = ['.GHkkkkkkkkkkkkkgG.', '.gHGGGHGGGGGHGGGHg.', '..gg.gGHHHHHGg.gg..', '..g...gg.g.gg...g..'];
const streaks = (g) => { g.forEach((r, y) => r.forEach((c, x) => { const k = (x + y) % 19; if (c === 'a' && (k < 3 || k === 5)) r[x] = 'A'; })); return g; };
const tall = (h) => streaks(from([...top, ...Array.from({ length: h - top.length - foot.length }, (_, i) => midRow[i % 5]), ...foot]));
const her = ['...LLLLL...', '..LLlllLL..', '.LLlllllLL.', '.LlllllllL.', '.LlqqlqqlL.', '.LllllllLL.', '.LLllqllLL.', '.LLAlllALL.', '.LL.AlA.LL.', '.L.AAGAA.L.', '.LAAAGAAAL.', '.L.AAGAA.L.', '...AAGAA...'];
const cracks = ['......s....', '......s....', 's....ss....', '.ss..s...ss', '...sss.ss..', '....SSs....', '...sSSs....', '.ss..s.ss..', 's....s...s.', '....s.....s', '....s......', '...s.......'];
const hole = ['..KKK...', '.KKKKK..', 'KKKKKKK.', '.KKKKKKK', '..KKKKK.', '...KKK..', '....K...'];
const M = { plain: tall(42), broken: tall(42), her: tall(42) };
put(M.broken, cracks, 4, 14, 'aA'); put(M.broken, hole, 7, 27, 'aAs'); put(M.her, her, 4, 13, 'aA');
const stand = tall(28), standBroken = tall(28), standHer = tall(28); put(standBroken, cracks, 4, 8, 'aA'); put(standHer, her, 4, 9, 'aA');
const oval = streaks(from(['.....gHg.....', '...gHGHGHg...', '..GHkkkkkHG..', '.gHkaaaaakHg.', '.HkaaaaaaakG.', 'gHkaaaaaaakGg', 'GkaaaaaaaaakG', 'HkaaaaaaaaakG', 'GkaaaaaaaaakG', 'HkaaaaaaaaakG', 'gHkaaaaaaakGg', '.HkaaaaaaakG.', '.gHkaaaaakGg.', '..GGkkkkkGg..', '...gGHGHGg...', '.....ggg.....']));
const ovalBroken = from(oval.rows()); put(ovalBroken, cracks, 1, 2, 'aA');
const covered = ['.......TT.......', '.....TTTtTT.....', '....TTttTTtT....', '...TTtTTTTtTt...', '..TTTtTTtTTtTt..', '..TTtTTTtTTTtt..', '..TtTTtTtTTttu..', '..TtTTtTTtTttu..', '..TtTTtTTtTttu..', '..TTtTtTTtTTtu..', '..TTtTtTTtTTtu..', '..TTtTTtTTtTtu..', '.TTTtTTtTTtTttu.', '.TTtTTTtTTtTttu.', '.TTtTTtTTTtTTtu.', '.TtTTTtTTtTTTtu.', '.TtTTtTTTtTTttu.', '.TtTTtTTtTTtTtu.', 'TTtTTtTTtTTtTttu', 'TtTTtTTTtTTTtTtu', 'TtTTtTTuuTTtTTtu', 'tuTutTukkuTtuTtu', '.u.uuggkkgguu.u.', '...gGg....gGg...'];
const shelfMirrors = ['...eeeeeeeeeeeee...', '..eKKKKKKKKKKKKKe..', '.eKKgHgKKKKKKgHKKe.', '.eKGaAaGKKgHGaAGKe.', '.eKHaaAHKGaAHaaHKe.', '.eKGAaaGKHaaGAaGKe.', '.eKKGHGKKGAaGGHKKe.', '.eKKKGKKKKHGKKGKKe.', '.eKKKHKKKKGKKKHKKe.', '.eKKKGKKKKHKKKGKKe.', 'nnnnnnnnnnnnnnnnnnn'];
const shard = ['....S....', '...SS....', '...Ssq...', '..SSsq...', '..Sssq...', '..SssqS..', '.SSssqSq.', '.SssqqSsq', '.SssqSSsq', 'SSssqSsqq', 'SssqqSsq.', '.ssqqssq.', '..sqqsq..'];
const shardTall = ['.....S.....', '....SS.....', '....SSq....', '...SSsq....', '...SssqS...', '...SssqSq..', '..SSssqSsq.', '..SsssqSsq.', '..SssqqSsq.', 'S.SssqqSsq.', 'SqSssqSSsqS', 'SqsssqSssqq', 'SssssqSsqqq', '.sssqqSsqq.', '..ssqqsqq..'];
const shardsLow = ['.....S......', '.S...Ss...S.', '.Ssq.Ssq.Ss.', 'SSsqSssqSSsq', '.sqqssqqsqq.'];
const glitter = ['..s......S...', '.Ss...q......', '......Ss..s..', 's..S...q.....', '....q.....Ssq', '.Ss.....s....', '......S......'];
const pane = (seed) => { const g = grid(15, 15), rnd = seeded(seed); for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) g[y][x] = (x + y) % 13 < 2 || (x + y) % 13 === 4 ? 'A' : 'a'; let x = 2 + Math.floor(rnd() * 10); for (let y = 0; y < 15; y++) { g.set(x, y, 'k'); if (rnd() < 0.7) x += rnd() < 0.5 ? 1 : -1; if (y === 7) for (let i = 1; i < 7; i++) g.set(x + (seed % 2 ? i : -i), y + Math.floor(i / 2), 'k'); } for (const [i, j] of [[0, 0], [14, 0], [0, 14], [14, 14], [13, 14], [1, 0]]) g[j][i] = '.'; return g.rows(); };
// her crown of glass spikes over the door
const halo = (() => { const half = ['........................', '......................SS', '......................Ss', '.............S........Ss', '.............SS.......Ss', '..............Ss......Ss', '..............Ssq.....Ss', '......S.......SSsq....Ss', '......SS.......Ssq....Ss', '.......SSs......Ssq...Ss', '........SSsq....Ssq...Ss', '.........SSsq....Ssq..Ss', '..SS......SSsqq..Ssq..Sq', '...SSSss...SSssq..Ss..Sq', '.....SSssqq..Sssq.Ssq.Sq', '.......SSsssq.SSsq.Sq.qq', '..........SSsqq.Ssq.gHGH', '............SSsq..gHGGGg', '..............sqgHGGg...', '...............gHGg.....', '..............gHGg......', '.............gHGg.......', '.............GHg........', '.............gG.........']; return half.map((r) => r + [...r].reverse().join('')); })();

// ---- VHAROX: the wall broken open to a storm
const cloud = ['......cccccc............', '...cccCCCCCcccc..ccc....', '.cccCCCmmCCCCccccCCccc..', 'ccCCCCCCCCcccCCCCCCCCcc.', '.ccccccccccccccccccccccc'], cloud2 = ['....cccc......', '..ccCCCCccc...', 'ccCCCCCCCCcccc', '..cccccccccc..'];
const bolt = ['......Y...', '.....Yy...', '....YY....', '....Yy....', '...YY.....', '...YYYY...', '.....Yy...', '....YY....', '....Yy....', '...YYyY...', '...Yy..Y..', '..YY...yY.', '..Yy......', '.YY.......', '.Yy.......', '.Y........', 'Y.........', 'y.........'], boltS = ['...Y.', '..Yy.', '..Y..', '.YYY.', '...Yy', '..Yy.', '..Y..', '.Y...', '.y...'];
// courses = [left, right] of every brick row that is gone (5 px each); the stones around it stay in their rows
function breach(w, courses, seed, { clouds = [], bolts = [], rain = 14 } = {}) {
  const h = courses.length * 5, g = grid(w, h), rnd = seeded(seed), inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y][x] !== '.';
  courses.forEach(([a, b], k) => { let l = a, r = b; for (let j = 0; j < 5; j++) { if (j === 2) { l += rnd() < 0.5 ? 1 : 0; r -= rnd() < 0.5 ? 1 : 0; } for (let x = l; x <= r; x++) g.set(x, k * 5 + j, k < courses.length * 0.45 ? 'k' : 'u'); } });
  clouds.forEach(([c, x, y]) => put(g, c, x, y, 'ku')); for (let i = 0; i < rain; i++) { const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h); put(g, ['.r', 'r.'], x, y, 'kuc'); }
  bolts.forEach(([b, x, y]) => put(g, b, x, y, 'kucCmr'));
  const e = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] !== '.') { if (!inside(x, y + 1)) e.push([x, y, 'E']); else if (!inside(x, y - 1) || !inside(x + 1, y)) e.push([x, y, 'K']); else if (!inside(x - 1, y)) e.push([x, y, 'D']); } e.forEach(([x, y, c]) => (g[y][x] = c)); return g.rows();
}
const holeS = breach(22, [[6, 12], [3, 17], [1, 19], [4, 20], [6, 15], [9, 13]], 3, { clouds: [[cloud2, 2, 7]], rain: 9 });
const holeM = breach(26, [[7, 15], [3, 20], [1, 24], [0, 22], [2, 24], [3, 21], [6, 22], [9, 16]], 8, { clouds: [[cloud2, 0, 7], [cloud2, 11, 15]], bolts: [[bolt, 8, 14]], rain: 14 });
const holeR = breach(24, [[9, 17], [5, 21], [3, 23], [1, 21], [2, 23], [4, 19], [7, 18]], 5, { clouds: [[cloud, -2, 6]], bolts: [[boltS, 9, 14]], rain: 12 });
const holeBig = breach(72, [[12, 50], [4, 62], [1, 70], [0, 71], [3, 66], [8, 69], [17, 54]], 12, { clouds: [[cloud, 2, 4], [cloud, 40, 3], [cloud2, 27, 1], [cloud2, 58, 14]], bolts: [[bolt, 3, 12], [bolt, 60, 12]], rain: 34 });
const holeLow = breach(20, [[2, 18], [1, 19], [3, 17], [6, 13]], 6, { clouds: [[cloud2, 2, 4]], rain: 8 });
const openSky = breach(76, [[0, 75], [4, 74], [1, 69], [7, 75], [3, 67], [9, 72], [13, 60], [22, 53]], 21, { clouds: [[cloud, 2, 3], [cloud, 46, 1], [cloud2, 28, 7], [cloud, -8, 20], [cloud, 56, 17], [cloud2, 33, 1]], bolts: [[bolt, 10, 8], [bolt, 58, 6], [boltS, 26, 11]], rain: 46 });
const slit = breach(8, [[0, 7], [0, 7], [0, 7], [0, 6], [1, 7], [2, 6]], 4, { clouds: [[cloud2, -3, 8]], rain: 6 });
// his head in the hole: dark against the sky, only the eyes light
const peek = ['.....H..................H.....', '....HH..................HH....', '....HHh................hHH....', '.....HHh..............hHH.....', '.....hHHn..nnnnnnnn..nHHh.....', '......hHnnnbbbbbbbbnnnHh......', '.......nnbbbbBBBBbbbbnn.......', '......nnbbbbbBBBBbbbbbnn......', '......nbbnnbbbBBbbbnnbbn......', '.....nnbbYYnnbbbbnnYYbbnn.....', '.....nbbbyYYYnbbnYYYybbbn.....', '.....nbbbbnyybbbbyynbbbbn.....', '......nbbbbbbbBBbbbbbbbn......', '......nnbbbbbbBBbbbbbbnn......', '.......nnbbbnbbbbnbbbnn.......', '........nnbbbbbbbbbbnn........'];
const wing = ['...................bb.', '.................bbn..', '..............bbBnn...', '...........bbbBnvvn...', '........bbbBnnvvvvn...', '.....bbbnnvvnvvvVvn...', '..bbbnvvvvvvnvvVvvn...', '.bnnvvvvvvVvnvvvvn....', 'bn.nvvvvVvvnvvvvn.....', 'n...nvvVvvvnvvvn......', '.....nvvvv.nvn........', '......nvn...n.........', '.......n..............'];
const claws = ['..D....D....D..', '..Dd...Dd...Dd.', '.DDd..DDd..DDd.', '.Dd...Dd...Dd..', '.Dd...DDd..Dd..', 'DDd...Dd..DDd..', 'Dd...DDd..Dd...', 'Dd...Dd...Dd...', 'DDd..Dd..DDd...', 'Dd..DDd..Dd....', 'Dd..Dd...Dd....', '.d..Dd..DDd....', '.....d..Dd.....', '.........d.....'];
const bricks = ['..........eeee........', '....eEEe..eEED..ee....', '....EEED.DEEDD.eEED...', '..DDDDDDeeeeDDDEEDD.e.', '.eeeeEDeEEEEEDeeeeDDED', 'eEEEEDDEEEEEDDEEEEEDDD', 'EEEEDDDEEEEDDDEEEEDDD.', '.DDDDD.DDDDDD.DDDDDD..'], brickS = ['...eeee....', '...EEED.ee.', '.eeeDDDEEED', 'eEEEDeeeeDD', 'EEEDDEEEDD.', '.DDDD.DDD..'];
const scale = ['.bB.', 'bBBn', 'bBnn', '.nn.'], scales = ['.bB........', 'bBBn...bB..', '.nn...bBBn.', '....b..nn..', '...bBn....b', '.b..n....bn', 'bBn........'];
const rod = ['.....s.....', '..s..Y..s..', '...s.Y.s...', '.....O.....', '.s..OOo..s.', '...OOOoo...', '....Ooo....', '.....O.....', '...OOOoo...', '..p....Oo..', '...oOOOo...', '..Oo...p...', '...OOOoo...', '..p....Oo..', '...oOOOo...', '.....Oo....', '....pOo....', '.....Oo....', '.....Oo....', '.....Oo....', '...eEOoE...', '..eEEpoED..', '.eEEEDDEDD.', '.EEDDDEEDD.']; // a copper coil round a pole (never a crossbar: no crosses)
const nest = ['.....w......w....t..', '..w.wW.bBb..Ww..wW..', '...wW.bBBBn.bBb.w...', '.t..WbBBsBnbBBBnWw..', '..WwbBsBBBnBBsBnwW.w', '.wWtbBBBBnbBBBBnWwW.', 'wWwWtbBBsnbBsBnwWtw.', '.WtWwWnnnWwnnnWwWwWt', 'wWwWtWwWwtWwWtwWwWw.', '.wtwWwWtWwWwWwWwtw..', '..w.wwWwwtwwWww.w...'];
const egg = ['..bBb..', '.bBBBb.', '.BsBBBn', 'bBBBsBn', 'bBBBBBn', 'bBsBBnn', '.bBBBn.', 'wWnnnWw', '.wWwWw.'];
const eggOpen = ['b..B..b', 'bB.Bbbn', 'bBKKKBn', 'bBBKBBn', 'bBsBBnn', '.bBBBn.', 'wWnnnWw', '.wWwWw.'];
const puddle = ['.......zzzzzz.......', '...zzzzxxxxxxzzzz...', '..zxxxxxxxXXxxxxxzz.', '.zxxxXXxxxxxxxxxxxxz', 'zxxxxxxxxxxxxxXXxxxz', '.zzxxxxxXxxxxxxxxzz.', '...zzzzxxxxxxxzzz...', '.......zzzzzzz......'], puddleS = ['....zzzzz....', '.zzzxxxxxzz..', 'zxxxxXXxxxxz.', '.zxxxxxxxxxxz', '..zzzxxxxzzz.', '.....zzzz....'];
// a lightning strike burnt into the floor: a black star with a few cracks that still glow
const scorch = (() => { const w = 60, h = 44, g = grid(w, h), rnd = seeded(77); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - 30) / 15, (y - 22) / 11) + (rnd() - 0.5) * 0.35; if (d < 0.75) g[y][x] = 'q'; else if (d < 1 && rnd() < 0.6) g[y][x] = 'q'; }
  for (let k = 0; k < 9; k++) { let a = (k / 9) * 6.283 + 0.3, x = 30, y = 22; const n = 16 + rnd() * 12; for (let i = 0; i < n; i++) { g.set(x, y, 'q'); g.set(x + 1, y, 'q'); if (i > 3 && i < n * 0.7) g.set(x, y, i % 5 < 3 ? 'i' : 'q'); x += Math.cos(a); y += Math.sin(a) * 0.75; if (rnd() < 0.3) a += (rnd() - 0.5) * 1.4; } } return g.rows(); })();
const scorchS = ['....q...q...', '.q...q.q..q.', '..qqqqqqqq..', '...qqiiqq.q.', 'qqqqiqqiqqq.', '..qqqiqqqq..', '.q.qqqqqq.qq', 'q...q.q..q..', '....q..q....'];

export const THEMES = {
  sela: { from: 135, boss: 140, tint: '0x2e2a26', seeds: [64, 85, 103, 142, 167, 21], old: { fills: [2, 0, 1, 1, 2, 0], props: [[5, 'tomb', 114, 98, true], [3, 'tomb', 0, 176], [5, 'candles', 117, 91], [2, 'candles', 3, 169], [2, 'urn', 28, 69], [4, 'candles', 88, 72]] },
    palette: hex({ H: 0xa38b54, G: 0x7f6a3d, g: 0x5a4a2c, L: 0xb4ccce, l: 0x86aeb5, A: 0x52808c, a: 0x3d626e, k: 0x263d46, K: 0x15181a, s: 0x93a5b2, S: 0xbccad3, q: 0x66788a, T: 0x8d8676, t: 0x6f695b, u: 0x504b41, e: 0x2a2620, n: 0x6b6455 }),
    sprites: { mirror: M.plain.rows(), mirrorBroken: M.broken.rows(), mirrorHer: M.her.rows(), stand: stand.rows(), standBroken: standBroken.rows(), standHer: standHer.rows(), oval: oval.rows(), ovalBroken: ovalBroken.rows(), covered, shelfMirrors, shard, shardTall, shardsLow, glitter },
    wall: [[1, 'shelfMirrors', 35, 32], [2, 'shelfMirrors', 77, 18], [3, 'shelfMirrors', 77, 46], [2, 'oval', 58, 16], [5, 'ovalBroken', 58, 16], [3, 'mirror', 35, 17], [4, 'mirrorBroken', 77, 17], [5, 'mirrorHer', 35, 17]],
    glows: [[4, 8, 150, 14, '0x7fa6b8', 0.09], [5, 121, 170, 14, '0x7fa6b8', 0.1]],
    under: [[2, 'glitter', 20, 84], [3, 'glitter', 96, 80], [4, 'glitter', 14, 120], [5, 'glitter', 100, 128]],
    props: [[1, 'covered', -2, 96], [1, 'shardsLow', 108, 69], [2, 'covered', 115, 136], [3, 'stand', -4, 136], [2, 'shard', 12, 61], [3, 'shardTall', 104, 60], [4, 'shard', 118, 63], [4, 'shard', 25, 63], [4, 'standBroken', 115, 172], [3, 'shardsLow', 118, 124], [5, 'shardTall', 0, 172], [5, 'shardTall', 2, 61], [5, 'shard', 94, 65], [4, 'shardsLow', 2, 206], [5, 'shardsLow', 117, 206]] },
  vharox: { from: 155, boss: 160, tint: '0x2e2a26', seeds: [142, 21, 85, 64, 103, 167], old: { fills: [0, 2, 1, 1, 0, 2], props: [[3, 'tomb', 0, 96], [3, 'candles', 3, 89], [5, 'tomb', 114, 150, true], [2, 'candles', 117, 143], [1, 'urn', 110, 68], [1, 'urn', 117, 70], [2, 'candles', 35, 72]] },
    palette: hex({ k: 0x18203a, u: 0x222c49, c: 0x2f3b5c, C: 0x405075, m: 0x5a6c92, r: 0x4c5f88, Y: 0xf0dfa0, y: 0xb7a565, K: 0x11110f, D: 0x2f2b25, d: 0x1a1714, E: 0x57513f, e: 0x7a7365, b: 0x34549c, B: 0x4a70bd, n: 0x25397a, v: 0x43385f, V: 0x574a78, H: 0xb3a688, h: 0x7d735c, s: 0x9dbfe0, O: 0xa8744a, o: 0x7d5234, p: 0x553725, w: 0x3f2a1c, W: 0x5c4029, t: 0x7a5a3a, z: 0x2b3038, x: 0x35404d, X: 0x5c6f82, q: 0x1f1b18, i: 0x5f86b4 }),
    sprites: { holeS, holeM, holeR, holeBig, holeLow, peek, wing, claws, bricks, brickS, scale, scales, rod, nest, egg, eggOpen, puddle, puddleS, scorchS },
    wall: [[1, 'claws', 78, 20], [2, 'holeS', 33, 13], [3, 'holeM', 32, 11], [3, 'holeR', 75, 14], [5, 'holeBig', 30, 8], [4, 'wing', 34, 25], [5, 'peek', 50, 13]],
    glows: [[2, 44, 78, 18, '0x6f8fc4', 0.07], [3, 88, 78, 18, '0x6f8fc4', 0.07], [3, 122, 96, 13, '0x7fa8d8', 0.12], [4, 6, 150, 13, '0x7fa8d8', 0.12]],
    under: [[1, 'scorchS', 14, 128], [2, 'puddleS', 38, 78, false, 0.8], [3, 'puddle', 80, 80, false, 0.8], [2, 'scorchS', 104, 186], [4, 'puddle', 18, 180, false, 0.8], [4, 'scorchS', 92, 122], [5, 'puddleS', 24, 108, false, 0.8], [1, 'scales', 108, 112], [3, 'scales', 12, 160], [5, 'scales', 100, 214]],
    props: [[1, 'scale', 26, 72], [2, 'brickS', 38, 65], [3, 'bricks', 30, 62], [3, 'brickS', 80, 65], [4, 'bricks', 78, 62, true], [2, 'brickS', 11, 67], [4, 'brickS', 104, 66, true], [3, 'rod', 118, 90], [4, 'rod', 0, 142], [4, 'egg', 119, 122], [2, 'egg', 1, 196], [5, 'nest', -4, 92], [5, 'eggOpen', 119, 196]] },
};
const cells = (list) => list.map(([i, j, k, a]) => [6, `pane${k}`, 27 + i * 16, 83 + j * 16, false, a]);
const calm = { puddles: 0, mossPatches: 0, bones: 2, skulls: 1 }, K = L.json('floorThemes').catacombs.art;
export const ROOMS = {
  sela: { seed: 85, art: { floor: { ...K.floor, dirtPatches: 0 }, decor: calm, wall: { ...K.wall, vines: 0 } }, skip: ['shelfMirrors', 'oval', 'ovalBroken', 'mirror', 'mirrorBroken', 'mirrorHer', 'covered', 'stand', 'standBroken', 'glitter', 'shard', 'shardTall'],
    sprites: { halo, pane1: pane(5), pane2: pane(12), pane3: pane(33) },
    under: [...cells([[1, 2, 1, 0.5], [2, 2, 2, 0.55], [3, 2, 3, 0.5], [0, 3, 2, 0.35], [1, 3, 3, 0.55], [2, 3, 1, 0.6], [3, 3, 2, 0.55], [4, 3, 1, 0.35], [1, 4, 2, 0.4], [2, 4, 3, 0.5], [3, 4, 1, 0.4], [2, 5, 2, 0.3], [2, 1, 3, 0.35]]), [6, 'glitter', 30, 172], [6, 'glitter', 90, 86]],
    wall: [[6, 'mirrorHer', 30, 21], [6, 'mirrorHer', 82, 21], [6, 'halo', 41, 17]],
    glows: [[6, 65, 28, 24, '0x9fc4d0', 0.1], [6, 8, 104, 16, '0x7fa6b8', 0.1], [6, 121, 104, 16, '0x7fa6b8', 0.1]],
    props: [[6, 'shardTall', 24, 60], [6, 'shardTall', 95, 60, true], [6, 'shard', 13, 62], [6, 'shard', 108, 62, true], [6, 'shardTall', 1, 60], [6, 'shardTall', 118, 60, true], [6, 'standHer', -3, 88], [6, 'standBroken', 114, 88], [6, 'standBroken', -4, 130], [6, 'standHer', 115, 130], [6, 'shard', 0, 160], [6, 'shard', 121, 162, true], [6, 'shardTall', -2, 186], [6, 'shardTall', 120, 190, true]] },
  vharox: { seed: 64, art: { floor: { ...K.floor, dirtPatches: 0 }, decor: calm, wall: { ...K.wall, vines: 0 } }, skip: ['claws', 'holeS', 'holeM', 'holeR', 'holeBig', 'peek', 'wing', 'scorchS', 'puddle', 'puddleS', 'scales', 'bricks', 'brickS', 'nest', 'egg', 'eggOpen', 'rod', 'scale'],
    sprites: { openSky, slit, scorch },
    under: [[6, 'scorch', 35, 116, false, 0.6], [6, 'puddle', 12, 176, false, 0.8], [6, 'puddleS', 96, 108, false, 0.8], [6, 'puddle', 86, 196, false, 0.8], [6, 'puddleS', 26, 84, false, 0.8], [6, 'scales', 96, 160], [6, 'scales', 20, 140]],
    wall: [[6, 'openSky', 27, 1], [6, 'slit', 11, 10], [6, 'slit', 111, 10]],
    glows: [[6, 40, 80, 26, '0x6f8fc4', 0.09], [6, 90, 80, 26, '0x6f8fc4', 0.09], [6, 6, 94, 14, '0x7fa8d8', 0.14], [6, 123, 94, 14, '0x7fa8d8', 0.14], [6, 6, 156, 14, '0x7fa8d8', 0.14], [6, 123, 156, 14, '0x7fa8d8', 0.14]],
    props: [[6, 'bricks', 31, 61], [6, 'bricks', 77, 61, true], [6, 'brickS', 14, 66], [6, 'brickS', 105, 66, true], [6, 'rod', 1, 88], [6, 'rod', 118, 88, true], [6, 'nest', -4, 118], [6, 'nest', 114, 118, true], [6, 'rod', 1, 148], [6, 'rod', 118, 148, true], [6, 'egg', 0, 190], [6, 'eggOpen', 122, 188], [6, 'brickS', 119, 208]] },
};
const FOES = { 135: [['glassWeaver', 44, 118], ['doomHerald', 88, 120]], 136: [['frostRevenant', 44, 118], ['reefShark', 88, 120]], 137: [['glassWeaver', 42, 118], ['harpooner', 90, 120]], 138: [['glassWeaver', 42, 120], ['frostRevenant', 66, 112], ['lanternJelly', 92, 122]], 139: [['glassWeaver', 42, 118], ['doomHerald', 66, 112], ['glassWeaver', 92, 120]], 140: [['sela', 65, 122]],
  155: [['stormSprite', 44, 118], ['reefShark', 88, 120]], 156: [['stormWyvern', 46, 118], ['stormSprite', 90, 120]], 157: [['stormCaller', 42, 118], ['stormWyvern', 88, 118]], 158: [['stormSprite', 40, 120], ['stormCaller', 66, 112], ['stormWyvern', 94, 120]], 159: [['stormWyvern', 42, 118], ['stormCaller', 66, 114], ['stormWyvern', 92, 118]], 160: [['vharox', 65, 122]] };
// SELA IN THE DARK (user's note: 'the dungeon can be little darker like less light'): less light on every floor, darkest at the sides and the bottom; glass keeps its shine
function darken(C, step) {
  const less = 0.2 + step * 0.035;
  for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
    const c = C.get(x, y), r = c >> 16, g = (c >> 8) & 255, b = c & 255, glass = b > r + 14 || (r > 130 && b > 130);
    const side = Math.max(0, 1 - Math.min(x, L.W - 1 - x) / 34) * 0.16, low = Math.max(0, (y - 190) / 92) * 0.14, torch = Math.max(...[24, 106].map((t) => Math.max(0, 1 - Math.hypot(x - t, (y - 36) * 0.9) / 34))) * 0.2;
    C.set(x, y, 0x0c1016, Math.max(0, (less + side + low - torch) * (glass ? 0.4 : 1)));
  }
}
for (const [id, T] of Object.entries(THEMES)) {
  if (id === 'vharox') continue; // refused (user: a lake and a grove instead, lake.mjs)
  T.boss = ROOMS[id]; const all = { ...T.sprites, ...T.boss.sprites };
  for (const [n, s] of Object.entries(all)) { if (s.some((r) => r.length !== s[0].length)) console.log(id, n, 'uneven', s.map((r) => r.length).join()); for (const c of new Set(s.join(''))) if (c !== '.' && !T.palette[c]) throw new Error(`${id} ${n}: no colour ${c}`); }
  for (const p of [...T.wall, ...T.props, ...T.under, ...T.boss.wall, ...T.boss.props, ...T.boss.under]) if (!all[p[1]]) throw new Error(`${id}: no ${p[1]}`);
  for (let step = 1; step <= 6; step++) {
    const C = L.canvas(buildUp(T, { step: Math.min(5, step), layout: step - 1, boss: step === 6 }, L.art, { width: L.W, height: L.H, wallH: L.WALL }).pixels);
    if (id === 'sela') darken(C, step);
    L.door(C); L.torches(C); L.squad(C, FOES[T.from + step - 1]); L.png(C, `${out}/floor-${T.from + step - 1}.png`);
  }
}
