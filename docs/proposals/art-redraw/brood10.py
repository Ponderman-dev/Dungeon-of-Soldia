# BROOD MOTHER with shaded legs (user: 'can we put some shading to broodmothers legs?'): the hand-drawn body from
# early-bosses.py; every leg gets a lit top edge (Y) with a softer step (V) under it, the rest stays deep purple.
import sys, importlib
from bosses1 import big_sheet
eb = importlib.import_module('early-bosses')

S = {'THE BROOD MOTHER': ('legs now shaded: light on the top and outer edge', eb.brood())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood10.png', S, 'BROOD MOTHER: shaded legs', 'brood10-parts.json', Z=8, per=1, CW=600, RH=420)
