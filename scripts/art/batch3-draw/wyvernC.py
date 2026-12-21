import json, sys
sys.path.insert(0, 'scripts/art/batch3-draw')
from kit import Layer, render, to_part, ramp
W, H = 42, 34
Y = '#ffe94d'; YW = '#fff8c0'; T = '#f4f2ea'; K = '#141018'
M = {'hide': ramp('#8aa2be'), 'dark': ramp('#5d708a'), 'belly': ramp('#c9d8e6'), 'memb': ramp('#465d80'), 'membF': ramp('#34465f'),
     'horn': ramp('#e0d6bc'), 'mane': ramp('#ffd23a')}
L = {n: Layer(W, H) for n in ['wingFar', 'tail', 'body', 'head', 'wingNear']}
# FAR WING: tall, up to the right behind the head, torn
wf = L['wingFar']
wf.poly([(22, 15), (27, 2), (31, 0), (34, 5), (32, 7), (33, 10), (30, 10), (29, 13), (25, 16)], 'membF')
wf.stroke([(22, 15), (27, 2), (31, 0)], 1.1, 0.6, 'hide')
# TAIL: long whip hanging down in an S, ending in a lightning barb
tl = L['tail']
tl.stroke([(16, 24), (12, 27), (9, 30), (11, 32), (6, 33)], 2.2, 0.8, 'hide')
tl.poly([(2, 31), (6, 31), (7, 33), (3, 33)], 'mane')
# BODY: lean, long hind legs hanging (it hovers)
b = L['body']
b.ellipse(20, 21, 7, 4.5, 'hide')
b.ellipse(21, 23, 5, 2.4, 'belly')
b.stroke([(18, 24), (15, 27), (16, 29)], 1.9, 1.3, 'hide')
b.stroke([(23, 24), (21, 28), (22, 30)], 1.6, 1.2, 'dark')
# NECK + HEAD: tall neck, narrow head with a long snout, back-swept black horns
h = L['head']
h.stroke([(24, 19), (26, 13), (28, 8)], 2.6, 2.0, 'hide')
h.stroke([(25, 20), (27, 14)], 1.2, 1.0, 'belly')
h.poly([(26, 6), (30, 4), (35, 5), (41, 8), (35, 9), (28, 10)], 'hide')
h.poly([(29, 11), (35, 11), (40, 11), (34, 13), (29, 13)], 'hide')
h.stroke([(29, 5), (26, 2), (22, 0)], 1.1, 0.5, 'horn')
for y in range(8, 19, 3): h.poly([(25 - (y - 8) * 0.25, y), (21 - (y - 8) * 0.2, y + 1), (25 - (y - 8) * 0.25, y + 2)], 'mane')   # the lightning mane
# WING NEAR: tall V up to the left, torn holes in the membrane
wn = L['wingNear']
wn.poly([(19, 18), (15, 4), (10, 0), (4, 1), (1, 5), (4, 6), (3, 10), (7, 10), (8, 15), (12, 13), (13, 18), (16, 19)], 'memb')
wn.stroke([(19, 18), (15, 4), (10, 0), (4, 1)], 1.5, 0.8, 'hide')
for tip in [(1, 5), (3, 10), (8, 15), (13, 18)]: wn.stroke([(15, 5), tip], 0.8, 0.6, 'hide')
wn.erase([(6, 7), (7, 7), (10, 11), (11, 11), (11, 12)])        # torn holes
# details
h.erase([(x, 10) for x in range(30, 40)])
for x in range(30, 40): h.dot(x, 10, K)
for x in (31, 33, 35, 37): h.dot(x, 9, T); h.dot(x + 1, 11, T)
h.dot(32, 6, Y); h.dot(33, 6, YW)
wn.line([(6, 3), (8, 5), (7, 6), (9, 8)], Y)
wf.line([(30, 4), (31, 6), (30, 7)], Y)
for x in (15, 17): b.dot(x, 30, '#e0d6bc')
for x in (21, 23): b.dot(x, 31, '#e0d6bc')
ANCH = {'wingFar': (22, 15), 'tail': (16, 24), 'body': (20, 24), 'head': (24, 19), 'wingNear': (19, 18)}
parts = {n: to_part(render(L[n], M), -W / 2, -H, ANCH[n]) for n in ['wingFar', 'tail', 'body', 'head', 'wingNear']}
json.dump({'label': 'C', 'idea': 'Tempest: lean storm-grey wyvern, torn wings raised in a tall V, crackling lightning mane, long whip tail.', 'parts': parts}, open('scripts/art/batch3-draw/wyvC.json', 'w'))
print('ok')
