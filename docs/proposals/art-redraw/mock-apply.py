# merges the picked art over a copy of the game's data (mock only). usage: mock-apply.py <repo> <game copy>
import json, sys, os
repo, dst = sys.argv[1], sys.argv[2]
A = os.path.join(repo, 'docs/proposals/art-redraw'); J = lambda n: json.load(open(os.path.join(A, n)))
BOSS = {'GRUKK': 'grukk', 'BROOD MOTHER': 'brood_mother', 'FROST WARDEN': 'frost_warden', 'RASK': 'rask', 'VESH': 'vesh',
        'MORTHUL': 'morthul', 'IGNATIUS': 'ignatius', 'SELA': 'sela', 'VHAROX': 'vharox'}
def top(parts): return round(-min(p['y'] - p['h'] / 2 for p in parts.values()))
def merge(defn, new):
    old = defn['parts']
    for k in [k for k in old if k not in new]: del old[k]
    for k, p in new.items(): old.setdefault(k, {}).update(p)
    defn['height'] = top(new)
def edit(name, fn):
    f = os.path.join(dst, 'src/data', name); d = json.load(open(f)); fn(d); json.dump(d, open(f, 'w'), indent=1)
def heroes(d):
    new = J('cohesion-parts.json')
    for h in d: merge(h, new[h['id']])
def enemies(d):
    new = J('enemies-shaded-parts.json'); new.update({BOSS[k]: v for k, v in J('bosses-final-parts.json').items()})
    for k, v in new.items(): merge(d[k], v)
    d['brood_mother'].pop('drawScale', None)
def minions(d):
    for k, v in J('minions-final-parts.json').items(): merge(d[k], v)
edit('heroes.json', heroes); edit('enemies.json', enemies); edit('minions.json', minions); print('merged')
