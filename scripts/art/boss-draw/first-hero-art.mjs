// THE FIRST HERO at 3/4 of the picked look (user: 'actually, i need the boss to scale 75% smaller'): the look of first-hero-looks.mjs SKETCH2 'big'
// TYPED AGAIN, pixel by pixel, at 41 pixels high (about 1.5x a hero), so his pixels are as big as everybody's. [x, y, rows]; his middle = x 23, soles = y 40.
export const HEAD = [14, 0, [
  '........eee........',
  '........euRe.......',
  '.......eurrRe......',
  '......eureerRe.....',
  '.....eueQQQerRe....',
  '....eureQaQerrRe...',
  '...eurreabcerrrRe..',
  '..etrreQabcQertrRe.',
  '.ertrkeQabcQektrRe.',
  '.etrrkkQdbdQkkrtRe.',
  'ertrrkyykbkyykrrtRe',
  'errrrdkkykykkdrrrRe',
  '.errrabkkkkkcdrrRe.',
  '.eerrabbkkkbcdrRRe.',
  '..errdabbkbbcderRe.',
  '...errdabkbcdrRRe..',
  '....eeeddkddeeee...']];
export const MANTLE = [8, 13, [
  '.....P.....................',
  '...P.PqP.P.................',
  '..PqPPqqPqGG...............',
  '.PpqqPpqPqwwG........eGe...',
  '.PppqqPpqPGgGeeeeeeeeGree..',
  'PpvppqPpqPGGGrrrrrrrrgrrre.',
  'PpvvppqPpqPGwGtrtrtrrGrtre.',
  'PpvvvvpqPpPGwgrtrttrgrrttte',
  '.PPPvvvvpqPGwGggrrrggGrrtre',
  '....PPPPvvPGwgGGggwgGRRRRee',
  '........PPPGwG..GGGG.eeeee.',
  '...........GwG.............',
  '...........GgG.............',
  '............G..............']];
export const TORSO = [17, 20, [
  'ddddddddddddd',
  'dbbbbbbbbbbcd',
  'dbabbbbbbbccd',
  'dbabbbbbbbccd',
  '.dbabbbbbccd.',
  '.dcbbbbbbccd.',
  '..dcbbbbccd..',
  '..NnddbddnN..',
  '.GgggwwwgggG.',
  '.GGGGgwgGGGG.',
  '..dbbdddbcd..',
  '..dbb...bcd..']];
export const LEG = {
  L: [15, 30, ['..NNNNN.', '..dbbcd.', '..dabcd.', '.ddabcd.', '..ddddd.', '..dabcd.', '..dabcd.', '..dbbcd.', '..GgggG.', '.dabbbcd', 'dddddddd']],
  R: [24, 30, ['.NNNNN..', '.dbbcd..', '.dabcd..', '.dabcdd.', '.ddddd..', '.dabcd..', '.dabcd..', '.dbbcd..', '.GgggG..', 'dabbbcd.', 'dddddddd']],
};
// an arm hanging down: gold ring, mail, forearm plates, gauntlet
export const ARM = { L: [13, 22, ['GgggG', 'NnnnN', 'NnnnN', 'dabcd', 'dabcd', 'ddddd', 'dabcd', '.ddd.', 'dabcd', 'dbdbd', '.ddd.']],
  R: [29, 22, ['GgggG', 'NnnnN', 'NnnnN', 'dabcd', 'dabcd', 'ddddd', 'dabcd', '.ddd.', 'dabcd', 'dbdbd', '.ddd.']] };
export const SWORD = [...Array.from({ length: 10 }, (_, i) => [11 - (i >> 1), 35 + i, ['dabycd']]), [6, 45, ['dabyd']], [6, 46, ['dabd']], [5, 47, ['ddd']],
  [9, 32, ['GGG..........', 'GwgGGG.......', '.GGgwwgGGG...', '....GGgwwgGG.', '........GGGGG']]];
export const RUNES = [['..t..', 't.t.t', '.ttt.', '..t..', '.t.t.', 't...t'], ['t.t.t', '.ttt.', '..t..', '.ttt.', 't...t'], ['t...t', '.t.t.', 't.t.t', '..t..', 't.t.t', '.t.t.']];
