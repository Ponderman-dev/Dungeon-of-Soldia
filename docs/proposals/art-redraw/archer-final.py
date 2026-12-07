# ART REDRAW: ARCHER final = design D WITHOUT the braid, cape in a DARKER green (user: 'go with D, remove braid and
# her cape darker green'). The cape is drawn with letter N, then N is turned into the dark green.
from knights2 import recolour
from archer import archer, HOOD

h = archer(HOOD, ['NgggggGN', 'NgggggGN', 'fgggggGf', 'NguuuuUN', 'NgggggGN', 'Nuu..uUN', '.uu..uU.', '.UU..UU.'])
h['body'] = recolour({'b': h['body']}, dict(N=0x183a24))['b']
ARCHER = h
