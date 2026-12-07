# ART REDRAW: the FINAL picks, one hero at a time (user goes 'one by one'). Run it to rewrite final-parts.json
# (game format, ready to apply later) and final.png. Nothing in src/data is touched.
#   python3 docs/proposals/art-redraw/final.py
# USER TASTE so far (knight round): wants MANY very different options per hero, each with its own colours; no cross
# emblems; a shield must read apart from the body (own part, own outline, other colour); flat colour, no
# 'unnecessary detail' (the chainmail ring pattern was dropped for one flat tone).
import json, os
from knights2 import sheet

FINAL = {}
# KNIGHT = 'Sun Knight': slitted helm + red feather, flat dark red shirt, gold belt, sword, red kite shield (own part).
FINAL['knight'] = ('picked', __import__('sun-mail').K['C Flat dark red'][1])
# BERSERKER = bear-head hood + iron muzzle, wide bare body, red wraps, iron boots, flail (mix B).
FINAL['berserker'] = ('picked', __import__('berserker-bear').K['B Bear + flail'][1])

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    sheet(os.path.join(here, 'final.png'), FINAL, 'FINAL PICKS so far', 'final-parts.json')
