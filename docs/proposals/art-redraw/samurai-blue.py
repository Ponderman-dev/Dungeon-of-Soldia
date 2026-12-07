# ART REDRAW: SAMURAI = BLUE RONIN (user's pick, samurai2 design 1) with a LONGER katana + 7 variations of him.
# Run:  python3 docs/proposals/art-redraw/samurai-blue.py <out.png>   Writes the sheet + samurai-blue-parts.json.
import sys
from heroes import hero
from knights2 import sheet

LONG = ['..w', '..w', '..w', '.wl', '.w.', '.w.', '.w.', '.w.', 'wl.', 'w..', 'w..', 'w..', 'oo.', 'p..', 'p..']  # 3 px longer
ron = lambda head, body: hero(head, body, LONG, (0, 13), hand=(5.5, -8))
SCARF = ['.BBBBBBBBBN.', '.BBBBBBBBBN.', '..BBBBBBBN..']
FLAT = ['.....tt.....', '...tttttt...', 'tttttttttttu', '.kkkkkkkkkk.', '.pfwkffwkFk.']
TALL = ['.....tt.....', '....tttt....', '..ttttttttu.', 'tttttttttttu', '.kkkkkkkkkk.', '.pffffffffk.', '.pfwkffwkFk.']
KIMONO = ['BBBBBBNB', 'BBBBBBNB', 'fBBBBBNf', '.wwwwwl.', '.BBBBBN.', '.BBBBBN.', '.BB..BN.', '.tt..tu.']
K = {
    'A Long katana': ('your pick, longer sword', ron(FLAT + SCARF, KIMONO)),
    'B Taller hat': ('pointed hat, a bit more face', ron(TALL + SCARF, KIMONO)),
    'C Hidden eyes': ('hat pulled low, one eye glints', ron(
        ['.....tt.....', '...tttttt...', '.tttttttttu.', 'tttttttttttu', '.kkkkkkkkkk.', '.kkkkkkkwkk.'] + SCARF, KIMONO)),
    'D Red scarf': ('red scarf with a loose tail', ron(TALL + ['.RRRRRRRRRM.', 'RRRRRRRRRRM.', 'RMMRRRRRM...'], KIMONO)),
    'E Hat ribbon': ('hat ribbon, white hem', ron(
        ['.....tt.....', '....BBBB....'] + TALL[2:] + SCARF,
        ['BBBBBBNB', 'BBBBBBNB', 'fBBBBBNf', '.wwwwwl.', '.BBBBBN.', '.wwwwwl.', '.BB..BN.', '.tt..tu.'])),
    'F Navy': ('navy, light blue scarf', ron(TALL + ['.bbbbbbbbbB.', 'bbbbbbbbbbB.', 'bBBbbbbbB...'],
        ['NNNNNNkN', 'NNNNNNkN', 'fNNNNNkf', '.wwwwwl.', '.NNNNNk.', '.NNNNNk.', '.NN..Nk.', '.tt..tu.'])),
    'G Straw cape': ('straw cape over the shoulders', ron(TALL + SCARF,
        ['tttttttu', 'tttttttu', 'ftttttuf', '.BBBBBN.', '.BBBBBN.', '.BBBBBN.', '.BB..BN.', '.tt..tu.'])),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'samurai-blue.png', K, 'BLUE RONIN: longer katana + variations', 'samurai-blue-parts.json')
