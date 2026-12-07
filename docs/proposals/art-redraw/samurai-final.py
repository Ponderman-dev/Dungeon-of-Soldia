# ART REDRAW: SAMURAI final = BLUE RONIN: hat pulled low with one glinting eye (C) + the blue hat ribbon (E), longer
# katana, and he HOLDS it now (user: 'he doesn't seem to hold the katana'): his sleeve reaches out and a FIST is drawn
# on the handle (the fist is part of the weapon picture, so it stays on the sword when the sword swings).
import sys
from heroes import hero
from knights2 import sheet
sb = __import__('samurai-blue')

HELD = ['.' + r for r in sb.LONG[:13]] + ['ff..', '.p..']          # blade + guard, then the fist, then the pommel
HEAD = ['.....tt.....', '...BBBBBB...', '.tttttttttu.', 'tttttttttttu', '.kkkkkkkkkk.', '.kkkkkkkwkk.'] + sb.SCARF
BODY = ['BBBBBBNB', 'BBBBBBNB', 'fBBBBBNB', '.wwwwwl.', '.BBBBBN.', '.BBBBBN.', '.BB..BN.', '.tt..tu.']  # right arm = sleeve
SAMURAI = hero(HEAD, BODY, HELD, (1, 13), hand=(5.5, -6.5))

if __name__ == '__main__':
    sheet(sys.argv[1], {'Before': ('C, sword floating', sb.K['C Hidden eyes'][1]), 'After': ('C + ribbon, fist on the handle', SAMURAI)},
          'BLUE RONIN: holding the katana', 'samurai-final-parts.json')
