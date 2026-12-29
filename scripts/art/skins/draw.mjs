// HERO SKINS, DRAWN BY HAND (user, 2026-12-24: 'i would rather not the new skin be only reskin' = new shapes, never just new
// colours). A skin redraws every part of a hero (head, body, weapon, shield) as rows of letters, one letter = one colour.
// The TURNING POINTS (JOINTS) are the hero's own, so all of the hero's animation clips work on the skin unchanged.
// Skins with `picked: true` (the user said yes) are what the game shows: this script writes their parts into the look with
// the same id in src/data/shop.json (name / price are edited there). `kept: true` = the user said yes, but it is not in
// the game yet (how free skins are unlocked is still open): it is off the review page and waits here. Not picked = only on the review page.
// SEEKER GENESIS skins (user: 'entirely new skin that based on the genesis token looks', NOT added details): the token = a ball
// of dark polished metal in thick twisting bands, bright edges, black gaps. `SWIRL` = our sign for it.
// Usage: node scripts/art/skins/draw.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('../../../', import.meta.url).pathname;
const LETTERS = {
  '#': '1a1020', S: '3a2e4a', q: '5a6078', a: '8e96ac', d: 'c4cad8', O: 'f4f2ea', // black, steel, white
  r: '7a2030', D: 'a02c34', R: '5a1626', z: 'c8403a', Z: 'f07850', // red (R = outline)
  W: '4a2e22', x: '7a4e2e', c: 'a87a48', // wood
  G: 'b86a1e', g: 'f2b63c', h: 'ffe880', // gold
  y: '8a3c14', o: 'd8661c', u: 'f59a38', // orange (y = outline)
  N: '2c5a34', K: '4f8f3a', L: '8cc24a', n: 'c8e87a', // green
  t: 'f2a0b8', f: 'c8607e', U: '7a3048', // pink
  P: '3a2468', p: '6a45ac', l: 'a884e0', // purple
  B: '24306e', b: '3b5fc4', m: '6f9bea', // blue
  T: '346878', v: '5fa3b0', i: 'bfe7e6', // teal glow
  k: '8a7d68', // cream's shade
  j: '4a2e80', J: '7a4fc0', M: '54427a', A: '7460a4', C: 'c88860', // the Rogue's and Mage's own purples, skin shade
  e: 'efe6cf', w: 'b8ac90', s: 'f2c9a0', // bone, skin
  1: '163443', 2: '1a4153', 3: '245a6c', 4: '397789', 5: '7cc3c9', 6: 'f2fdfb', 7: '6ff0d0', // GENESIS metal: outline (coloured, never near-black: user) .. glint, mint
};
const heroes = JSON.parse(fs.readFileSync(root + 'src/data/heroes.json', 'utf8'));
// Where each part of a hero turns, in character pixels (feet = 0, 0).
const joint = (p) => { const [ax, ay] = p.anchor || [p.w / 2, p.h / 2]; return [p.x - p.w / 2 + ax, p.y - p.h / 2 + ay]; };
// One part: its left and bottom edge in character pixels; it turns around the same point as the hero's own part.
// `out` moves the whole part (hand too) to the right, for a bigger weapon that would cover the face.
// KEEP IT SMALL: the hand must touch the body like the plain hero's (user: 'Why is the hand is too far?'; skins.test.mjs checks it). Face covered? Draw a forearm on the weapon.
// ONE RIGHT HAND: it is on the weapon, as one solid fist of two pixels ('ss', never skin on both sides of the handle), and the body has only
// a sleeve on that side (user: 'looks like the right hands have two hands').
function part(base, left, bottom, rows, out = 0) {
  const w = rows[0].length, h = rows.length, palette = [], [jx, jy] = joint(base);
  const art = rows.map((r, n) => {
    if (r.length !== w) throw new Error(`row ${n + 1} is ${r.length} wide, not ${w}: ${r}`);
    return [...r].map((c) => { if (c === '.') return '.'; if (!LETTERS[c]) throw new Error('no colour ' + c + ' in ' + r);
      let k = palette.indexOf('0x' + LETTERS[c]); if (k < 0) k = palette.push('0x' + LETTERS[c]) - 1; return k.toString(36); }).join('');
  });
  return { ...base, x: left + w / 2 + out, y: bottom - h / 2, w, h, anchor: [jx - left, jy - (bottom - h)], art: { palette, rows: art } };
}
const rep = (row, n) => Array(n).fill(row);
const BOW = (top, hand) => [...top, hand, ...[...top].reverse()]; // a bow is the same above and below the hand

// The token as a sign: one clear swirl of bright metal (a shaded ball turned into noise this small), and as a ball on a staff.
const SWIRL = ['.55555.', '5.....5', '5.555.5', '5.5.5.5', '5.5...5', '..5...5', '...555.'];
const BALL = () => lay(['..11111..', '.1222221.', ...rep('122222221', 5), '.1222221.', '..11111..'], SWIRL, 1, 1);
// Lays `top` over `rows` with its corner at (x, y); '.' = see-through. `pad` = empty [left, right, above, below] added first.
function lay(rows, top, x, y, pad = [0, 0, 0, 0]) {
  const w = rows[0].length + pad[0] + pad[1], empty = '.'.repeat(w);
  const g = [...Array(pad[2]).fill(empty), ...rows.map((k) => '.'.repeat(pad[0]) + k + '.'.repeat(pad[1])), ...Array(pad[3]).fill(empty)].map((k) => [...k]);
  top.forEach((k, j) => [...k].forEach((ch, i) => { if (ch !== '.') g[y + j][x + i] = ch; }));
  return g.map((k) => k.join(''));
}

// A new top for a head: `top` replaces its first `drop` rows (`l` / `r` = empty columns added to the head to make room).
// (A closed curl with a mint bead looked like a one-eyed bird sitting on the head: keep curls open, no bead.)
const crown = (rows, top, drop, l = 0, r = 0) => [...top, ...rows.slice(drop).map((k) => '.'.repeat(l) + k + '.'.repeat(r))];
const HOOK = ['..........1111..', '........1155551.', '.......155411451', '......15541..141', '.....15541...11.']; // a long hat tip, bent over
// A cape behind the body, wider towards the ground: `l` / `r` = how far it reaches out left / right, `len` = rows long,
// `torn` = ragged hem (else a silver one). The body's left edge moves by -l.
function cape(rows, l, r, len, torn = false) {
  const bw = rows[0].length, w = bw + l + r, g = [];
  for (let y = 0; y < rows.length; y++) {
    const t = Math.min(1, y / (len - 2)), a = l - Math.round(l * t), b = w - 1 - (r - Math.round(r * t));
    g.push([...Array(w).keys()].map((x) => {
      if (y >= len || x < a || x > b) return '.';
      if (x === a || x === b || y === 0) return '1';
      if (y === len - 1) return torn ? (x % 4 < 2 ? '1' : '.') : (x < w * 0.6 ? 'd' : 'a');
      if (torn && y === len - 2 && x % 4 > 1) return '1';
      return x > l + 1 && x < l + bw - 2 ? '1' : x === a + 1 ? '5' : x === a + 2 ? '4' : '3'; // dark inside, so the legs stay clear
    }).join(''));
  }
  return lay(g, rows, l, 0);
}

