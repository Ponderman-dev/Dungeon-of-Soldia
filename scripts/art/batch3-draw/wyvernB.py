import json, sys
sys.path.insert(0, 'scripts/art/batch3-draw')
from kit import Layer, render, to_part, ramp
W, H = 48, 30
Y = '#ffe94d'; YW = '#fff8c0'; T = '#f4f2ea'; K = '#0e0a14'
M = {'hide': ramp('#3d5290'), 'dark': ramp('#2a3866'), 'belly': ramp('#7f95c4'), 'memb': ramp('#2a3a62'), 'membF': ramp('#22304f'),
     'horn': ramp('#d8cfb4'), 'plate': ramp('#46578a')}
L = {n: Layer(W, H) for n in ['wingFar', 'tail', 'body', 'head', 'wingNear']}
# FAR WING: spread up and back to the right, behind the head
wf = L['wingFar']
wf.poly([(23, 12), (27, 2), (33, 0), (39, 1), (35, 3), (35, 6), (31, 5), (29, 9), (26, 13)], 'membF')
wf.stroke([(23, 12), (27, 2), (33, 0), (39, 1)], 1.2, 0.7, 'hide')
for tip in [(35, 6), (29, 9)]: wf.stroke([(28, 3), tip], 0.8, 0.6, 'hide')
# TAIL: heavy, straight back with a blade tip
tl = L['tail']
tl.stroke([(14, 19), (9, 20), (4, 22), (1, 24)], 3.0, 1.2, 'hide')
tl.poly([(0, 21), (3, 22), (2, 27), (0, 26)], 'plate')
# BODY: big hunched chest, armour plates on the back, thick hind leg
b = L['body']
b.ellipse(20, 19, 9.5, 6, 'hide')
b.ellipse(22, 22, 7, 3, 'belly')
b.stroke([(18, 22), (17, 26), (18, 28)], 2.6, 2.0, 'hide')
b.stroke([(27, 22), (29, 25)], 1.6, 1.2, 'hide')
for x in (12, 16, 20, 24): b.poly([(x, 15), (x + 2, 10), (x + 4, 15)], 'plate')
# NECK + HEAD: low and forward, heavy jaw, crown of horns
h = L['head']
h.stroke([(26, 17), (31, 16), (34, 15)], 3.2, 2.8, 'hide')
h.poly([(32, 11), (37, 10), (46, 13), (46, 15), (38, 16), (33, 17)], 'hide')
h.poly([(34, 18), (40, 18), (45, 17), (44, 19), (37, 21), (33, 20)], 'hide')
h.stroke([(34, 12), (31, 9), (28, 8)], 1.0, 0.5, 'horn'); h.stroke([(37, 11), (35, 8), (33, 6)], 1.0, 0.5, 'horn')
# WING NEAR: spread wide to the left, ragged
wn = L['wingNear']
wn.poly([(19, 15), (14, 5), (7, 3), (0, 6), (2, 9), (1, 12), (5, 11), (6, 15), (10, 13), (12, 17), (16, 18)], 'memb')
wn.stroke([(19, 15), (14, 5), (7, 3), (0, 6)], 1.6, 0.8, 'hide')
for tip in [(1, 12), (6, 15), (12, 17)]: wn.stroke([(14, 6), tip], 0.9, 0.7, 'hide')
# details: glowing lightning veins, eyes, teeth, claws
h.erase([(x, 17) for x in range(35, 46)])
for x in range(35, 45): h.dot(x, 17, K)
for x in (36, 38, 40, 42): h.dot(x, 16, T); h.dot(x + 1, 18, T)
for x in range(36, 44, 2): h.dot(x, 17, Y)
h.dot(39, 12, Y); h.dot(40, 12, YW); h.dot(41, 13, Y)
h.line([(29, 15), (31, 14), (32, 15)], Y)
wn.line([(3, 7), (6, 9), (5, 10), (8, 12)], Y); wn.line([(10, 7), (11, 9), (10, 10), (12, 13)], Y)
wf.line([(31, 2), (32, 3), (31, 4)], '#c8a020')
b.line([(15, 18), (18, 19), (17, 20), (21, 21)], Y)
for x in (16, 18, 20): b.dot(x, 29, '#d8cfb4')
b.dot(29, 26, '#d8cfb4'); b.dot(30, 26, '#d8cfb4')
tl.line([(4, 21), (6, 22), (5, 23)], Y)
ANCH = {'wingFar': (24, 12), 'tail': (14, 19), 'body': (20, 22), 'head': (26, 17), 'wingNear': (19, 15)}
parts = {n: to_part(render(L[n], M), -W / 2, -H, ANCH[n]) for n in ['wingFar', 'tail', 'body', 'head', 'wingNear']}
json.dump({'label': 'B', 'idea': 'Thunder brute: near-black hide with glowing lightning veins, wings spread wide, head low and forward, crown of horns.', 'parts': parts}, open('scripts/art/batch3-draw/wyvB.json', 'w'))
print('ok')
