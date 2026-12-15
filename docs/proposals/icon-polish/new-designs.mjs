// NEW drawings for the icons the user marked NEW on the review page (session 72). PROPOSALS, not in the game yet.
// The ones the user OK'd go into the game through `PICKED` in merge-into-maps.mjs.
// Each drawing = the body WITHOUT its outline, in `polishPalette` letters; the outline ('o') is added by rule.
// Run: node docs/proposals/icon-polish/new-designs.mjs <trial.json> [letters.json]
//   trial.json  -> for `make-icon-batch.mjs --new`;  letters.json -> 16x16 letter maps (to paste into `polished` once picked)
import fs from 'node:fs';
const style = JSON.parse(fs.readFileSync(new URL('../../../scripts/art/item-icon-maps.json', import.meta.url), 'utf8'));
export const NEW = {
  emergency_buckler: ['....aaaa....', '..aaggggaf..', '.aguggggugf.', '.aguggggugf.', 'aggugaaguggf', 'agguadafuggf', 'agguaaffuggf', 'aggugffguggf', '.aguggggugf.', '.aguggggugf.', '..afggggff..', '....ffff....'],
  excalibur: ['.eee......da', 'e...e....daf', 'e.e.e...daf.', '..c....daf..', '..cc..daf.e.', 'e..ccdaf...e', 'e...ccv..e.e', '.e..gccc..e.', '...gg..cc..e', '..gg....cc.e', '.gg.......e.', 'cc...eeeee..'],
  executioners_axe: ['.dda.....gu.', 'daaaa....gu.', 'daaaaaa..gu.', 'kaaaaaaaaguf', 'kkaaaaaaaguf', 'kkkaaaa..gu.', 'kkkka....gu.', '.kkk.....gu.', '.nk......gu.', '..n......gu.', '.........gu.', '..k......gu.'],
  feather_boots: ['.....gggg...', 'd....grrg...', 'dd...grrg...', 'ddd..grrg...', 'adddigrrg...', 'daadddrrg...', '.ddaaddrgg..', '..ddaagrrrg.', '.....grrrrrg', '.....grrrrrg', '.....ggggggg', '.....uuuuuuu'],
  gargoyle_idol: ['...f....f...', 'f..ffjjff..f', 'ff.jjjjjj.ff', 'fffjbjjbjfff', 'fjfjjjjjjfjf', 'fj.jajjaj.jf', 'f...jjjj...f', '...jjjjjj...', '...jfjjfj...', '..aaaaaaaa..', '.ffffffffff.', '.hhhhhhhhhh.'],
  life_crystal: ['....88....', '...88mQ...', '..88mmQQ..', '.8dmmmmQQ.', '8mdmmmmmQQ', '8mmkmmkmQQ', '8mmkkkkmQQ', '.mmmkkmQQ.', '.mmmmmmQQ.', '..mmmmQQ..', '...mmQQ...', '....mQ....'],
  provokers_horn: ['.........pp.', '.b......puup', '...b...Gpuup', '.b....cGGpp.', '.....ccGGr..', '....cGGGr...', '...GGGGr....', '..GGccr.....', '..Gccr......', '.GGr........', '.Gr.........', 'Gr..........'],
  quick_gloves: ['....rrrr..', '..rrrgrrrr', '..rgrgrgrr', '..rgrgrgrr', 'r.rrrrrrrr', 'rrrrrrzzrr', 'rrrrrzzrrr', '.rrrrzzzrr', '..rrrrzrrr', '..bbbbbbbb', '..bccccccb', '..bbbbbbbb'],
  second_wind_flask: ['...gggg...', '...uggu...', '...a99a...', '...a99a...', '..aa99aa..', '.a999999a.', 'a9eeeeee9a', 'aedddeeeea', 'aeeeedeeya', 'aeedddeyya', '.aeeeeyya.', '..aaaaaa..'],
  sharpest_blade: ['....dd.P..', '...daadd..', '...dafdddP', '...dafdd..', '...dafdP..', '...dafd...', '...dafd...', '...dafd...', 'ccccbbcccc', '....nn....', '....nn....', '....cc....'],
  shield_totem: ['.....TT.....', '....TddT....', '.....TT.....', '..HccccccH..', 'bnaaaaaaaanb', 'bnaJJJJJJfnb', 'bnaJJccJJfnb', 'bnaJJccJJfnb', 'bn.aJJJJf.nb', '.b..ffff..b.', '.....gg.....', '...ffffff...'],
  spirit_axe: ['.mm..QQ..mm.', 'm88m.QQ.m88m', 'm8d8mQQm8d8m', 'm8d88QQ88d8m', 'm8d8mQQm8d8m', 'm88m.QQ.m88m', '.mm..QQ..mm.', '.....QQ.....', '.....QQ.....', '.....QQ.....', '.....mm.....', '.....88.....'],
  sweeping_strap: ['...dddddd...', '.ddd....ddd.', 'dd........dd', '....cccc....', 'rrrrc..crrrr', 'rurrccccrrur', 'rrrrc..crrrr', '....cccc....'],
  whetstone: ['..........da', '...z.....daf', '..zPz...daf.', '...z...daf..', '......daf...', '.ffffdaffff.', 'fjjjjjjjjjjh', 'fjjjhjjjjhjh', 'fjjjjjjjjjhh', '.hhhhhhhhhh.'],
  bone_charm: ['pp........pp', 'ppp.pppp.ppp', '.pppppppppp.', '..pppppppp..', '..pooppoop..', '..pooppoop..', '..pppooppp..', '...pppppp...', '..ppoppopp..', '.ppp....ppp.', 'ppp......ppp', 'pp........pp'], // 'more boney'
  chill_band: ['...e..e...', '....dd....', '..eeddee..', '....dd....', '..yyyyyy..', '.yyeeeeyy.', 'yye....eyy', 'ye......ey', 'ye......ey', 'yye....eyy', '.yyeeeeyy.', '..yyyyyy..'], // 'the band feels squashed'
  conquerors_flag: ['c...........', 'gLLLLLLLLLLL', 'gLLcLLcLLcLL', 'gLLcccccccLL', 'gLLcbcccbcLL', 'gLLLLLLLLLLL', 'gLLLLLLLLLLL', 'gxxxxxxxxxxx', 'gxxx.xxx.xxx', 'g.x...x...x.', 'g...........', 'u...........'], // 'messy plus add details'
  echo_rune: ['.ffffffffff.', 'fjjjjjjjjjjh', 'fjeeeeeeeejh', 'fjejjjjjjejh', 'fjejjddjjejh', 'fjejjddjjejh', 'fjejjjjjjejh', 'fjeeeeeeeejh', 'fjjjjjjjjjjh', '.hhhhhhhhhh.'], // 'low contrast'
  frost_charm: ['.....99.....', '.e..eeee..e.', '..e..ee..e..', '...e.ee.e...', '.e..eeee..e.', '9eeeeddeeee9', '9eeeeddeeee9', '.e..eeee..e.', '...e.ee.e...', '..e..ee..e..', '.e..eeee..e.', '.....99.....'], // 'more snowflake'
  frozen_thunderbolt: ['.9999999999.', '9ddIIzzzIIyI', '9dIIzzzIIIyI', '9IIzzzIIIdyI', '9IIzzzzzzIyI', '9IIIIzzzIIyI', '9IIIzzzIdIyI', '9IIzzIIIdIyI', '9IzzIIIdIIyI', '.yyyyyyyyyy.'], // 'need to put ice shine'
  guardians_banner: ['c...........', 'gvvvvvvvvvvv', 'gvvaaaaaavvv', 'gvvaddaafvvv', 'gvvadaaafvvv', 'gvvaaaaffvvv', 'gvvvaaffvvvv', 'gvvvvafvvvvv', 'gNNNNNNNNNNN', 'gNNN.NNN.NNN', 'g.N...N...N.', 'u...........'], // 'messy'
  rusty_nails: ['...a....a...', '..a......a..', '.agg....gga.', 'a..gw..gg..a', '....ggwg....', '.....gg.....', '....gggg....', '...gg..gw...', '..wg....gg..', '.gg......gg.', '.g........g.', 'a..........a'], // 'messy'
  thousand_cuts: ['.....da.....', 'd....da....d', 'd....da....d', 'da...da...ad', '.d...da...a.', '.da..da..ad.', '..d..da..a..', '..da.da.ad..', '..nkkkkkkn..', '...u.uu.u...', '...u.uu.u...', '...u.uu.u...'], // 'more knives and needlelike'
};
// PROPOSALS after the user's fix notes on the full page (round 7), not in the game until OK'd (then move them into NEW + PICKED).
export const TRY = {
  bandage_roll: ['..dddd......', '.dffffd.....', 'dfddddfd....', 'dfdffdfd....', 'dfdffdfd....', 'dfddddfd....', '.dffffdddddd', '..dddddddddf'], // 'new look', then 'look like a minion' (the standing roll): a lying roll with the strip unrolling
  sharpest_blade: ['.......P..ad', '....P..P.ad.', '.....P.Pad..', '......Pdd...', 'PPPPdddddPPP', '.....addP...', '....ad.P.P..', '..cad..P..P.', '..cc...P....', '.nncc..P....', 'nc..........', 'H...........'], // katana + long shine cross, then 'more shine lines' (diagonal arms)
  hunters_badge: ['aiiaaaaaaaaa', 'ajjjjlljjjja', 'ajljjjjjjlja', 'ajllllllllja', 'ajlllkklllja', 'ajllllllllja', 'ajjjjjjjjjja', '.aaaaaaaaaa.', '..aaaaaaaa..', '...aaaaaa...', '....aaaa....', '.....aa.....'], // 'badge is imbalance': the same badge, drawn symmetric
};
export function grid16(body) {
  const w = body[0].length + 2, h = body.length + 2;
  if (body.some((r) => r.length !== w - 2) || w % 2 || h % 2 || w > 14 || h > 14) throw new Error('bad size');
  const at = (x, y) => (body[y - 1] && body[y - 1][x - 1] && body[y - 1][x - 1] !== '.' ? body[y - 1][x - 1] : null);
  const ox = (16 - w) / 2, oy = (16 - h) / 2;
  return Array.from({ length: 16 }, (_, Y) => Array.from({ length: 16 }, (_, X) => {
    const x = X - ox, y = Y - oy; if (x < 0 || y < 0 || x >= w || y >= h) return '.';
    return at(x, y) || (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1) ? 'o' : '.');
  }).join(''));
}
if (process.argv[1] && process.argv[1].endsWith('new-designs.mjs') && process.argv[2]) {
  const trial = {}, letters = {};
  for (const [id, body] of Object.entries({ ...NEW, ...TRY })) {
    let g; try { g = grid16(body); } catch (e) { throw new Error(id + ': ' + e.message); }
    letters[id] = g;
    const used = [...new Set(g.join('').replace(/\./g, ''))];
    for (const l of used) if (!style.polishPalette[l]) throw new Error(id + ': unknown letter ' + l);
    trial[id] = { palette: used.map((l) => '0x' + style.polishPalette[l]), rows: g.map((r) => [...r].map((c) => (c === '.' ? '.' : used.indexOf(c).toString(36))).join('')) };
  }
  fs.writeFileSync(process.argv[2], JSON.stringify(trial));
  if (process.argv[3]) { const { _about, ...palette } = style.polishPalette; fs.writeFileSync(process.argv[3], JSON.stringify({ palette, icons: letters })); }
  console.log(Object.keys(trial).length + ' new designs');
}