const SKINS = [
  // FREE SET 1 (unlocked by playing). User: 'a different kind of armor but the same level. not feeling too glorious not feeling to
  // gimmicky' = another ordinary outfit, own colour kept, as clean and strong a shape as the hero's own. Round 1 (bucket helm + mail,
  // headband + brown hair, deep hood) refused: 'no for all of these, but u get the direction right'. Round 2 = two options each.
  // Heads FACE THE PLAYER like the hero's own (user: 'looks to right facing'): keep eyes / slits where the hero has them.
  { id: 'free_knight_a', name: 'Plate Knight', hero: 'knight', picked: true, idea: 'An open-faced war helm, now smaller, with a narrower T-shaped gap, calm steel shading (one light side, one dark side). A thick red brush over the top and down the back, blue cloth, a tall blue and white shield, a long sword.', parts: {
    body: [-6, 0, ['.SSSSSSSSSS.', 'SddSddaaSaaS', 'SddSddaaSaaS', 'SaaSddaaSaaS', '.SSSddaaSSS.', '..WxxggxxW..', '..bbbBbbBB..', '..bbbBbbBB..', '..SdaSSdaS..', '..SdaSSdaS..', '..SSSSSSSS..']],
    head: [-9, -10, ['..rrrrrrr......', '.rzzzzzzzr.....', 'rzzzzzzzzDr....', 'rDrrrrrrzzDr...', 'rr..SSSSrzDrS..', '...SdddddrDaaS.', '..SddddddaaaaqS', '..SddddddaaaaqS', '..Sd###dd###aqS', '..Sd###da###aqS', '..Sddd#da#aaaqS', '..Sdddd##aaaaqS', '..Sdddd##aaaqS.', '...Sddd##aaSS..', '....SSS..SSS...']],
    weapon: [2, -5.5, ['...S...', '..SdS..', ...rep('.SddaS.', 8), 'qdaaaqq', 'SaaxWS.', '..xW...', '...W...'], 1],
    shield: [-10, -0.5, ['.aaaaaaq.', 'abbbbbbBq', 'abbbbbOBq', 'abbbbOOBq', 'abbbOObBq', 'abbOObbBq', '.aOObbBq.', '.aObbBBq.', '..abBBq..', '...aBq...', '....q....']] } },
  { id: 'free_knight_b', name: 'Shieldbearer', hero: 'knight', picked: true, idea: 'A different shield: a tall wooden tower shield with steel edges and a red band across it. Pointed steel cap with a nose guard, a mail collar, a quilted BLUE coat.', parts: {
    body: [-5, 0, ['.BBBBBBBB.', 'BbbBbbBbBB', 'BbbBbbBbBB', 'BbbBbbBbBB', 'sbbBbbBbBs', '.WxxggxxW.', '.BbbBbBbB.', '.BbbBbBbB.', '..WxWWxW..', '.WWWWWWWW.', '..WW..WW..']],
    head: [-7, -10, ['......SS......', '.....SddS.....', '....SdddaS....', '...SddddaaS...', '..SdddddaaqS..', '.SddddddaaaqS.', '.SqqqqqqqqqqS.', '.SasssddsssqS.', '.Sqs#sdds#saS.', '.Sas#sdds#sqS.', '.SqaqaqaqaqaS.', '..SqaqaqaqqS..', '...SSSSSSSS...']],
    weapon: [2, -5.5, ['...S...', '..SdS..', ...rep('.SddaS.', 6), 'GggggGG', 'SaaxWS.', '..xW...', '...W...']],
    shield: [-11, 0.5, ['.aaaaaaaa.', 'axcxWxcxWa', 'axcxWxcxWa', 'arzzzzzzra', 'arzzddzzra', 'arzdaadzra', 'arzzaazzra', 'arzzzzzzra', 'axcxWxcxWa', 'axcxWxcxWa', 'axcxWxcxWa', '.qqqqqqqq.']] } },
  { id: 'free_rogue_a', name: 'Night Blade', hero: 'rogue', picked: true, idea: 'Pushed further: a dark grey suit and head wrap instead of purple, a purple headband knotted at the back, a red mask and flying scarf, purple leg wraps, and a longer straight blade.', parts: {
    body: [-5, 0, ['..SSSSSS..', '.SqqqqqSS.', 'SqzqqqqrSS', '#SqzqqrSS#', 'sSqqzrqSSS', '.RzzggrrR.', '.SqqqSSSS.', '.Sqq..SSS.', '.jJj..jjj.', '.jjj..jjj.', '.##...##..']],
    head: [-11, -6, ['.......SSSSSSS....', '.....SSqqqqqSSS...', '....SqqqqqqqSSSSS.', '....SqqqqqqqSSSSSS', '.jj.SqqqqqqSSSSSSS', 'jJjjJJJJJJJJJjjjjj', 'jj..SqssssssssCCSS', 'j...Sqss#sss#sCCSS', '....Sqss#sss#sCCSS', '....RzzzzzzzrrrrRR', '....RRRRRRRRRRRR..', '..RRzzzzzzzzzrrR..', '.RzzrrrrrrrrrrrR..', 'RzzrRRRRRRRRRRR...', 'RzrR..............', 'RrR...............', '.R................']],
    weapon: [1, -6, ['....SS', '...SdS', '..SdaS', ...rep('..SdaS', 8), '.rrrr.', 'ssss..', '..jj..'], 1] } },
  { id: 'free_rogue_b', name: 'Highwayman', hero: 'rogue', picked: true, idea: 'No purple left in his clothes: a wide brown leather hat with a green band, a green mask and sash, a long brown coat over a white shirt, tall boots, and a longer thin blade.', parts: {
    body: [-6, 0, ['..WWWWWWWW..', '.WxxWOOWWWW.', '.WxxWOOWWWW.', 'WxxxWOOWWWWW', 'sxxxWOOWWWWW', '.NKKKggNNNN.', '.WxxW##WWWW.', '.WxxW##WWWW.', 'Wxxx#..#WWWW', '..SSS..SSS..', '..SSS..SSS..']],
    head: [-9, -10, ['......WWWWWW......', '.....WxxxxxWW.....', '.....WxxxxxxWW....', '....WxxxxxxxWW....', '....KKKKKKKKNNN...', '.WWWxxxxxxxxxWWWW.', 'WxxxxxxxxxxWWWWWWW', '.WWWWWWWWWWWWWWWW.', '...WsssssssssCW...', '...Wss#sss#ssCW...', '...Wss#sss#ssCW...', '...NKKKKKKNNNNN...', '....NKKKKNNNNN....', '.....NNNNNNNN.....']],
    weapon: [1, -6, ['...S..', '..SdS.', ...rep('..SdaS', 8), '.qaaaq', 'sss...', '..WW..'], 1] } },
  { id: 'free_mage_a', name: 'Scholar', hero: 'mage', picked: true, idea: 'A girl scholar with long brown hair under a soft puffy blue cap with a yellow band and a tassel. A blue robe with an orange stripe, and a wide blue shoulder cape with an orange fringe.', parts: {
    body: [-7, 0, ['....bbbbBB....', '..bbbbbbBBBB..', '.bbbbbbbBBBBB.', 'bbbbbbbbBBBBBB', 'GuGuGuGuGuGuGG', '.sBBbbuuBB###.', '...BbbuuBB#...', '..BbbBuuBBB#..', '..BbbBuuBBB#..', '..GGGGGGGGGG..']],
    head: [-10, -6, ['.......bbbbbbB......', '....bbbbbbbbbbBBB...', '..bbbbbbbbbbbbBBBB..', '.gbbbbbbbbbbbBBBBBB.', '.g.bbbbbbbbbBBBBBB..', '.g..ggggggggGGGG....', 'ggg.ggggggggGGGG....', 'uuu.xcccccccccxW....', 'u.u.xcss#sccccxW....', '....xcss#sscccxW....', '....xcssssssccxW....', '....xccsssssccxW....', '...xccbggggGBxxW....', '...xcxbbgGBBxcxW....', '....xW......xW......']],
    weapon: [2, 1, ['...PPPP...', '..PllllP..', 'W.PlOOlP.W', 'WxPlOlpPxW', 'WxPllppPxW', 'WxxPPPPxxW', '.WWxxxxWW.', '...WxxW...', '...ssW....', ...rep('....xW....', 6)], 1] } },
  { id: 'free_mage_b', name: 'Seer', hero: 'mage', picked: true, idea: 'Was the bald old man (Elder); the user wants every Mage skin to be a girl. Long lilac hair over one eye and in a bun, with a gold circlet, a CREAM robe with purple collar, belt and hem, and a staff topped with a long cut crystal.', parts: {
    body: [-6, 0, ['MM.MMMMMM.##', 'MAMeeeewwM##', 'MeeeeewwwwkM', '.eeeeewwwwk.', 'sseeeewwwkkk', '..MAAMMMMM..', '..eeewwwwk..', '..eeewwwwk..', '.eeeewwwwwk.', '.MAAAMMMMMM.']],
    head: [-8, -6, ['.....lllll......', '....llllllp.....', '....llllllp.....', '.....pppp.......', '...llllllllpp...', '..lllllllllllp..', '..lllllllllllp..', '..gggghhgggGGG..', '..lllssssssllp..', '..llss#sllllpp..', '..llss#sslllpp..', '..llsssssslllp..', '..lllssssslllp..', '..llpMAAMMMllp..', '..llp......llp..', '..lp........lp..', '..p..........p..']],
    weapon: [2, 1, ['....P....', '...PlP...', '..PlOlP..', '..PlllP..', '..PllpP..', '...PpP...', '..WPPPW..', '..WxxxW..', '..ssxW...', ...rep('...WxW...', 6)], 2] } },
  // ROUND 2 for the seven heroes. User on the 14 below: 'most of these new skin i wouldnt pick because its super mundane design. But i
  // like samurai house guard'. So the recipe = the House Guard's: a WARRIOR in one full matching armour set, a bold colour with a
  // little gold, a helmet / mask with a shape you know at once, a bigger weapon. Never a townsman with a job.
  { id: 'free_berserker_c', name: 'Iron Boar', hero: 'berserker', picked: true, idea: 'A dark iron boar helm: a steel snout with two ivory tusks growing up from under it, and a spiky RED mane. A round steel plate on each shoulder with the arm under it, over red war cloth, and a big axe with a spike on the back.', parts: {
    body: [-8, 0, ['................', '...SSSSSSSSSS...', '.SSSSrzzDDrSSSS.', 'SddaSrzzDDrSdaqS', 'SdaaSrzzDDrSaaqS', '.SSSWxxggxWWSSS.', '.ssCrzzDzDDr....', '.ss.rzzDzDDr....', '....SqS..SqS....', '...SqqS..SqSS...', '...SSSS..SSSS...']],
    head: [-8, -9, ['......z.........', '...z..zz..z.....', '...zz.zZz.zz....', '....zzzZzzzD.z..', '.....zzZzzDDDD..', '..SqqqzZzDSSSS..', '.SqqqqqzDSSSSSS.', '.SqqqqqzDSSSSSS.', '.GgggggggGGGGGG.', '.Sq#ss#sss#C#SS.', '.Sqess#sss#CeSS.', '.SeeSaaaaaaSeeS.', '.SeeSa#aa#aSewS.', '.SqeeSaaaaSewSS.', '..SqeeSSSSewSS..', '....SSSSSSSS....']],
    weapon: [6, -4.5, ['..x.SSS.', 'S.xSddaS', 'SSxdddaS', 'SaxdddaS', 'SSxdddaS', 'S.xSddaS', '..x.SdaS', '..x..SS.', '..x.....', '.ss.....', '..x.....', '..x.....', '..G.....']] } },
  { id: 'free_archer_c', name: 'Skytalon', hero: 'archer', picked: true, idea: 'A deep BLUE hood that IS the hawk: its eyes, a gold beak over the forehead and feathers swept back, with the Archer\'s own eyes under it and a steel face guard with a gold edge. A cape of blue feathers with white tips, and a gold and blue bow shaped like wings.', parts: {
    body: [-6, 0, ['..BBBBBBBB..', '.BbmbggbBmB.', 'BbmbbggBBmBB', 'BmbBbggBBBmB', 'sOBObggBOBOO', '..WWxggxWW..', '..BbbbBBBB..', '..BbbbBBBB..', '..xxW..xWW..', '..WWW..WWW..']],
    head: [-8, -9, ['bb...BBBBBB.....', '.bbbBbbbbbBBB...', 'mbbbbbbbbbbBBB..', '.bbb#ObbbO#BBBB.', 'mbbbbbghgbbBBBB.', '.bbBBBgggBBBBBB.', '.bBssssGssssCBB.', '.bBsss#sss#sCBB.', '.bBsss#sss#sCBB.', '.bBggggggggGGBB.', '..bBaqaqaqSSBB..', '..BbBqqqqSSBBB..', '...BBBBBBBBBB...']],
    weapon: [2, 0.5, BOW(['.gg....', 'GbgG...', '..dbB..', '..d.bB.', '..d.bBO', '..d..bB', '..d..bB'], 'ssdssg.'), 2] } },
  { id: 'free_necromage_c', name: 'Bone Lord', hero: 'necromancer', picked: true, idea: 'The same skull and green hair with two great ram horns, armour made of ribs and bone shoulders over a deep PURPLE robe, a green sash, and a scythe.', parts: {
    body: [-6, 0, ['.PPPPPPPPPP.', 'keePeeewPeek', 'kewPpeePPewk', '.ePeeeeewPP.', '..PppeePPP..', '..PeeeeewP..', '..KLLLLLKN..', '..PppPpPPP..', '.PppPppPPPP.', '.PP.PPP.PPP.']],
    head: [-10, -9, ['.........L..L.......', '..kkk...LnLLnL...kkk', '.keeekkLnnLLnKkkeeek', 'keewkeeeLLLLKeeekwek', 'kew..kkeeeeeewkk..ek', 'kew..keeeeeeeewk..ek', 'keek.k##eeee##wk.kek', '.kk..k##eeee##wk.kk.', '.....keee##eewwk....', '......ke#e#e#ewk....', '......keeeeeewk.....', '.......kkkkkkk......']],
    weapon: [2, 1, ['..SSSSSSS...', '.SddddddaSS.', '..SxSSSdddaS', '...x...SSdaS', '...x.....SaS', '...x......S.', '..KLK.......', '...x........', '..ee........', ...rep('...x........', 6)], 2] } },
  { id: 'free_cleric_c', name: 'Thornrose', hero: 'cleric', picked: true, idea: 'A crown of tall thorns with a RED rose in place of the antlers, PINK hair, a dark green thorn collar and armour with roses on the shoulders, and a thorny staff with one big rose.', parts: {
    body: [-6, 0, ['..NNNNNNNN..', '.zZNKKKNNzD.', 'zhzNKzKNNzhD', 'DzDNKKKNNDzD', '.s.GgggGG...', '..NKzKzNNN..', '..NKzKzNNN..', '.NKKzKzKNNN.', '.NKzKKKzNNN.', 'zzzDzzDzDDDD']],
    head: [-8, -9, ['..N...N..N...N..', '.NK..NK..KN..KN.', '.NKN.NKzzKN.NKN.', '..NKKKzZhzKKKN..', '..NNKNKzzKNKNN..', '.UtttttttttttfU.', '.UttssssssssffU.', '.Utts##sss##ffU.', '.Uttss#sss#CffU.', '.UttsttsssttffU.', '.UttNNNNNNNNffU.', '.UttKNKNKNKNffU.', '..UU.NNNNNN.UU..']],
    weapon: [2, 1, ['...rrr....', '..rzzzr...', '.rzZzzDr..', '.rzzhzDr..', '.rzzzDDr..', '..rDDDr...', '.L..K..L..', '..KKK.K...', '...ss.....', '....KK....', '....K.....', '...KK.....', '....K.....', '....KK....', '....K.....']] } },
  { id: 'free_warden_c', name: 'Dreadgate', hero: 'warden', picked: true, idea: 'His cage helmet as a castle gate: dark iron with spikes on top, gold band, thick bars and two ORANGE eyes glowing behind them. Iron plate over orange cloth with a chain across the chest, and a heavier hook with a spike on the back.', parts: {
    body: [-7, 0, ['..SSSSSSSSSS..', '.SaaSouuoSaqS.', 'SdaqSouuoSaqqS', 'SaqSaqaqaqSqqS', 'SSSSoaouoySSSS', '.ss.WxggxW.SS.', '...youuooyy...', '...youuooyy...', '...SqS..SqS...', '..SSSS..SSSS..']],
    head: [-8, -9, ['.a...a...a...a..', '.aS..aS..aS..aS.', 'SqqqqqqqqqqSSSSS', 'GgggggggggGGGGGG', 'Sq#a##a##a##a#SS', 'Sq#auua##auua#SS', 'Sq#a##a##a##a#SS', 'SqaaaaaaaaaaaaSS', 'Sq#a##a##a##a#SS', 'Sq#a##a##a##a#SS', '.SqqqqqqqSSSSSS.', '..S.SS.SS.SS.S..']],
    weapon: [2, 0, ['.....SSSSS.', '....SddddaS', '...SdaSSdaS', '.SSSdS..SdS', 'SdddaS..SdS', '.SSSdS.SdaS', '...SdS..SS.', '...SdS.....', '...ss......', '....o......', '....uG.....', '....xW.....', '....xW.....', '....WW.....'], 1] } },
  { id: 'free_alchemist_c', name: 'Viper', hero: 'alchemist', picked: true, idea: 'A wide GREEN cobra hood with white fangs, a black face with two shiny YELLOW eyes, a purple collar, green scale armour with a yellow belly, and a round flask of purple venom.', parts: {
    body: [-5, 0, ['..NNNNNN..', '.NKhhhKNN.', 'NLKghgKNNN', 'sLKhhgKNNN', '.PpPhhPpP.', '.NKghgNNN.', '.NKhhgNNN.', '.NKN..NNN.', '.PpP..PPP.', '..PP..PP..']],
    head: [-8, -9, ['.....NNNNNN.....', '...NNLLLKKNNN...', '..NLLLLKKKKNNN..', '..NN#LLKKK#NNN..', '.NLLLLLKKKKKKNN.', '.NLNONNNNNNONNN.', 'NLKNO######ONKNN', 'NLKN#Oh##Oh#NKNN', 'NLKN#gg##gg#NKNN', 'NhKN########NKNN', 'NLKNP######PNKNN', '.NhKNpPpPPPNKNN.', '..NNNNNNNNNNNN..']],
    weapon: [2, 2, ['...GG...', '..ssg...', '..SdaS..', '..SdaS..', '.SdllpS.', 'SdlOlppS', 'SllllppS', 'SllpppPS', '.SppPPS.', '..SSSS..'], 1] } },
  // FREE SET 1, the other seven heroes, same rules: clearly different headgear + main colours + weapon shape, two or three calm
  // tones, facing the player, ordinary gear, nothing that looks like another game's character (a red cap + moustache + blue shirt = Mario) or a
  // pointed cloth hood with eye holes.
  { id: 'free_samurai_b', name: 'House Guard', hero: 'samurai', picked: true, idea: 'A round RED lacquered helmet with side guards and a plain gold brim, an iron half mask with his one white eye above it, red plate over blue cloth, and a broader sword.', parts: {
    body: [-5, 0, ['rrrrrrrrrr', 'rzzDrrzDDr', 'rBzzzDDDBr', 'sBgGgGgGBB', '.BzzzDDDB.', '.WxxggxxW.', '.rzDrrzDr.', '.rzDrrzDr.', '.Bbb..bBB.', '..WW..WW..']],
    head: [-8, -9, ['.......gG.......', '.....rrrrrr.....', '...rrzzzDDDrr...', '..rzzzzDDDDDDr..', '..rzzzzDDDDDDr..', '.GgggggggGGGGGG.', 'rr############rr', 'rzr#######O##rDr', 'rzrqqqqqqqSSSrDr', 'rr.qaqaqaqSSS.rr', '...SqqqqqSSSS...', '....SSSSSSSS....']],
    weapon: [3, -4, ['.....SS', '....SOS', '...SOdS', '...SOdS', ...rep('..SOdS.', 8), 'GggggG.', '..bB...', '.ssb...', '..bB...', '..B....']] } },
  // FREE SET 2 (2026-12-28, waiting for a yes): the second free skin for the heroes that have one. Same recipe as House Guard. Edges = a darker shade of the part's own colour.
  { id: 'free_berserker_d', name: 'Stormhorn', hero: 'berserker', idea: 'A steel helmet with two huge ivory horns, a long GOLDEN beard in two braids, a white fur collar over blue war cloth, fur boots, and a big war hammer with a blue stone.', parts: {
    body: [-6, 0, ['..kkkkkkkk..', '.keOeeOewwk.', 'BbkeweewwkBB', 'sbBkwkwkkBBB', 'sCBbbggbBBB.', '.BbmbggbBBB.', '.WxxggggxxW.', '..BbbBbBBB..', '..BbbBbBBB..', '..kew..kew..', '..WWW..WWW..']],
    head: [-9, -7, ['.k..............k.', 'kek............kek', 'kek............kek', 'keek...qqqq...kewk', 'keeekqqddaaqqkewwk', '.keeeqdddaaaqeewk.', '..kkeqddgGaaqewk..', '....GgggggGGGG....', '....Gs#sss#CCG....', '....Gs#sss#CCG....', '....GhgsssCggG....', '...GhhhggggggGG...', '...GhghhhgggGgG...', '....GhghhggGgG....', '.....GghggGgG.....', '.....GzG..GzG.....', '......G....G......']],
    weapon: [1, -4.5, ['.qqq.qqq.', 'qddaqaaaq', 'qdaabaaqq', 'qdabmbaqq', 'qdaabaaqq', 'qddaqaaaq', '.qqqxqqq.', '....xW...', '....xW...', '...ssW...', '....xW...', '....gG...'], 2] } },
  { id: 'free_samurai_c', name: 'White Crane', hero: 'samurai', idea: 'A WHITE lacquered helmet with a crane\'s red crown and a folded wing on each side, a red half mask under his one white eye, white plate with a red sash, and a long glaive in place of the sword.', parts: {
    body: [-5, 0, ['kkkkkkkkkk', 'kOOwkkOwwk', 'kqOOOwwwqk', 'sqgGgGgGqq', '.kOOOwwwk.', '.rzzggDDr.', '.kOwkkOwk.', '.kOwkkOwk.', '.qqq..qqq.', '..WW..WW..']],
    head: [-8, -9, ['.......rr.......', '..k...rzzr...k..', '.kOk.rzzzDr.kOk.', '.kOOkkzzDDkkOwk.', 'kOOOkOOOwwwkOwwk', 'kOOkOOOOwwwwkOwk', '.kOkOOOOwwwwkwk.', '.GgggggggGGGGGG.', 'kk############kk', 'kOk#######O##kwk', 'kOkrzzzzzDDDrkwk', 'k#k.rzzzzDDr.k#k', '.....rrrrrr.....']],
    weapon: [1, -3, ['...qq..', '..qOdq.', '.qOOdq.', '.qOdaq.', '.qOdq..', '.qOdq..', '..qdq..', '..gGg..', '..zxr..', ...rep('...xW..', 5), '..ssW..', ...rep('...xW..', 2), '...gG..'], 2] } },
  { id: 'free_archer_d', name: 'Dune Stalker', hero: 'archer', idea: 'A big wrapped CREAM turban with a red jewel and a long tail of cloth, a crimson veil over the mouth, a cream desert coat with a crimson sash, and a curved bow of horn with gold tips.', parts: {
    body: [-5, 0, ['..kkkkkk..', '.kezzewwk.', 'keeezzwwwk', 'keeeezzwwk', 'skrzggzDrk', '.keezewwk.', '.keewkwwk.', '.kewk.kwk.', '.WxW..WxW.', '.WWW..WWW.']],
    head: [-8, -8, ['......kkkkk.....', '....kkeOeewkk...', '...keOeekwwwwk..', '..keOekkeewwkwk.', '..kekkeeewkkwwk.', '..kkeeezhzwwwkk.', '..GggggGzGGGGGG.', '..kssssssssCCwk.', '..kss#sss#sCCwk.', '..kss#sss#sCCwk.', '..rzzzzzzzDDDrk.', '..rzzzzzzDDDrwk.', '...rrzzzDDrrkwk.', '.....rrrrr..kwwk', '.............kk.']],
    weapon: [2, 0.5, BOW(['..gG...', '.g.wk..', '..dewk.', '..d.ek.', '..d.wek', '..d..ek', '..d..ek'], 'ssdssk.'), 2] } },
  // SEEKER GENESIS SET. User rules, learned over four rounds: more than a few added details, but it must stay THE HERO in this
  // game: refused = robots with a light sword ('did u forget what game are we in?') and whole new people ('i wouldnt even call it
  // a skin, it's an entirely new character!'). The hero's own shape, face and weapon stay; the WHOLE outfit is one design in the
  // token's twisted metal ('do the design wholely instead of like covered on some parts'), outline coloured, not dark.
  { id: 'genesis_knight', name: 'Genesis Knight', hero: 'knight', picked: true, idea: 'Your Knight in a full suit of Genesis metal: a tall plume sweeping back, a long cape with a silver hem, a broad sword, and the token\'s swirl on his shield.', parts: {
    body: [-10, 0, cape(['.1111111111.', '155414431321', '1443d44da221', '144344433221', '.1134433211.', '..14433221..', '..ddddddaa..', '..14143121..', '..14133121..', '..143..231..', '.1443..2331.', '.1111..1111.'], 4, 0, 11)],
    head: [-10, -10, crown([
      '.........111..', '.......115551.', '......1554111.', '...11115431...', '..15555413331.', '.1555541443321', '15555414444321', '14444144444321', 'ddddddddddaaa1', '14##4##4##3321', '14##4##4##3321', '14444444433321', '14141414133221', '.144444433221.', '..1333333221..', '...11111111...'], ['.....111111......', '...1155555511....', '.11554444444331..', '1554411111443311.', '1541.....1144331.', '1541...11114431..', '.11..11443331....'], 4, 3)],
    weapon: [1, -5.5, ['....S....', '...SdS...', '..SddaS..', ...rep('..Sd5aS..', 8), '155d5a441', '1.S575S.1', '...131...', '...131...', '....5....'], 3],
    shield: [-11, -1, lay(['.ddddddddd.', ...rep('d222222222a', 8), '.a2222222a.', '..a22222a..', '...aaaaa...'], SWIRL, 2, 2)] } },
  { id: 'genesis_rogue', name: 'Genesis Rogue', hero: 'rogue', picked: true, idea: 'Your Rogue in one full outfit: a banded hood that ends in a curl, matching mask and tunic, a ragged cloak flying behind him, and a curved dagger.', parts: {
    body: [-9, 0, cape(['..111111..', '.12222221.', '1222225521', 's122255211', '.12255221.', '.dddd5aaa.', '.12552221.', '.15522221.', '.122..221.', '.133..331.', '.111..111.'], 4, 0, 9, true)],
    head: [-7, -9, [
      '........111...', '......115551..', '.....1554131..', '....15541431..', '...1554144321.', '..155414444321', '.1554144444321', '15541111111321', '141ss#sss#c131', '141ss#sss#c131', '14122222221131', '.112222222211.', '..dddddddaaa..', '...11111111...']],
    weapon: [1, -6, ['.SS....', 'SddS...', '.SddS..', '..SddS.', '..S5daS', '..S5daS', '..S5daS', '..S5daS', '.155541', 's57d...', '.s31...'], 1] } },
  { id: 'genesis_mage', name: 'Genesis Mage', hero: 'mage', picked: true, idea: 'Your Mage in one full robe: the bent hat has a long tip that hooks over, a wide cape hangs from his shoulders, and two metal claws hold the token on his silver staff.', parts: {
    body: [-10, 0, cape(['...111111...', '..12222221..', '.1222225221.', 's12222552211', '.1dddd5aaa1.', '.1222552221.', '.1225522221.', '122552222221', 'dddddddaaaaa', '.1111111111.'], 4, 0, 10)],
    head: [-7, -6, crown([
      '.........111..', '.......115551.', '......1554131.', '.....15541431.', '....155414431.', '...1554144321.', '..155414444321', '.1554144444321', '.dddddddddaaa.', '15555555444331', '1ddddddddddda1', '1ddss#sddddaa1', '1ddss#ssdddaa1', '1ddssssssddaa1', '1dddsssssddda1', '1dda155541dda1', '1dda......dda1', '.11........11.'], HOOK, 3, 0, 2)],
    weapon: [1, 1, [...lay(['...........', '...........', '1.........1', '51.......15', '51.......15', '51.......15', '151.....151', '1551...1551', '.155515551.', '..1155511..'], BALL(), 1, 0), '....1d1....', '....da5....', '.ssssa.....', ...rep('....da5....', 5)], 4] } },
  { id: 'genesis_berserker', name: 'Genesis Berserker', hero: 'berserker', picked: true, idea: 'Your Berserker: a metal bear helm with silver jaws and curling horns, a bright strap across his bare chest, a ragged cape, and a huge double axe.', parts: {
    body: [-10, 0, cape(['.1111111111.', '155414431321', '1sss55sssss1', 's1sss55sss11', '.1sssc55cs1.', '.ddddd5aaaa.', '..14433221..', '..14332341..', '..1ss11sc1..', '.1443..2331.', '.1111..1111.'], 4, 0, 10, true)],
    head: [-10, -10, lay(['.111............111.', '15551..........15551', '151451........154151', '1.1451........1541.1', '.1551..........1551.', '15541..........14551', '15441..........14451', '.14441........14441.', '..1111........1111..', ...rep('....................', 6)], ['..11......11..', '.1551....1551.', '15441111114431', '15555541444321', '15555414444321', '155#5414#44321', '14455414433321', '14dss#sss#cd21', '144ss#sss#c321', '144ddddddda321', '.14d#d#d#da21.', '..1ddddddda1..', '....111111....'], 3, 2)],
    weapon: [1, -4.5, ['.SS.....SS.', 'SddS.5.SddS', 'SdddS5SdddS', 'Sd5da5da5aS', 'Sd5da7da5aS', 'SddaS5SdaaS', 'SdaS.4.SaaS', '.SS..4..SS.', ...rep('.....3.....', 2), '..ssss.....', '.....4.....', '.....3.....', '.....5.....'], 3] } },
  { id: 'genesis_archer', name: 'Genesis Archer', hero: 'archer', picked: true, idea: 'Your Archer: a banded hood with a long bright feather, a short cape with a silver hem, and a tall bow whose tips curl like the token.', parts: {
    body: [-9, 0, cape(['..111111..', '.12222221.', '1222225521', 's122255221', '.1dddaaa1.', '.12255221.', '.12552221.', '.133..331.', '.133..331.', '.111..111.'], 4, 0, 8)],
    head: [-10, -9, crown([
      '.........111..', '.......115551.', '....11115411..', '...1555413321.', '..155541443321', '.1555414444321', '15554144444321', '1555ssssss4321', '155ss#sss#c321', '155ss#sss#c321', '.15ssssssc321.', '..15sssssc21..', '...dddddaaa...', '....111111....'], ['.111..............', '15551.............', '.1d5551...........', '..1d55551...111...', '...11d5555115551..', '.....11dd5541411..'], 2, 3, 1)],
    weapon: [2, 1.5, ['..1111..', '.155541.', '15411441', '141..141', '.1..1431', '..d1431.', '..d.1541', '..d..141', '..d..141', '..dsss..', '..d..131', '..d..131', '..d.1431', '..d1431.', '.1..1431', '131..131', '13311331', '.133331.', '..1111..'], 0] } },
  { id: 'genesis_samurai', name: 'Genesis Samurai', hero: 'samurai', picked: true, idea: 'Your Samurai: a wide metal hat with a silver crescent, one white eye in the shadow, a ragged cloak, and a broader long blade.', parts: {
    body: [-9, 0, cape(['.11111111.', '1222225521', '1222255221', 's122552211', '.1ddd5aa1.', '.12255221.', '.12552221.', '.122..221.', '.133..331.', '.111..111.'], 4, 0, 9, true)],
    head: [-7, -9, crown([
      '.........11...', '.......1551...', '.....155441...', '....15541431..', '..155541444331', '15555414444321', 'dddddddddddaaa', '.1##########1.', '.1######O###1.', '.133333333221.', '.122222222221.', '..1222222221..', '...11111111...'], ['.11........11.', '1d1........1d1', '1dd1..11..1dd1', '.1dd115511dd1.', '..1ddd55ddd1..'], 4)],
    weapon: [3, -4, ['.....SS', '....SOS', '...SOdS', '...SOdS', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '..SOdS.', '1555541', '.3ss41.', '..413..', '..151..']] } },
  { id: 'genesis_cleric', name: 'Genesis Cleric', hero: 'cleric', picked: true, idea: 'Your Cleric: tall branching antlers of Genesis metal, long silver hair, a pale robe with a long cape, and a staff that ends in a big curl.', parts: {
    body: [-9, 0, cape(['..111111..', '.15555541.', '1555553341', 's155335544', '.1ddddaa1.', '.15533541.', '.15335541.', '1555555441', 'ddddddaaaa', '.11111111.'], 4, 0, 10)],
    head: [-8, -9, ['.1.............1.', '151.1.......1.151', '1511511...11511.1'.slice(0, 14) + '151', '.1555151.1515551.', '..11551.7.15511..', '...15541d14551...', '..15ddddd7dddd51.'.slice(0, 15) + '1.', '..SdddddddddaS...', '.SddddddddddaaS..', '.SddssssssssaaS..', '.Sdds##sss##aaS..', '.Sddss#sss#caaS..', '.SddsttsssttaaS..', '.SddassssssaaaS..', '.SddaS....SaaaS..', '..SSS......SSS...']],
    weapon: [2, 1, ['...11111..', '..1555541.', '.155111441', '1541.1.141', '141.171141', '141.155141', '1441.11441', '.1431.111.', '..1431....', ...rep('...da.....', 3), 'ssssa.....', ...rep('...da.....', 6)], 3] } },
  { id: 'genesis_necromage', name: 'Genesis Necromage', hero: 'necromancer', picked: true, idea: 'Your Necromage: the same skull under tall curling metal hair, a ragged cape, a full robe with the bright swirl, and a horned staff with a big mint flame.', parts: {
    body: [-9, 0, cape(['..111111..', '.12222221.', '1222225521', 'e122255211', '.1ddd5aa1.', '.12255221.', '.12552221.', '1255222221', 'ddddddaaaa', '.11111111.'], 4, 0, 10, true)],
    head: [-9, -9, ['.111....11....111.', '15551..1551..15551', '151451.15541.14151', '1.1451.15541.141.1', '..14551155411441..', '..155411554154431.', '..15441155414441..', '..144eeeeeeee431..', '..14eeeeeeeeew31..', '..14e##eeee##w31..', '..14e##eeee##w31..', '...1eeee##eeew1...', '...1e#e#e#e#ww1...', '....1eeeeeeww1....', '.....dddddaaa.....']],
    weapon: [1, 1, ['.....7.....', '1...777...1', '51..777..15', '51.77677.15', '541.767.145', '1541.7.1431', '.154414431.', '..1155311..', '....1d1....', ...rep('....da.....', 2), '.eeeea.....', ...rep('....da.....', 6)], 3] } },
  { id: 'genesis_warden', name: 'Genesis Warden', hero: 'warden', picked: true, idea: 'Your Warden: the barred jail helmet in wide Genesis bands, a ragged jailer\'s cape, and a much larger hook.', parts: {
    body: [-10, 0, cape(['.1111111111.', '155414431321', '144344433221', 's11434433111', 'ss1ddd5aa111', '.1114433111.', '..14432231..', '..143..231..', '.1443..2331.', '.1111..1111.'], 4, 0, 10, true)],
    head: [-7, -9, [
      '.........111..', '.......115551.', '...1111155411.', '..155554144321', '.1555541444321', 'dddddddddddaaa', ...rep('15#4#4#4#4#321', 4), 'dddddddddddaaa', '.144444433321.', '..11ssssc311..', '....222222....']],
    weapon: [3, 0, ['.....11111..', '....1555541.', '...155111441', '...151...141', '...151..1141', '...151.15541', '...151..111.', '...1541.....', '...1551.....', '..3s51......', '.3ss31......', '..3331......', '...131......', '...131......', '...131......', '...151......', '....1.......'], 1] } },
  { id: 'genesis_alchemist', name: 'Genesis Alchemist', hero: 'alchemist', picked: true, idea: 'Your Alchemist: a banded cap that ends in a curl, silver goggles, a long coat with a silver hem, and a bigger flask of glowing mint.', parts: {
    body: [-8, 0, cape(['..111111..', '.15522551.', '1552222551', 's152772511', '.1ddd5aa1.', '.14422441.', '.14422441.', '.122..221.', '.133..331.', '.111..111.'], 3, 0, 9)],
    head: [-7, -9, [
      '.........111..', '.......115551.', '....11155411..', '..155541443321', '.1555414444321', '15554144444321', '1ddddddddddda1', '1dOmmmmmmmmda1', '1dmmmmmmmmmda1', '.WxssssssscxW.', '..WssOOOOscx..', '...sssssscx...', '....111111....']],
    weapon: [2, 2, ['...1d1...', '..ssaa...', '...dOa...', '..1dOa1..', '.1dO77a1.', '1dO7577a1', '1O7577731', '1d7755731', '.1777731.', '..11111..'], 1] } },
  // Its head = a knight's helmet (the user: 'more knight helmet, like davion the dragon knight'; dragon faces were refused).
  { id: 'dragon_knight', name: 'Dragon Knight', hero: 'knight', picked: true, idea: 'Polished steel helmet with long gold horns and a red crest, folded dragon wings, a flame sword and a dragon-eye shield.', parts: {
    head: [-10, -9, [
    '.G................G.', '.GG......RR......GG.', '.GgG....RZzR....GgG.', '..GgG..SRZzRS..GgG..', '..GhgSSdRZzRaSSghG..', '...GhgdddZzaaaghG...', '...SGhgddggaaghGS...', '...SdGhggGGgghGaS...', '...Sd#GGgGGgGG#aS...',
    '...Sd###GhgG###aS...', '...Sd#hh#gG#hh#aS...', '...Sdd###gG###aaS...', '....SddR#gG#RaaS....', '....Sddd#gG#aaaS....', '.....SdddgGaaaS.....', '......SSqgGqSS......', '........SSSS........']],
    body: [-12, 0, [
      'R......................R', 'RR....................RR', 'RzR..................RzR', 'RzzR................RzzR', 'RzDzR..............RzDzR', 'RzDzzR............RzzDzR',
      'RzDzDzR.SqqqqqqS.RzDzDzR', '.RDzDzRSaqqqqqqqSRzDzDR.', '..RRDzRSaqgggqqqSRzDRR..', '....RRRSaqghgqqqSRRR....', '........SqgggqqS........',
      '........GGGhhGGG........', '........RzzzzzDR........', '........RzzRRzDR........', '........Sqq..qqS........', '........SSSSSSSS........', '.........SS..SS.........']],
    weapon: [1, -4.5, [
      '....h....', '...yhy...', '..yhgoy..', '..yhgoy..', '.yhhgooy.', '.yohgoy..', '..yhgooy.', '.yohgoy..', '..yhgoy..', '..yhgoy..', 'R.yhgoy.R', 'RRRzzzRRR', '..SqqqS..', '...xcW...', '...xcW...', '....z....'], 4],
    shield: [-10, -1, ['.RRRRRRRR.', 'RZzzzzzzDR', 'RZzGGGGzDR', 'RzGhhhhGDR', 'RzGh##hGDR', 'RzGh##hGDR', 'RzGhhhhGDR', 'RzzGGGGDDR', '.RzzzzzDR.', '..RzzDDR..', '...RRRR...']] } },
  { id: 'pumpkin_necromage', picked: true, name: 'Pumpkin Reaper', hero: 'necromancer', idea: 'The pumpkin moves to the Necromage: a glowing jack-o-lantern head, a long ragged purple robe, and the scythe in place of the staff.', parts: {
    body: [-7, 0, [
      '...PPPPPPPP...', '..PpllpppppP..', '.PplNKLLKNppP.', '.PpppNKKNpppP.', 'sPpppppppppPPs', '.PGGGGhhGGGGP.', 'PpppPpppppPppP', 'PlppPpppppPppP', 'PpPpPppPppPpPP', 'PP.PPPP.PPP.PP']],
    head: [-9, -8, [
      '.........NN.......', '........NLK.......', '....yyyyNKKyyyy...', '..yyuuuyuuuyuooyy.', '.yuhuuyuuuuuyuooy.', '.yuuuuyuuuuuyuooy.', 'yuu##uuuuuu##uuooy', 'yu##hh#uuu##hh#ooy', 'yu#####uuu#####ooy',
      'yuuuuuuy#yuuuuuooy', 'yu#uu#uu#uu#uu#ooy', '.y#h##hh##h##h#oy.', '.yu##h###h###uooy.', '..yyuu#####uuoyy..', '....yyyyyyyyyy....']],
    weapon: [3, -2.5, [
      '..SSSSSS....', '.SddddddSS..', 'SxWaaadddaS.', '.xWSSSaaddaS', '.xW...SSaddS', '.xW.....SadS', '.xW......SaS', '.xWK......SS', '.xKL........', '.xWK........', ...rep('.xW.........', 2), 'SqqS........', ...rep('.xW.........', 5)], 2] } },
  { id: 'lion_knight', picked: true, name: 'Lion Knight', hero: 'knight', idea: 'A golden lion helmet with a big mane, a royal blue cape, a war hammer and a tall lion shield.', parts: {
    body: [-7, 0, [
      '...GGGGGGGG...', '..GhgggggggG..', '.GhgBBbbBBgGx.', 'BbBBbbhhbBBbBB', 'BbBBbhggbBBbBB', 'BbBGGghhgGGbBB', 'BbBBbbbbbBBbBB', 'BbB.GgGGgG.bBB', 'BbB.GgG.gG.bBB', '.B.GGGG.GGGGB.', '....GG..GG....']],
    head: [-10, -8, [
      '......xx.xx.xx......', '...xx.xGxxGxxGx.xx..', '..xGGxGuGGuGGuGxGx..', '.xGuuGGhgggggGGuuGx.', '.xGuGghhggggggGGuGx.', 'xGuGgghgggggggGGuuGx', 'xGuGgWWWgggWWWgGuuGx', 'xGuGg#m#ggg#m#gGuuGx', 'xGuGgg#ggggg#ggGuuGx',
      '.xGuGggeeWWeegGuuGx.', 'xGuuGgeeeWeeegGuuGx.', 'xGuuGGeW#W#WeGGuuGx.', '.xGuuGGeOeOeGGuuGx..', '..xGuuGGeeeGGuuGx...', '...xGGuuGGGuuGGx....', '....xxGGuuuGGxx.....', '......xxxxxxx.......']],
    weapon: [0, -3.5, ['..GGGGGGG..', '.GhgggggGx.', 'GhggbmbggGx', 'GhggmObggGx', 'GhggbbbggGx', '.GggggggGx.', '..GGGxGGG..', ...rep('....xcW....', 6), '...SqqqS...', ...rep('....xcW....', 3), '....GgG....'], 4],
    shield: [-10, 0, ['GGGGGGGGGG', 'GhggggggGx', 'GgBBbbBBGx', 'GghBbbBhGx', 'GghhhhhhGx', 'GghBhhBhGx', 'GgBhhhhBGx', 'GgBBhhBBGx', '.GgBbbBGx.', '..GgBBGx..', '...GGGx...']] } },
  { id: 'fox_rogue', picked: true, name: 'Fox Trickster', hero: 'rogue', idea: 'A white fox mask with big ears, a fluffy fox tail, a blue robe with a red sash and a curved blade.', parts: {
    body: [-14, 0, [
      '..OO................', '.OOOOy..............', 'OOOOuuy....BBBBBB...', 'yOOuuuoy..BbbzzbbB..', 'yuuuuuoy..BbbzhbbB..', '.yuuuuoy..BbbbbbbB..', '.yuuuuuoy.BzzhhzzB..', '..yuuuuooyBbbzzbbB..', '...yuuuuooBbbzbbbB..', '....yyuuuuyBbbbbbB..', '.....yyyyy.BbBBbB...', '...........WxWWxW...', '...........WW..WW...']],
    head: [-8, -9, [
      '..yy........yy..', '.yuuy......yuuy.', '.yu#uy....yu#uy.', '.yu##uyyyyu##uy.', '.yuuuuuuuuuuuoy.', 'yuuOOuuuuuOOuooy', 'yuOOOOzuuzOOOOoy', 'yuOzzOOzzOOzzOoy', 'yuO##OOOOOO##Ooy', 'yuOOOOOOOOOOOOoy', '.yuOOOO##OOOOoy.', '..yuOOzOOzOOoy..', '...yyuOOOOoyy...', '.....yyyyyy.....']],
    weapon: [1, -5, ['....SO..', '...SOdS.', '...SOdS.', ...rep('..SOdS..', 4), '.GgggG..', '..ss....', '..xzx...', '...z....'], 1] } },
  { id: 'mushroom_mage', picked: true, name: 'Mushroom Sage', hero: 'mage', idea: 'A huge red mushroom cap over a girl with long white hair, a mossy robe and a glowing mushroom staff.', parts: {
    body: [-6, 0, ['..NNNNNNNN..', '.NLKKKKKKNN.', 'NLKKKKKKKKNN', 'sNKKKKKKKKNN', '.NcccGhGccN.', '.NKKKcxKKNN.', 'NLKKKKKKKKNN', 'NLKOOKKKKKNN', 'NKKOOKKNKKNN', 'NNNNNNNNNNNN']],
    head: [-11, -5, [
      '........RRRRRR........', '.....RRRZZOOzzRRR.....', '...RRZZZZOOOOzzzzRR...', '..RZZOOZZOOOOzzzzzzR..', '.RZZOOOOZZOOzzzOOzzzR.', 'RZZzOOOOzzzzzzOOOOzzDR', 'RZzzzOOzzzzOOzzOOzzzDR', 'RzOOzzzzzzOOOOzzzzzDDR', 'RDOOzzzzzzzOOzzzzDDDDR', '.RRDDDDDDDDDDDDDDDDRR.',
      '...wweWeWeWeWeWeWww...', '....dOOOOOOOOOOOdw....', '....dOOss#sOOOOdOw....', '....dOOss#ssOOOdOw....', '....dOOssssssOOdOw....', '....dOOOsssssOOOdw....', '....dOOdNKKKKNdOOw....', '....dOOd......dOOw....', '.....dd........dw.....']],
    weapon: [1, 1, ['...TTT...', '..TiivT..', '.TiivvvT.', '.TTTTTTT.', '...eew...', '..WxcW...', '...xcW...', '..WcxW...', '...xcW...', '..sscW...', ...rep('...xcW...', 5), '....W....'], 3] } },
  // ANIMAL SET 2 (user, 2026-12-28, on the set below: 'its too different than the lion and fox, those two looks like knights and
  // assasins' + 'keep what u already done'): the HERO comes first (own job, armour, weapon, face or skull); the animal is worn, as a
  // helmet, mask or hood. Added beside the first set, which stays.
  { id: 'wolf_knight', name: 'Wolf Knight', hero: 'knight', animal: 2, idea: 'A knight in full plate. His helmet is a steel wolf head with ice-blue eyes, a gold ridge and a fur ruff. Blue cape, a moon shield and a two-handed sword.', parts: {
    body: [-7, 0, ['...qqqqqqqq...', '..qddaqqdaaq..', '.qddaqbBqdaaq.', 'BbqqqbmbBqqqBB', 'BbBddbmbBaaBbB', 'BbBqdbbBBaqBbB', 'BbBWxxggxxWBbB', 'BbB.bbmbBB.bBB', 'BbB.qda.qda.bB', '.B.qqdaqqdaqB.', '...qqqq.qqqq..']],
    head: [-9, -10, ['..q............q..', '.qdq..........qaq.', '.qddq........qaaq.', '.qdBdq.qqqq.qaBaq.', '.qdBddqddaaqaaBaq.', '.qddddddggaaaaaaq.', 'qddddddghhgaaaaaaq', 'qdqqqqddggaaqqqqaq', 'qdq#mi#dgGa#im#qaq', '.qddq##ddaa##qaaq.', '.eqddddddaaaaaaqw.', 'eewqddd###aaaqwkwk', '.eewqOdOddaOaOqwk.', '..eewq#O##O#qwwk..', '...kewkqqqqkwkk...']],
    weapon: [1, -5.5, ['....q....', '...qdq...', '..qdOaq..', '..qdOaq..', '..qdOaq..', '..qdOaq..', '..qdOaq..', '..qdOaq..', '..qdOaq..', '..qdOaq..', '..qdOaq..', 'gGGgbgGGg', '..qaxWq..', '....x....', '...gGg...'], 3],
    shield: [-10, -0.5, ['qqqqqqqqqq', 'qdaaaaaaaq', 'qabbbbbBaq', 'qabbOObBaq', 'qabOObbBaq', 'qabOObbBaq', 'qabbOOOBaq', 'qabbbbbBaq', '.qabbbBaq.', '..qabBaq..', '...qqqq...']] } },
  { id: 'fox_duelist', name: 'Fox Duelist', hero: 'rogue', animal: 2, idea: "Your Fox, in armour: an orange steel fox helmet with a gold ridge, gold eyes and white jaw plates. Orange shoulder plates over blue cloth, his fluffy tail, and a broad curved sabre.", parts: {
    body: [-14, 0, ['..OO......yyyyyyyy...', '.OOOOy...yuuoyyuooy..', 'OOOOuuy.yuuoyBByuooy.', 'yOOuuuoyyyyyBbbByyyyy', 'yuuuuuooyBbqdmbaqBb..', '.yuuuuuoossqddaaqBb..', '.yuuuuuuoBxxxggxxxB..', '..yuuuuuoBuoBbbBuoB..', '...yyuuuo.yuoBByuoy..', '.....yyyy..qda.qdaq..', '..........qqdaqqdaq..', '..........qqqq.qqqq..']],
    head: [-9, -9, ['.yy............yy.', '.yuy..........yoy.', '.yuuy........yooy.', '.yuBuy.GGGG.yoBoy.', '.yuBBuyghggyoBBoy.', '.yuuuuughhguooooy.', 'yuuuuuuughguoooooy', 'yuuyyyuughguoyyyoy', 'yuy#hh#uggo#hh#yoy', 'yOOy###uggo###yOwy', 'yOOOOdduggoaawwwwy', '.yOOOddOggwaawwwy.', '..yOOOdO##waawwy..', '...yyOOdqqawwyy...', '.....yyOOwwyy.....', '.......yyyy.......']],
    weapon: [1, -5, ['......qq', '.....qOq', '....qOdq', '...qOOdq', '...qOdq.', '..qOOdq.', '..qOdq..', '..qOdq..', '..qOdq..', 'GghhggG.', '.gssG...', '..uo....', '..gG....'], 2] } },
  { id: 'raven_rogue', name: 'Raven Assassin', hero: 'rogue', animal: 2, idea: "An assassin in dark blue plate. The helmet is a steel raven with a long gold beak, feathers on top and gold eyes. Feathered shoulder plates, a red scarf, a ragged cape and a broad curved blade.", parts: {
    body: [-8, 0, ['...BBBBBBBBBB...', '.BBmbBzzDBbbBB..', 'BmmbbBzDDBbbbBB.', 'BmbbBqdzDaqbbbBB', 'BBBBqddzDaaqBBBB', 'BbBqdqddaaqaqBbB', 'BbBqqxxggxxqqBbB', 'BbB.BmbBBbbB.BbB', 'BB..qda..qda..BB', 'B...qda..qda...B', '...qqdaq.qdaaq..', '...qqqqq.qqqqq..']],
    head: [-9, -9, ['.......BB.BB......', '....BB.BmBbB.BB...', '....BmBBmbbBBbB...', '.....BmmbbbbBB....', '...BBmmbbbbbbBB...', '..BmmbbggggbbBBB..', '.BmmbbbbghGbbbBBB.', '.BmbBBBBghGBBBBbB.', 'BmbB#hh#ghG#hh#BbB', 'BmbBB##gghGG##BBbB', 'BbbbBBgghgGGGBBBbB', '.BbqddBghgGGBaaqB.', '.BBqddaBgGGBaaaqB.', '..BBqdaaBGBaaaqB..', '...BBqqaaBaaqqB...', '.....BBBBBBBB.....']],
    weapon: [1, -5, ['.....qq', '....qOq', '...qOOq', '...qOdq', '..qOOdq', '..qOdaq', '..qOdaq', '..qOdq.', '..qOdq.', '.GghgG.', '.ssB...', '..xW...', '..gG...'], 2] } },
  { id: 'owl_magus', name: 'Owl Magus', hero: 'mage', animal: 2, idea: "The mage girl with her orange hair over one eye, in an open steel owl helmet with big gold eyes and a beak. A cloak of steel feathers folded around her like wings, over a breastplate and a blue dress, and a winged owl staff.", parts: {
    body: [-9, 0, ['...qqqqqqqqqqqq...', '..qddaqghgGqdaaq..', '.qddaqBbgGBBqdaaq.', 'qdddaqbbBbBBqdaaaq', 'qddaqqddaaaqqdaaaq', 'qdaqssghggGGqqdaaq', 'qddaqBbddaaBBqdaaq', 'qdaqBbbbdaBBBBqdaq', '.qdaqbbbbBBBBqdaq.', '.qq.qBbbbBBBBq.qq.', '...ggggggGGGGGG...']],
    head: [-9, -7, ['.qq............qq.', '.qdq..........qaq.', '.qddqq.gggG.qqaaq.', '.qdddddghhGaaaaaq.', '..qggggghGggggGq..', '..qWWggghGgggWWq..', '..qO#WWguuGWW#Oq..', '..qgOOggguGgOOGq..', '.qdgGGGGuoGGGGGaq.', '.qdgss#suuuuooGaq.', '.qdgss#ssuuuooGaq.', '.qdgssssssuuooGaq.', '.qddgusssssuoGaaq.', '..qdguqddaquoGaq..', '...qguoqqqquoGq...', '....uoo....uoo....']],
    weapon: [0, 1, ['..q.ggg.q..', '.qdgOOOgaq.', 'qdgOu#uOGaq', 'qdgOu#uOGaq', '.qgOOOOOGq.', '..ggOuOGG..', '...GGGGG...', '.....xW....', '.....xW....', '....ssW....', '.....xW....', '.....xW....', '.....xW....', '.....xW....', '.....xW....', '.....xW....'], 3] } },
  { id: 'cobra_magus', name: 'Cobra Magus', hero: 'mage', animal: 2, idea: "The mage girl with her orange hair over one eye, inside the open mouth of a green cobra helmet: red snake eyes, two fangs and a wide hood. Steel shoulder plates and steel leg plates over a violet gown, a green snake for a belt, and a staff with a snake around it.", parts: {
    body: [-9, 0, ['....AAgGggGgMM....', '..qddaAghgGMdaaq..', '.qddaqAggGGMqdaaq.', '.qqqqqAAgGMMqqqqq.', '.AAAMLLLKLKKKAMMM.', '.qdaqLhLKKKKNqdaq.', '..ss.AALLKKMMA....', '...qdaqALKMqdaq...', '...qqqqALKMqqqq...', '..AAlAAALKMMMAMM..', '..gggggggGGGGGGG..']],
    head: [-10, -7, ['.......NNNNNN.......', '.....NNLLKKKKNN.....', '....NLLLKKKKKKKN....', '..NNNKhzKKKKzhKNNN..', '.NLLKNNNKKKKNNNKKKN.', 'NLLKKNONNNNNNONKKKKN', 'NLKgKNOuuuuuuuONgKKN', 'NLKgKNuuuuuuuuooNgKN', 'NLKKNuss#suuuuooNKKN', 'NLKKNuss#ssuuuooNKKN', 'NLKKNussssssuuooNKKN', '.NKKNuussssssuooKKN.', '..NKNuoGGGGGGuooNN..', '...NNuo......uoNN...']],
    weapon: [0, 1, ['....GGG....', '..GGlpPGG..', '..GllppPG..', '..GlpppPG..', '..GGppPGG..', '....GGG....', '...NLLxW...', '.....KKN...', '.....xW....', '....ssW....', '.....xW....', '.....xW....', '.....xW....', '.....xW....', '.....xW....', '.....xW....'], 3] } },
  { id: 'bull_berserker', name: 'Bull Breaker', hero: 'berserker', animal: 2, idea: "A wild crimson bull: great ivory horns in gold rings, an iron brow plate, yellow eyes and a gold nose ring. Bare chest with an iron harness, spare iron shoulder plates, a red loincloth and a heavy axe.", parts: {
    body: [-8, 0, ['..WWWWWWWWWWWW..', '.qqqcxcxxcxxqqq.', 'qddaqcsssxxqdaaq', 'qOdaqxsssCxqdaaq', 'qqqqqsxxxxCqqqqq', '.sssCsqdaqCsqdaq', '.ssCCssqqsCCqqqq', '..WWxggggGGxWW..', '..rzzzzgGDDDDr..', '..WssrzDDDrsCW..', '..qdaqrrrrqdaq..', '..qqqqq..qqqqq..']],
    head: [-11, -9, ['.k..................k.', 'keO................ewk', 'kee................ewk', 'keek..rrrrrrrrrr..kewk', 'gGeekrDzzqdaqDDDrkwwgG', '.keegDzzqddaaqDDDgwwk.', '..kkgDzzqddaaqDDDGkk..', '.rrrDzzzDqdaqDDDDDrrr.', 'rDzDDzzzzqOdqDDDDDDzDr', '.rrDz#hh#DqqD#hh#DDrr.', '...rzz###DzDD###DDr...', '...rDzzzzeewwDDDDDr...', '....rDzeeeewwwwDDr....', '....rDe##eGGw##wDr....', '.....reeegwwGwwwr.....', '......kkkggGGkkk......']],
    weapon: [1, -4.5, ['.....xW.qq.', '.....xWqdaq', '....GgGddaq', '....Ghgddaq', '....GgGddaq', '.....xWqdaq', '.....xW.qq.', '.....xW....', '.....xW....', '.....xW....', '....ssW....', '.....xW....', '.....xW....', '.....gG....'], 3] } },
  { id: 'boar_berserker', name: 'Boar Raider', hero: 'berserker', animal: 2, idea: "A raging boar with a bristled mane, an iron brow plate, red eyes and two big ivory tusks. A shaggy hide mantle and an iron shoulder plate over his bare belly, a chain belt, a hide kilt and a heavy iron hammer.", parts: {
    body: [-8, 0, ['..WWWWWWWWWWWW..', '.qqqqWcxxWxxWxW.', 'qddaqcxWxxWxxxxW', 'qOdaqWWxWxxWxxxW', 'qqqqqsWssWWCCWW.', '.ssssssssssCCqq.', '.sssssssssCCCqdq', '..WsssCsCsCCCWqq', '..qdqdqdqaqaqa..', '..WcxWcxWxxWxx..', '..qdaq....qdaq..', '..qqqqq..qqqqq..']],
    head: [-10, -8, ['.......W.WW.W.......', '.WW..WxWcWWxWxW..WW.', '.WcW.WccxcxxxxW.WxW.', 'WcsxWcccxcxxxxxWxsxW', 'WxxWcccqqqqqqxxxWxxW', '.WWcccqdddaaaqxxxWW.', '..WcWWWWqdaqWWWWxW..', '..Wcc#zzWcxWzz#xxW..', '..Wccc##xcxx##xxxW..', 'kk.WcckkkkkkkkxxW.kk', 'kOkWckssssssCCkxWkwk', 'keOkkss##sC##CCkkewk', '.keekss##sC##CCkeek.', '..keeOssssCCCCOwwk..', '...kkkWWWWWWWWkkk...']],
    weapon: [1, -4.5, ['....qqqqqq.', '...qOdddaaq', '...qddddaaq', '...qddddaaq', '...qdddaaaq', '....qqqqqq.', '....GgG....', '.....xW....', '.....xW....', '.....xW....', '....ssW....', '.....xW....', '.....xW....', '.....gG....'], 3] } },
  { id: 'lynx_archer', name: 'Lynx Hunter', hero: 'archer', animal: 2, idea: "An archer in plate with a green cape. The helmet is a bronze lynx: tufted ears, green eyes, a gold ridge, a pale fur jaw and two fangs. Bronze shoulder plates and a big bow.", parts: {
    body: [-8, 0, ['...NNNNNNNNNN...', '.xxccxNLKNxccxx.', 'xceccxLKKNxcccWx', 'xcccxqdKLaqxccWx', 'xxxxqddghGaqxxxx', 'NssxqddaaaaqxNKN', 'NK.xWxxggxxWx.KN', 'NK.NKLqNNKLKN.KN', 'NN.NKqdaNqdaN.NN', '...qqdaq.qdaq...', '...qqqqq.qqqq...']],
    head: [-9, -9, ['W................W', 'Wx..............xW', '.xcx..........xcx.', '.xccx..gggG..xcWx.', '.xcNcxxchgxxcNcWx.', '.xcNccccghgccNcWx.', 'xeccccccghgcccccWx', 'xecWWWccghgccWWWWx', 'xeW#LL#cggcx#LL#Wx', 'xecW##ccggcxx##WWx', 'xeeecOOeggeOOwwwwx', '.xeeeOOO##OOOwwwx.', '.xxeeOeO##OwOwwxx.', '...xxeNNNNNNwxx...', '.....xxxxxxxx.....']],
    weapon: [2, 0.5, BOW(['..gO....', '.gGcx...', '..dxcx..', '..d.xcx.', '..d..xcW', '..d..xcW', '..d..ggW'], 'ssdssGgW'), 2] } },
  { id: 'stag_archer', name: 'Stag Hunter', hero: 'archer', animal: 2, idea: "An archer in a bronze stag helmet with great ivory antlers, green eyes and a gold ridge. A long green cloak over a steel breastplate, and a bow tipped with antler.", parts: {
    body: [-8, 0, ['..NNNNNNNNNNNN..', '.NLLLKNgGNKKKKN.', 'NLLLKNddaaNKKKKN', 'NLLKNdddaaaNKKKN', 'NLKKNqqqqqqNKKKN', 'NLLKNdOddaaNKKN.', 'NKssWWghgGWWNK..', 'NLKNccccxxxxNKN.', 'NLKNccWcxWxxNKN.', 'NK..eew..eew..N.', 'N..qdaq..qdaq...', '...qqqq..qqqq...']],
    head: [-11, -8, ['k..k..k........k..k..k', 'kw.kw.kw......kw.kw.kw', '.kwekwwk......kwwkewk.', '..kkeewk.gggG.kweekk..', '....kkewgghgGgwekk....', '..xx..xccchgcccx..xx..', '.xcexxcccghGccccxxecx.', '..xceccccghGcccccecx..', '...xxWWWcghGcWWWxx....', '....xW#LccgGcL#Wx.....', '....xcW##cgGc##Wx.....', '....xeccccggcccxx.....', '.....xeeccccwwwx......', '.....xeOeWWeOwwx......', '.....NxeeWWwwwxN......', '.....NKNxeewxNNN......', '......NLKNNKKNN.......']],
    weapon: [2, 0.5, BOW(['...eO...', '..keewk.', '..dekwk.', '..d.gGx.', '..d..xcx', '..d..xcW', '..d..ggW'], 'ssdssGgW'), 2] } },
  { id: 'tiger_ronin', name: 'Tiger Shogun', hero: 'samurai', animal: 2, idea: "A samurai in full orange and gold plate with wide shoulder guards, plated skirts and a red sash. His helmet is an orange tiger with gold horns, and his one white eye looks out of the dark gap. A long katana.", parts: {
    body: [-8, 0, ['...yyyyyyyyyy...', '.yyuuoGhgGuooyy.', 'yuuuoyqhgqyuoooy', 'yGgGgyddaayGgGGy', 'yuuooqdqqaqyuooy', 'yGgGyqddaaqyGgGy', 'ss.rzzgghgDDr...', '..yuoyzgGDyuoy..', '..yGgyzDDDyGGy..', '..yuoyqrrqyuoy..', '...qdaq..qdaq...', '...qqqq..qqqq...']],
    head: [-9, -9, ['...g..........g...', '...gg........gG...', '.yy.gg..hh..gG.yy.', 'yuuy.gggggGGG.yooy', 'yutuyyuuWuooyyotoy', 'yuuuuWuuWuoWooooyy', '.yuuuuWuWuWoooooy.', '.yWWuuuuuuooooWWy.', 'yuuy##########yooy', 'yWuy#######O##yoWy', 'yuuyOOOOOOwwwwyooy', 'yWuyOOOffOwwwwyoWy', '.yuyOyOOOOwwywyoy.', '..yyyOOOOwwwwyyy..', '.....yyyyyyyy.....']],
    weapon: [3, -4, ['.....qq', '....qOq', '...qOOq', '...qOdq', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', 'GggggG.', '..oy...', '.sso...', '..oy...', '..y....'], 1] } },
  { id: 'panther_ronin', name: 'Panther Ronin', hero: 'samurai', animal: 2, idea: "A samurai with steel arm plates and wide violet trousers. His helmet is a panther with gold eyes, white fangs and a gold crescent moon. A red sash and a long katana.", parts: {
    body: [-8, 0, ['...MMMMMMMMMM...', '.qdaAAOMOpppdaq.', 'qddaqAAOOppqdaaq', 'qqqqqAAMOppqqqqq', 'qdOqAAAAppppqdaq', '.ssMzzzzDDDDMMM.', '...rzzDDDDDrM...', '..MAAAAMMppppM..', '.MAAAAAMMpppppM.', '.MAlAAAMMpppppM.', '.MMMMMM..MMMMMM.', '..qdaq....qdaq..']],
    head: [-9, -9, ['..g............g..', '..gg..........gG..', 'M..gg...gG...gG..M', 'MM..gggghhGGGG..MM', 'MAM..MMghgGMM..MpM', 'MAtMMAAAghGpppMtpM', 'MAAAAAAAghGppppppM', '.MAMMMAAghGppMMpM.', '.MMhh#MAgGpM#hhpM.', '.MAM##MAApppM##MM.', 'MAAAMAOO##OOwpMppM', 'MgAAAOeO##OewwpppM', '.MgAeOO#OO#OwwpGM.', '..MgAeeOOOOwwpGM..', '...MMgggGGGGGMM...', '.....MMMMMMMM.....']],
    weapon: [3, -4, ['.....qq', '....qOq', '...qOOq', '...qOdq', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', 'GggggG.', '..op...', '.sso...', '..op...', '..p....'], 1] } },
  { id: 'swan_cleric', name: 'Swan Priestess', hero: 'cleric', animal: 2, idea: "A priestess with golden hair in an open silver helmet with two white swan wings and a gold crest. Silver shoulder plates with feathers, a breastplate over a blue and white dress, and a staff shaped like a swan neck.", parts: {
    body: [-8, 0, ['...dddddddddd...', '.ddOOdgggGdaadd.', 'dOOOdOdmbdadOOda', 'dOdOaOOmbdaaOdda', 'aaaadOdhgaaddaaa', '.ssdgghhgggGdaa.', '..aOObOddbdada..', '..dOObOddbdada..', '.dOOdbbOdbbdada.', '.dOOdbbbbBBdaada', 'gggggggggGGGGGGG']],
    head: [-9, -9, ['dO..............Od', 'dOO.....gG.....OOd', 'dOOd...ghgG...dOOd', 'aOOOd.dOhgda.dOOda', 'aOOOOdOOhgddaOOOda', '.aOOOdOOhgdddOOda.', '..aOdggghhggGdda..', '...dgggbmggGGda...', '...dhssssssssga...', '...dhs##sss##ga...', '...dhss#sss#Cga...', '...dhsttsssttga...', '...dhgssssssgga...', '...ahgqddddaggq...', '...agg.OOdd.gGa...']],
    weapon: [1, 1, ['..OOOd...', '.O#OOOd..', 'uuOd.OOd.', 'o....dOd.', '....dOOd.', '...dOOd..', '...dOd...', '....gG...', '....cW...', '...ssW...', '....cW...', '....cW...', '....cW...', '....cW...', '....cW...', '....cW...'], 4] } },
  { id: 'ram_cleric', name: 'Ram Priestess', hero: 'cleric', animal: 2, idea: "The priestess with her big lashes in an open ivory ram helmet: two great curled gold horns and a blue stone. A fluffy wool collar, a white robe with a long gold stole and a staff with a curled top.", parts: {
    body: [-8, 0, ['..OOOOOOOddOdd..', '.OOdOOdOOdOOddd.', '.OdOOdOOdOddOda.', '..dddggGGgGaaa..', '.dOOdgbgGBGdda..', '.dOOdgggGGGddaaa', '.ggsdgOOddGaGGG.', '..sdOgOOddGdda..', '..dOOgOOddGddda.', '.dOOOgOOddGddda.', '.gggggggGGGGGGG.']],
    head: [-10, -9, ['......OOOOdddd......', '....GOOdOOdOdddG....', '..GGgOOOdggGOddgGG..', '.GhggGOOgbmGddGgggG.', 'GhgGGgGggghggGGgGGgG', 'GgGhgGGdddddddaGgGgG', 'GgGGgGdssssssssaGgGG', 'GggGGds##sss##saGGgG', '.GggGdss#sss#ssaGgG.', '..GG.dsttsssttsa.GG.', '.....ddsssssssda....', '....ddagGggGGaaad...', '....dda.OOdd.aada...']],
    weapon: [1, 1, ['..GGGG..', '.GhgggG.', 'Ghg..ggG', 'Gg.bm.gG', 'Gg.bb.gG', '.G...gG.', '...ggG..', '....gG..', '....cW..', '...ssW..', '....cW..', '....cW..', '....cW..', '....cW..', '....cW..', '....cW..'], 4] } },
  { id: 'bat_cultist', name: 'Bat Cultist', hero: 'necromancer', animal: 2, idea: "The Necromage with his skull face and green fire burning between two tall violet bat ears, and two fangs. Steel shoulder plates over his dark robe, a cape cut like bat wings and the skull staff.", parts: {
    body: [-10, 0, ['....qqqqqqqqqqqq....', '..qqaddaqLKqaaaaqq..', '.qddddaqnLLKqaaaaaq.', 'PqdaaaqaqqqqaqaaaaqP', 'PpqqqqqaLqqKaqqqqqpP', 'PlpeeqaqqLKqqqaqqppP', 'PlpPqLLLLLKKKKKqPppP', 'PpP.qaqqaqqqaqqq.PpP', 'PP.qaaqqaqqqaqqqq.PP', 'P..qaqqaaqqqqaqqq..P', '...LLLLLLLKKKKKKK...']],
    head: [-10, -9, ['P........nL........P', 'PP.....L.nL.L.....PP', 'PpP....LLnnLK....PpP', 'PlpP.NLnnnnnLKN.PppP', 'PlPpPLLLnnnLLKKPpPpP', 'PlPPpPPLLLLLKPPpPPpP', '.PlPplpPPPPPPppppPP.', '.PllpPPPPPPPPPPpppP.', '..PlPeeeeeeeeewPpP..', '..PpPe###ee###wPpP..', '..PpPe#L#ee#L#wPpP..', '..PpPee##ee##ewPpP..', '..PpPeeee##eeewPpP..', '...PpO#e#ee#e#OpP...', '....PPeeeeewwwPP....']],
    weapon: [1, 1, ['...L.L...', '..LnLnL..', '..kkkkk..', '.keeeewk.', '.k##e##k.', '.keeeewk.', '..kwwwk..', '....xW...', '...eeW...', '....xW...', '....xW...', '....xW...', '....xW...', '....xW...', '....xW...'], 2] } },
  { id: 'goat_cultist', name: 'Goat Cultist', hero: 'necromancer', animal: 2, idea: "The Necromage in a long goat skull with great curved horns, his green fire burning between them. Bare ribs under a long ragged green cloak and a staff of bone claws holding green fire.", parts: {
    body: [-10, 0, ['....NNNNNNNNNNNN....', '..NNLKKKNewNKKKKNN..', '.NLLKKNeeewwwNKKKKN.', '.NLKKNWWeewwWWNKKKN.', 'NLKKKNeeeewwwwNKKKKN', 'NLKKNNWWeewwWWNNKKKN', 'NLKeeNNeeewwwNNKKKKN', 'NLKNNkqqqqqqqqkNNKKN', 'NLKNqaqqaqqaqqaqNKKN', 'NKN.qaqqaqqaqq.q.NKN', 'N.N.q.qq.qq.qq.q.N.N']],
    head: [-11, -10, ['..WW..............WW..', '.WcxW............WxxW.', '.WcWxW....nL....WxWxW.', 'WcxW.WW.L.nL.L.WW.WxxW', 'WxxW...NLLnnLKN...WxxW', 'WcxW..NLLnnnLLKN..WxxW', '.WcxWNLLnnnnnLLKNWxxW.', '.WxcxWWLLLLLLKKWWxxxW.', '..WWxxWkkkkkkkkWxxWW..', '....WWkeeeeeeewkWW....', '.....ke###ee###wk.....', '.....ke#L#ee#L#wk.....', '.....kee##ew##wwk.....', '......keeeeeewwk......', '......kee#ew#wwk......', '.......kO#OO#Ok.......', '.......kkkkkkkk.......']],
    weapon: [1, 1, ['..e...e..', '.ee.L.ee.', '.e.LLL.e.', '.e.LnL.e.', '.eeLLLee.', '..eeeee..', '....xW...', '....xW...', '...eeW...', '....xW...', '....xW...', '....xW...', '....xW...', '....xW...', '....xW...'], 2] } },
  { id: 'rhino_warden', name: 'Rhino Jailer', hero: 'warden', animal: 2, idea: "The jailer in the heaviest plate of all, with gold edges and a green cape. His barred helmet is a rhino with a huge ivory horn, a gold band and two orange eyes behind the bars. A thick steel hook.", parts: {
    body: [-8, 0, ['...qqqqqqqqqq...', '.qqddaqghgqaaqq.', 'qdOddaqKLqdaaaaq', 'qdddaqdKLaqdaaaq', 'GgggGddKLaaGgggG', 'NqqqqddggaaqqqqN', 'NssqWxxggxxWqaKN', 'NK.qdaKLKNdaq.KN', 'NK.qdaKLKNdaq.KN', 'NN.qqqqNNqqqq.NN', '..qqdaq..qdaaq..', '..qqqqq..qqqqq..']],
    head: [-9, -9, ['........OO........', '.......eOw........', '.......eewk.......', '.qq....eewk....qq.', 'qdaq..keewwk..qdaq', 'qdaqqqkeewwkqqqaaq', '.qqdddqkwwkqaaaqq.', '.qddddddggaaaaaaq.', '.GggggggggGGGGGGG.', '.q#a##a##a##a##aq.', '.q#auua##auua##aq.', '.q#a##a##a##a##aq.', '.qdddddddaaaaaaaq.', '..qddaqddaaqaaaq..', '...qqqqqqqqqqqq...']],
    weapon: [1, 0, ['.....qqqq.', '....qdddaq', '...qddqqaa', '...qdq..qa', '...qdq..qa', '...qdq.qda', '...qdq.qq.', '...gGG....', '...ssW....', '....xW....', '....xW....', '....xW....', '....xW....', '....gG....'], 2] } },
  { id: 'gorilla_warden', name: 'Gorilla Jailer', hero: 'warden', animal: 2, idea: "The jailer in a steel gorilla helmet: a heavy brow, orange eyes and teeth like prison bars. Heavy steel arms with one huge bare fist, an orange apron and a spiked mace.", parts: {
    body: [-9, 0, ['...qqqqqqqqqqqq...', '.qqddaaqqqqaaaaqq.', 'qddddaqGggGqaaaaaq', 'qOdddaqgGGgqaaaaaq', 'qddaaqqqqqqqqaaaaq', 'qqqqqyuooooyyqqqqq', 'qddaqyuooooyyqaaaq', 'qdaaqgggGGGGyqqqqq', 'ssssqyuooooyy.....', 'ssss.qdaqqdaq.....', '.ss.qddaqqddaq....', '....qqqqqqqqqq....']],
    head: [-10, -9, ['.....qqqqqqqqqq.....', '....qddggghgGaaq....', '...qdddqGghGqaaaq...', '..qddddqqghqqaaaaq..', '..qddqqqqqqqqqqaaq..', '.qqdqWWWWqqWWWWqaqq.', 'qdqdW#uu#WW#uu#Waqaq', 'qdqdqW##qddaq##Wqaqq', '.qqddqqdd##a##qqaaq.', '..qdddqddddaaaqaaaq.', '..qddqGgggggGGGqaaq.', '..qdq#O##O#O##O#qaq.', '..qdq#O##O#O##O#qaq.', '...qdqOeOOeOOeOqaq..', '...qddqqqqqqqqqaaq..', '....qqddddaaaaqqq...']],
    weapon: [1, 0, ['...qqqq...', '..qdddaq..', '.qddddaaq.', 'OqdOddaaqO', '.qddddaaq.', '..qddaaq..', '...qqqq...', '...gGG....', '...ssW....', '....xW....', '....xW....', '....xW....', '....xW....', '....gG....'], 2] } },
  { id: 'spider_alchemist', name: 'Venom Spider', hero: 'alchemist', animal: 2, idea: "The Alchemist in a dusty violet spider helmet: his goggles glow green under two smaller eyes, with two long ivory fangs. Violet shoulder plates over his white coat, spider legs arching from his back and a flask of poison.", parts: {
    body: [-14, 0, ['..MM.....MMMMMMMMMM.....MM..', '.MAAM..MMlAAMOdMAAAMM..MAAM.', 'MA..MAMllAAAMOdMAAAMMMAM..AM', 'MA...MMAAAMqOOddqMAAAMM...AM', 'M.MM..MMMMqOOxOddqMMMM..MM.M', 'M.MAAM..ssqOxLOddqdaq.MAAM.M', '.MA..M..qOxzOOOOddqq..M..AM.', '.MA.....WWWWgggGWWWW.....AM.', '.M......qOOOdqqOdddq......M.', '........qOOdq..qOddq........', '........qdaaq..qdaaq........', '........qqqqq..qqqqq........']],
    head: [-9, -8, ['...MMMMMMMMMMMM...', '..MAllAAAAAAAAAM..', '.MAllAAhggGAAAAAM.', '.MAlAnLAgGAnLAAAM.', 'MAAAALKAAAALKAAAAM', 'MGGAAAAAAAAAAAAGGM', 'MGgGGAAAAAAAAGGgGM', 'MGLLLGGAAAAGGLLLGM', 'MGLOLLLGggGLLLOLGM', '.MGLLLLLGGLLLLLGM.', '.MAGGGGGAAGGGGGAM.', '..MA##########AM..', '..MMke######ewMM..', '...MkeO####OwkM...', '....keO....Owk....', '....kk......kk....']],
    weapon: [2, 2, ['...GG...', '..ssG...', '..qdaq..', '.GghggG.', '.qnLLKq.', 'qOnLLLKq', 'qnLLLLKq', 'qnLLLKNq', '.qLLKNq.', '..qqqq..'], 1] } },
  { id: 'centipede_alchemist', name: 'Centipede Brewer', hero: 'alchemist', animal: 2, idea: "The Alchemist in a red plated centipede helmet: long feelers, his own blue goggles in a gold frame and huge ivory pincers. Red segment plates down the front of his long white coat and a flask of poison.", parts: {
    body: [-8, 0, ['...rrrrrrrrrr...', '.rrzZzzzDDDDDrr.', 'grzzrrrrrrrrDDrg', '.rrrzZzzDDDDrrr.', 'gOOrrrrrrrrrdda.', '.OOqzZzzDDDqddq.', '.ssqrrrrrrrqqqq.', '..qOWWgggGWWdq..', '.qOOOzzzDDDdddq.', '.qOOOqrrrrqdddq.', '.qOOqqdadaqqddq.', '.qqqq.qqqq.qqqq.']],
    head: [-9, -9, ['z................D', '.z..............D.', '..z.rrrrrrrrrr.D..', '...rzZzzzDDDDDr...', '..rzZzzzzDDDDDDr..', '..rrrrrrrrrrrrrr..', '.rzZzzzzzDDDDDDDr.', '.rGGzzzzzDDDDDGGr.', '.rGmGGGzzDDGGGmGr.', '.rGmOmmGGGGmmOmGr.', '.rzGmmmmGGmmmmGDr.', 'k.rzGGGGrrGGGGDr.k', 'kerrzzzrrrrDDDrrwk', 'keerr########rrwwk', '.keeerrrrrrrrwwwk.', '..kkeeO....Owwkk..', '....kk......kk....']],
    weapon: [2, 2, ['...GG...', '..ssG...', '..qdaq..', '.GghggG.', '.qnLLKq.', 'qOnLLLKq', 'qnLLLLKq', 'qnLLLKNq', '.qLLKNq.', '..qqqq..'], 1] } },
  // ANIMAL SET (user, 2026-12-28: 'so have animal theme skin, i wanna see for everyone'): one animal per hero, waiting for a yes. The Cleric's
  // and the Alchemist's animals are moth_cleric and octopus_alchemist below; lion_knight and fox_rogue are older ones.
  { id: 'turtle_knight', name: 'Shellguard', hero: 'knight', animal: true, idea: 'An old green turtle in a steel helmet with a red crest. His own shell is on his back, and a second shell is his shield.', parts: {
    body: [-7, 0, ['..xxxxxxxxxx..', '.xcqddqqaaqcx.', 'xcqdddqqaaaqcx', 'xcqqeeeewwqqcx', 'xcLKeekwwwNNcx', 'xcNKeekewwNNcx', '.xrzzzggDDDrx.', '.xceeekwwwkcx.', '..xKKNxxKNNx..', '...NLKN.NKKN..', '...NNNN.NNNN..']],
    head: [-8, -9, ['......rzzr......', '.....rzZzDr.....', '....qqrzDrqq....', '..qqddrzDraaqq..', '.qddddrzDraaaaq.', '.qdddddggaaaaaq.', '.GggggghhgGGGGG.', '.NLLLLKKKKKKKNN.', 'NLO#LLKKKKO#KKNN', 'NL##LLKKKK##KKNN', 'NLLLLLNKKNKKKKNN', 'NLNNNNNNNNNNNKNN', '.NeeeeeeeewwwwN.', '..NNeeeewwwwNN..', '....NNNNNNNN....']],
    weapon: [2, -5.5, ['...q...', '..qdq..', '.qddaq.', '.qddaq.', '.qddaq.', '.qddaq.', '.qddaq.', '.qddaq.', '.qddaq.', 'GggggGG', 'qaaxWq.', '..xW...', '...W...'], 2],
    shield: [-11, 0, ['...xxxxx...', '.xxLLKKKxx.', '.xLLNKNKKx.', 'xLLNLLLNKKx', 'xLNLLLKKNKx', 'xNNLLKKKNNx', 'xLNLKKKKNKx', 'xLLNKKKNKKx', '.xKKNNNKKx.', '.xxKNKNKxx.', '...xxxxx...']] } },
  { id: 'raccoon_rogue', name: 'Raccoon Bandit', hero: 'rogue', animal: true, idea: "A grey raccoon who was born with a thief's mask, round ears, a big striped tail, a green coat with a red scarf, and a curved knife.", parts: {
    body: [-14, 0, ['..SS................', '.SSSSq..............', 'SSSSaaq....rrrrrr...', 'qaaaaaaq..NKrzzDNN..', 'qaaSSSSq..NLKrzKNN..', '.qSSSSSq..aLKKKKNN..', '.qSSaaaaq.NLKKKKNN..', '..qaaaaaaqNWxggxWN..', '...qaSSSSSNLKKKNNN..', '....qqSSSSNKKKNNNN..', '.....qqqqq.qaS.qSS..', '...........aaq.aqq..', '...........SSS.SSS..']],
    head: [-9, -9, ['.qqq..........qqq.', 'qaaaq........qaaqq', 'qaOOaqqqqqqqqaOOaq', '.qaOaaaaqqaaaaOaq.', '.qaaaaaaqqaaaaaqq.', '.qaOOOOaqqaOOOOqq.', 'qaOSSSSOaaOSSSSOqq', 'qdSSh#SSaaSSh#SSdq', 'qdSSh#SSOOSSh#SSdq', 'qddSSSOOOOOOSSSddq', '.qddOOOO##OOOOddq.', '..qdOOOOO#OOOdaq..', '...qqdOOOOOOaqq...', '.....qqqqqqqq.....']],
    weapon: [1, -6, ['....qq', '...qOq', '..qOdq', ...rep('..qOdq', 3), '.GgggG', 'aaq...', '..xW..'], 2] } },
  { id: 'owl_mage', name: 'Owl Sage', hero: 'mage', animal: true, idea: 'An owl girl with a pink bow, long lashes, pink cheeks and huge golden eyes, a blue robe with gold trim, wings in place of arms, and a staff with a gold star.', parts: {
    body: [-7, 0, ['..BBBBBBBBBB..', '.xBbmbhhbbBBx.', 'xcxBbbhgbBBxxx', 'xccxBbbbBBBxxx', 'xcecxggGGGBxxx', 'xccxBbmbBBBxxx', '.xxBbmbbBBBBx.', '..BbmbbbbBBBB.', '.BggggggGGGGGB', '...ooo..ooo...']],
    head: [-9, -7, ['xx..............xx', 'xcxx..tt..tt..xxcx', '.xccxxtttftttxccx.', '.xcccxftxxftxcccx.', '..xccccchhccccxx..', '.xeeeeecggceeeexx.', 'xeegggeeccegggeewx', 'xeg#O#geccg#O#gewx', 'xeg###geuug###gewx', 'xeg###geuog###gewx', 'xeegggeeoocgggeewx', '.xettteeooetttwwx.', '.xceceecceecewcwx.', '..xxcceccecccxxx..', '....xxxxxxxxxx....']],
    weapon: [1, 1, ['....h....', '...hhg...', '.hhhOggG.', '..hhggG..', '..hG.GG..', '....xW...', '..xccW...', ...rep('....xW...', 6)], 3] } },
  { id: 'shark_berserker', name: 'Shark Raider', hero: 'berserker', animal: true, idea: 'A blue shark with a tall fin and a mouth full of teeth, a white belly, a red loincloth, and a wooden club set with shark teeth.', parts: {
    body: [-8, 0, ['...BBBBBBBBBB...', '..BmbOOOOdbBB...', '.BmbOOOOOddbBB..', 'BmbbOOxOOdddBbB.', 'BmBbOOOxOOddBBB.', 'BB.WxxggxxxWBB..', '...rzzrzzDDr....', '...rzDrzzrDr....', '...BbB..BbBB....', '..BmbB..BbBB....', '..BBBB..BBBB....']],
    head: [-9, -9, ['.......BB.........', '......BmbB........', '......BmbbB.......', '.....BmbbbBB......', '....BmmbbbbBBB....', '..BBmmmbbbbbbBBB..', '.BmmmmmbbbbbbbBBB.', 'BmmO#mbbbbbbO#bbBB', 'Bmm##mbbbbbb##bbBB', 'BmbbbbbbbbbbbbbbBB', 'BOOOOOOOOOOOOOddBB', 'BORORORORORORORdBB', 'BORRRRRRRRRRRRRdBB', '.BOROROROROROROdB.', '..BOOOOOOOOOddBB..', '....BBBBBBBBBB....']],
    weapon: [2, -4.5, ['..WWWW...', '.OxccxO..', 'WWxcxxWW.', '.OxccxO..', 'WWxcxxWW.', '.OxccxO..', '.WxcxxW..', '..WxxW...', '...xW....', '..bbW....', '...xW....', '...gG....'], 3] } },
  { id: 'hare_archer', name: 'Hare Ranger', hero: 'archer', animal: true, idea: 'A cream hare with long pink ears and two front teeth, a green coat, a red scarf, big feet, and an orange bow with green tips.', parts: {
    body: [-5, 0, ['..NNNNNN..', '.NLKzzKNN.', 'NLKrzDKNNN', 'NLKKKKKNNN', 'eNKKKKNNNN', '.WxxggxWW.', '.NLKKKNNN.', '.NLK..NNN.', '.keek.kwk.', 'kkkkk.kkkk']],
    head: [-8, -9, ['..kk......kk....', '.keek....keek...', '.ketk....ketwk..', '.ketk....ketwk..', '.ketk....ketwk..', '.ketwk..ketwwk..', '.kettk..kettwk..', '..keekkkkeewk...', '..keeeeeeewwwk..', '.keeeeeeeeewwwk.', '.keeO#eeeeO#wwk.', '.kee##eeee##wwk.', '.kteeeeffeeetwk.', '.keeeee##eeewwk.', '..keeeOOOOewwk..', '...kkeeeewwkk...', '.....kkkkkk.....']],
    weapon: [2, 0.5, BOW(['..KN...', '.oguN..', '..d.uo.', '..d.uo.', '..d..uo', '..d..uo', '..d..uo'], 'eedeeo.'), 2] } },
  { id: 'tiger_samurai', name: 'White Tiger', hero: 'samurai', animal: true, idea: 'A white tiger with grey stripes, round pink ears and blue eyes, red and gold plate armour, white paws, and a broad heavy sword.', parts: {
    body: [-5, 0, ['rrrrrrrrrr', 'rzzDrrzDDr', 'rzzzggDDDr', 'OgGgGgGgGG', '.rzzzDDDr.', '.WxxggxxW.', '.rzDrrzDr.', '.rzDrrzDr.', '.OOq..Odq.', 'aOOa..aOda']],
    head: [-9, -8, ['.aa............aa.', 'aOOa..........aOda', 'aOtOaaaaaaaaaaOtda', 'aOttOOOqOOqOddttda', '.aOOOOOqqqqOOddda.', '.aOOOOOOqqOOOddda.', 'aqqOOOOOOOOOOddqqa', 'aOOm##OOOO##mOddda', 'aqqOm#OOOO#mOddqqa', 'aOOOOOOffOOOOOddda', 'aqOOOO#OO#OOOOddqa', '.aOOOOO##OOOOddda.', '..aaOOOOOOOOddaa..', '....aaaaaaaaaa....']],
    weapon: [3, -4, ['.....qqq', '....qOOq', '....qOdq', '...qOOdq', ...rep('...qOdaq', 7), '.GggggGG', '...rz...', '.OOr....', '...rz...', '...g....'], 1] } },
  { id: 'bat_necromage', name: 'Blood Bat', hero: 'necromancer', animal: true, idea: 'A bat with huge pink ears, red eyes and two fangs, wide dark red wings, a ragged purple robe, and a staff with a red orb between two small wings.', parts: {
    body: [-15, 0, ['MM..........................MM', 'MzMM......................MMzM', 'MzDDMM..................MMDDzM', 'MzDDMDMM..............MMDMDDzM', 'MzDDMDDDMM..........MMDDDMDDzM', 'MzDDMDDDMD..PPPPPP..DMDDDMDDzM', 'MzDDMDDDMD.PlppppPP.DMDDDMDDzM', 'MzDMDDDDMDPlppzzppPPDMDDDDMDzM', 'MDDMDDDMDDAplpzDpPPPDDMDDDMDDM', 'MDMMDDDMDD.GgggggGG.DDMDDDMMDM', 'MM.MDDMMDD.PlpppPPP.DDMMDDM.MM', 'M..MDMM.MD.PlpppPPP.DM.MMDM..M', '...MM...MMPlppPppPPPMM...MM...', '..........PlpPpppPpP..........', '..........PP.PPP.PPP..........']],
    head: [-9, -8, ['M................M', 'MM..............MM', 'MAM............MAM', 'MAfM..........MfMM', 'MAffM.MMMMMM.MffMM', 'MAffUMAAAAAMMUffMM', '.MAfUAAAAAAAMUfMM.', '.MMAAAAAAAAAAMMMM.', '..MAAAAAAAAAMMMM..', '..MAzzAAAAzzMMMM..', '..MAz#AAAA#zMMMM..', '..MAAAAUUAAAMMMM..', '..MAARRRRRRRAMMM..', '..MAARORRRORAMMM..', '...MMAAAAAMMMMM...', '.....MMMMMMMM.....']],
    weapon: [1, 1, ['M.......M', 'MM.rrr.MM', 'MDrzZzrDM', 'MDrzzDrDM', 'M.rDDDr.M', '...rrr...', '....xW...', '....xW...', '...AAW...', '....xW...', '....xW...', '....xW...', '....xW...', '....xW...', '....xW...'], 2] } },
  { id: 'elephant_warden', name: 'Elephant Keeper', hero: 'warden', animal: true, idea: 'A big grey elephant with wide pink ears, a long trunk and white tusks, a red and gold cloth on his head, a red vest, and a heavy golden hook.', parts: {
    body: [-7, 0, ['..qqqqqqqqqq..', '.qddrggggraaq.', 'qddrzzggDDraaq', 'qdqrzzggDDrqaq', 'ddqrzzggDDrqqq', '.qGggghhggGGq.', '.qddddqaaaaaq.', '.qddaq.qaaaq..', '.qddaq.qaaaq..', '.qOdOq.qdOdq..']],
    head: [-12, -7, ['.......qqqqqqqqqq.......', '......qrzzzzzzDDDq......', '.qqq.qdrzzghgzDDraq.qqq.', 'qddaqqddrzgggDDraaqqaaqq', 'qdttaqdddrzgDraaaaqattaq', 'qdttaqddddrrraaaaaqattaq', 'qdttaqdO##dddaO##aqattaq', 'qdttaqdd##dddaa##aqattaq', 'qdtaaqdddddddaaaaaqaataq', '.qdaaqdddqdddaqaaaqaaaq.', '..qqqqddOOqddaqOOaqqqq..', '......qOOOqddaqOOOq.....', '......OO.qddaq.OO.......', '.........qaqaq..........', '.........qddaq..........', '..........qqq...........']],
    weapon: [1, 0, ['....GG....', '...GhgG...', '...GhgG...', '...GhgGGG.', '...GhggggG', '...GhgGGgG', '...GhgG.GG', '...GGGG.G.', '...ddW....', '....xW....', '....xW....', '....xW....', '....xW....', '....gG....'], 3] } },
  // FOR SALE, SET 2 (2026-12-28, waiting for a yes): brand new characters, like the fox and the mushroom.
  { id: 'moth_cleric', animal: true, name: 'Moon Moth', hero: 'cleric', idea: 'A white fluffy moth with big shiny eyes, feathery antennae and a gold moon on the forehead, wide purple wings with golden moon spots, and a crescent moon staff.', parts: {
    body: [-14, 0, ['PPP......................PPP', 'PllPP..................PPllP', 'PlllpPP..............PPplllP', 'PplllppP............PpplllpP', '.PlhhlppP..........PpplhhlP.', '.PlhOhlpp..........pplhOhlP.', '.PplhhlpP..aaaaaa..PplhhlpP.', '..PpllppP.aOOOOOda.PppllpP..', '..PPpppPPaOdOOdOddaPPpppPP..', '.PplllpP.saOOOOddaa.PplllpP.', '.PlhhlpP..PlhhhhpP..PplhhlP.', '.PllhlpP..aOOOOdda..PplhllP.', '..PpllP...aOOOOdda...PllpP..', '..PPpP...aOOOOOddda...PpPP..', '...PP....PlpPlpPlpP....PP...', '..........PPPPPPPP..........']],
    head: [-9, -8, ['.k..............k.', 'kek.k........k.kek', '.keekk......kkeek.', 'kekeek......keekek', '.kkeeek....keeekk.', '....kkeaaaaekk....', '....aaOOOOOdaa....', '...aOOOOOOOOdda...', '..aOOOOhhOOOOdda..', '..aOOOOOhhOOOdda..', '..aO###OOO###dda..', '..aO#l#OOO#l#dda..', '..aO###OOO###dda..', '..aOtOOOOOOtddda..', '...aOOOOOOOddda...', '..aOaOdOaOdOadda..', '...aa.aa.aa.aa....']],
    weapon: [1, 1, ['...GGGG..', '..GhhG...', '.GhgG....', '.GhG..l..', '.GhG.lOl.', '.GhgG.l.G', '..GhggggG', '...GGGGG.', '....cW...', '...ssW...', ...rep('....cW...', 6)], 2] } },
  { id: 'diver_warden', name: 'Deep Diver', hero: 'warden', idea: 'A huge round brass diving helmet full of water with two eyes looking out of the window, a navy diving suit with brass chest plate and boots, and a heavy two-sided ship hook.', parts: {
    body: [-7, 0, ['..BBBBBBBBBB..', '.BbmbxggxbbBB.', 'BbmbbgggGbbBBB', 'BmbBbbbbBBbBBB', 'ssBWxxggxxWBBB', '.BbbbbbbBBBB..', '..BbbbBbbBBB..', '..BbbB..bbBB..', '.xgggG..xggGG.', '.xxxxx..xxxxx.']],
    head: [-9, -8, ['......xxxxxx......', '....xxhhggggxx....', '...xhhhggggggGx...', '..xhhgyyyyyygGGx..', '..xhgyviivvvyGGx..', 'xxxgyvivvvvvTyGxxx', 'xhxgyvv#vvv#vyGxgx', 'xhxgyvv#vvv#vyGxgx', 'xxxgyvvvvvvvTyGxxx', '..xggyvvvvvTyGGx..', '..xggGyyyyyyGGGx..', '...xggGGGGGGGGx...', '..xgxgxgxgxgxgxx..', '...yyyyyyyyyyyy...']],
    weapon: [1, 0, ['....qq....', '...qddq...', '.qqqdaqqq.', 'qdddddaaaq', 'qdqqdaqqaq', 'qaq.da.qaq', 'dq..da..qa', 'q...cW...q', '...ssa....', '....cW....', ...rep('....da....', 3), '....qq....'], 3] } },
  { id: 'troll_berserker', name: 'Bridge Troll', hero: 'berserker', idea: "A big grey-blue troll from under the bridge: a mop of moss for hair, angry yellow eyes, a fat nose and two tusks. Bare chest, a moss kilt, rope around his wrists and a tree for a club.", parts: {
    body: [-9, 0, ['...TTTTTTTTTTTT...', '.TTivvvvvvvvvvvTT.', 'TivvvTvvvvvvTvvvvT', 'TivvTivvTTvvvTvvvT', 'TvvT.TivvvvvT.TvvT', 'WccWTivvvvvvvTWxxW', 'TivTWWWWWWWWWWTTTT', 'TvvTLKKLKKLKKKTTT.', '.TTNLKKLKKLKKKN...', '...NKKNKKNKKNKN...', '...TivT....TvvT...', '..TTTTT....TTTTT..']],
    head: [-10, -9, ['.....N.NN..NN.N.....', '...NNKNLKNNLKNKNN...', '..NKLKKLKKKKLKKKKN..', '.NKKLKNKKNKKNKKNKKN.', '.NKNTTTTTTTTTTTTNKN.', 'T.NTiivvvvvvvvvvTN.T', 'TTTivTTTvvvvTTTvvTTT', 'TvTiv#hhTvvThh#vvTvT', '.TTivv##vTTv##vvvTT.', '..TivvvTivvvTvvvvT..', '..TivvTivvvvvTvvvT..', '..TvvvTTTTTTTTvvvT..', '..TOe##########OwT..', '..keOvvvvvvvvvvOwk..', '...kkTTTTTTTTTTkk...']],
    weapon: [1, -4.5, ['....WWWW...', '...WcxxxW..', '...WcxWxWL.', '...WcxxxWLK', '...WcxxxWK.', '...WccxWW..', '....WcxW...', '....WcxW...', '.....cW....', '.....cW....', '....vvW....', '.....cW....', '.....cW....', '.....WW....'], 3] } },
  { id: 'scarecrow_archer', name: 'Scarecrow', hero: 'archer', idea: "A scarecrow that climbed off his pole: a bent straw hat with a red band, a sackcloth face with one button eye, one crossed eye and a stitched mouth. A patched blue coat with straw poking out, and a long bow.", parts: {
    body: [-8, 0, ['..BBBBBBBBBBBB..', '.BmbbbBghBbbbbB.', 'BmbbbbBhgBbbbbbB', 'BmbBbbbBBbbbBbbB', 'BbbBmzzbbbbbBbbB', '.BBBmzDbbbbbBBBB', '.ghgBbbbbbbBB...', '..g.WWggGGWW....', '...BmbbBbbuuB...', '...BmbbBbbuoB...', '...BBBB..BBBB...', '..ghghg..ghghg..']],
    head: [-11, -10, ['.......GGGGGG.........', '......GhggGgG.........', '......GhgggggG........', '.....GhgggggggG.......', '.....zzzzzzDDDDD......', '..GGGhggggggggggGGGG..', 'GhhgggggggGgGgggggggGG', '.GGGGGGGGGGGGGGGGGGGG.', '..h.keeeeeeewwwwwk.g..', '..hgke#e#eeew###wkgg..', '..ghkee#eeeew#O#wkg...', '.h.gke#e#eeew###wkg.g.', '....keeeeeewwwwwwk....', '....ke#e#e#e#w#w#k....', '....k############k....', '....ke#e#e#e#w#w#k....', '.....gkkkkkkkkkkg.....', '....g.h.g...g..h.g....']],
    weapon: [2, 0.5, BOW(['..WW....', '.WccW...', '..dxcW..', '..d.xcW.', '..d..xcW', '..d..xcW', '..d..xcW'], 'ggdggcxW'), 2] } },
  { id: 'oni_ronin', name: 'Oni Ronin', hero: 'samurai', idea: "A demon out of the old stories: a red oni mask with gold horns, burning eyes and fangs, and a wild white mane. An open blue robe with gold beads, a white rope belt and his long katana.", parts: {
    body: [-8, 0, ['...BBBBBBBBBB...', '.BBmbbOeeObbbBB.', 'BmbbbbOzDObbbbbB', 'BmbbbbbOObbbbbbB', 'BmbbgbbOObbgbbbB', 'BbbBbgbggbgbBBBB', '.zzBOOOOOOddB...', '...BbbOOddbbB...', '..BmbbbBBbbbbB..', '..BmbbbBBbbbbB..', '..BBBBBBBBBBBB..', '..WxxW....WxxW..']],
    head: [-10, -9, ['...g............g...', '...gg..........gG...', '...OggO.OOO.OOgGO...', '..OOhgOOOdOOdgGddO..', '.OOOOOOdOOdOOOdddda.', '.OOdOrrrrrrrrrrOdda.', 'OOdOrZzzzzDDDDDrOdda', 'OOdrzWWzzzDDDWWDrdda', '.OdrzhhWWzDWWhhDrda.', 'OOdrz#h#zzDD#h#Drdda', 'OdOrZzzzrrrrDDDDrOda', '.OdrzO########ODrda.', 'OOdrzOO#O#O#O#ODrdda', '.OO.rzzzzzDDDDDr.da.', '..O..rrrrrrrrrr..a..']],
    weapon: [3, -4, ['.....qq', '....qOq', '...qOOq', '...qOdq', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', '..qOdq.', 'GggggG.', '..or...', '.zzo...', '..or...', '..r....'], 1] } },
  { id: 'snow_cleric', name: 'Snow Queen', hero: 'cleric', idea: "The priestess as the Snow Queen: a tall crown of ice with a blue stone, long pale blue hair, her big lashes and pink cheeks. A white fur collar, a gown of ice blue with a long cape and a snowflake staff.", parts: {
    body: [-9, 0, ['...OObbbbbbBBOd...', '..OOdOmbbbbBOdOd..', '.OOdOObmBBbbOdOOd.', '.bmOObiimbvvbOdbB.', 'bmmbbiimmbvvbbbbBB', 'bmb.iimmbBbvvbbbb.', 'bbssiivvvvvvvbB...', 'bmb.iiimmbbvvbbB..', 'bb.iiimmmbbbvvbbB.', 'b.iiimimmbbmbvvbB.', '..vvvvvvvvvvvvvv..']],
    head: [-9, -9, ['........iv........', '...i...iOvv...v...', '...iv..iOvv..iv...', '...iOv.iOvv.iOv...', '...iOOvimbvvOvv...', '...vvvvvbBvvvvv...', '..OOOOOOiiiiiiii..', '.OOOiiiissssiiiiv.', '.OOisssssssssiiv..', '.OOis##sss##siiv..', '.OOiss#sss#ssiiv..', '.OOisttsssttsiiv..', '.OOiisssssssiiiv..', '.OOiiissssiiiiv...', '..OOii.....iiiv...', '..OOi.......iiv...']],
    weapon: [1, 1, ['....i...', '..i.O.v.', '...iOv..', '.iiOOOvv', '...iOv..', '..i.v.v.', '....v...', '....gG..', '....mB..', '...ssB..', '....mB..', '....mB..', '....mB..', '....mB..', '....mB..', '....mB..'], 4] } },
  { id: 'hatter_alchemist', name: 'Mad Hatter', hero: 'alchemist', idea: "The Alchemist as the Mad Hatter: a very tall green hat with a playing card in the band, wild orange hair and his goggles glowing green. A rose tailcoat with a big gold bow tie, and a teapot dripping poison.", parts: {
    body: [-8, 0, ['...UUUUUUUUUU...', '..UffggUUggUUU..', '.UfffghGGgGfUUU.', '.UffUOgOdGdUfUU.', '.UffUOOgGddUfUU.', '.OOfUOOOdddUddU.', '.ssUfUOOddUfUUU.', '..UffUWWWWUffU..', '.UffUOOdqOddUfU.', '.UfU.OOdqOd.UfU.', '.UU..qdaqda..UU.', '....WWWWWWWW....']],
    head: [-9, -12, ['.NNNNNNNNNNNNNNNN.', '.NLLKKKKKKKKKKKKN.', '..NLKKKKKKKKKKKN..', '..NLKKKKKKKKOOOO..', '..NLKKKKKKKKOzOO..', '...NLKKKKKKKOOzO..', '...ffffffUUUOOOO..', '...ffffffUUUUUU...', 'NNNNNNNNNNNNNNNNNN', 'NLLKKKKKKKKKKKKKKN', '.NNNNNNNNNNNNNNNN.', '.uuGgggGGGgggGGoo.', 'uuoGLOLLGGLOLLGooy', 'uuuGLLLLGGLLLLGuoy', 'uoosGGGGssGGGGCooy', '.uossssssssssCCoy.', '..ossssss###CCCo..', '....sssssCCCCC....']],
    weapon: [2, 2, ['...ss.....', '..gGG.....', '..g..G....', '...ff..aaL', '.dOOdd.daL', 'dOOOddaa..', 'dOfOfda..K', 'dOfffda...', '.dOfdda...', '..qqqq....'], 1] } },
  { id: 'octopus_alchemist', animal: true, name: 'Octo Brewer', hero: 'alchemist', idea: 'A pink octopus with big yellow eyes, a beard of curling tentacles and a small purple top hat, a purple coat with gold buttons, and a round bottle of blue ink.', parts: {
    body: [-5, 0, ['..PPPPPP..', '.PlOOOppP.', 'PlpOgOpppP', 'tPpOOOppPP', '.PlpgppPP.', '.PlpgppPP.', '.PlppppPP.', '.PlP..PpP.', '.UtU..UtU.', 'UttU..UttU']],
    head: [-9, -6, ['......PPPPPP......', '......PllppP......', '......PlpppP......', '......GggggG......', '....PPPPPPPPPP....', '...UUttttttffUU...', '..UtttOtttttfffU..', '.UttOOttttttttffU.', '.UttOttfttttftffU.', '.UtttttttttttfffU.', '.UthhhtttthhhfffU.', '.Uth##tttth##fffU.', '.UthhhtttthhhfffU.', '.UtttttttttttfffU.', '..UttttUUtttfffU..', '.UtfUttfUtffUtfU..', 'UtfUUtfUUtfUUtfU..', 'UtU.UtfU.UtfU.UtU.', '.U..UtU...UtU..U..', '.....U.....U......']],
    weapon: [2, 2, ['...GG...', '..ttG...', '..adaq..', '..adaq..', '.aOBbBq.', 'aOBbBBBq', 'aBbmbBBq', 'aBBbBBBq', '.aBBBBq.', '..qqqq..'], 1] } },
];

export const skins = SKINS.map((s) => {
  const base = heroes.find((h) => h.id === s.hero).parts, parts = {};
  for (const n of Object.keys(base)) { try { parts[n] = part(base[n], ...s.parts[n]); } catch (e) { throw new Error(`${s.id} ${n}: ${e.message}`); } }
  return { id: s.id, name: s.name, picked: !!s.picked, kept: !!s.kept, animal: +(s.animal || 0), hero: s.hero, idea: s.idea, parts };
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = root + 'src/data/shop.json', shop = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const s of skins.filter((k) => k.picked)) {
    const look = shop.looks.find((l) => l.id === s.id);
    if (!look && s.id.startsWith('free_')) { shop.looks.splice(shop.looks.filter((l) => l.free).length, 0, { id: s.id, name: s.name, hero: s.hero, free: true, parts: s.parts }); continue; } // free ones stand first
    if (!look) { console.log('not in shop.json yet:', s.id); continue; }
    look.parts = s.parts;
    console.log('drawn into shop.json:', s.id);
  }
  // One look per line, so shop.json stays easy to read.
  const text = fs.readFileSync(file, 'utf8'), from = text.indexOf('  "looks": ['), to = text.indexOf('\n  ],', from);
  fs.writeFileSync(file, text.slice(0, from) + '  "looks": [\n' + shop.looks.map((l) => '    ' + JSON.stringify(l)).join(',\n') + text.slice(to));
}
