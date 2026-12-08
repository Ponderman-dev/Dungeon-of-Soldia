# ALL 9 MINIONS as picked by the user, on one sheet and in one file (minions-final-parts.json, keys = the ids in
# src/data/minions.json). python3 minions-final.py <out.png>
import json, os, sys
from bosses1 import big_sheet
import minions1, minions2b, minions3, minions4b, minions5, minions6, minions7c, minions8e, minions9b

pick = lambda mod, key: next(v[1] for k, v in mod.S.items() if k.startswith(key))
S = {
    # user on the cohesion sheet: 'skeleton make sure we make one design only, use the enemy design' (= the risen skeleton)
    'skeleton': ('the enemy skeleton design', json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'enemies-shaded-parts.json')))['risen_skeleton']),
    'gargoyle': ('C1 carved', pick(minions2b, 'C1')),
    'rat': ('B runner', pick(minions3, 'B')),
    'wisp': ('D ghost flame', pick(minions4b, 'D')),
    'imp': ('C big ears', pick(minions5, 'C')),
    'mimic': ('A classic', pick(minions6, 'A')),
    'spirit_knight': ('E horned, no eyes', pick(minions7c, 'ICE')),
    'phoenix': ('J2 swept-back wing', pick(minions8e, 'J2')),
    'shield_totem': ('C3 long ribbons', pick(minions9b, 'C3')),
}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions-final.png', S, 'ALL MINIONS: the picked designs', 'minions-final-parts.json', Z=6, per=5, CW=200, RH=230)
