# MINIONS FOLLOW THE ENEMIES (user, on the cohesion sheet: 'make minions follows enemies'). The three minions that
# were drawn finer than the regular enemies are redrawn the ENEMY way: big head, flat colour, ONE shadow on the right.
# Same picked ideas: skeleton (green eyes, sword), gargoyle (horns, wings, red eyes), spirit knight (horned, NO eyes).
# python3 minions-cohesion.py <out.png>   Writes the before / after sheet + minions-cohesion-parts.json (all 9).
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
from pilot import PAL, part, styled, render, floor
from heroes import hero
import enemies5  # teal letters z / n / m

HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda n: json.load(open(os.path.join(HERE, n)))
OLD = J('minions-final-parts.json')
NEW = dict(OLD)

# skeleton: the enemy skeletons' build, green eye lights, a clean steel sword
_s = hero(
    ['..CCCCCCCC..', '.CCCCCCCCCc.', 'CCCCCCCCCCcc', 'CCCCCCCCCCcc', 'CCkkCCCkkCcc', 'CCkhCCCkhCcc', '.CCCCkCCCcc.',
     '..CCCCCCcc..', '..CkCkCkCc..', '..cccccccc..'],
    ['.CCCCCc.', 'CCkkkkcC', 'CcCCCCcC', '.CkkkkC.', '..CCCc..', '.CCCCCc.', '.CC..Cc.', '.CC..Cc.', '.CC..Cc.', '.cc..cc.'],
    ['.l.', '.ls', '.ls', '.ls', '.ls', '.ls', 'ooO', '.u.'], (1, 7), hand=(5.5, -8))
for _p in ('head', 'body'):  # bone's brown outline -> the cool grey the enemy skeletons have
    _a = _s[_p]['art']; _a['palette'] = ['0x%06x' % PAL['d'] if c == '0x%06x' % PAL['u'] else c for c in _a['palette']]
NEW['skeleton'] = _s

# gargoyle: stone grey, wings up, horns, red eyes, fangs
NEW['gargoyle'] = dict(body=part(styled('C', [
    'd.....s......s.....d',
    'dd....ss....sd....dd',
    'ddd...ssssssdd...ddd',
    'ddd..ssssssssdd..ddd',
    'dddd.ssRsssRsdd.dddd',
    'dddd.ssRsssRsdd.dddd',
    'dddd.ssssssssdd.dddd',
    'ddddd.swsswsdd.ddddd',
    'dddddsssssssdddddddd',
    'dd.ssssssssssddd..dd',
    'd..ssssssssssddd...d',
    '...sss.sssssd.ddd...',
    '...sss.sssssd.ddd...',
    '...sss.sssssd.ddd...',
    '..ssss.sss.dd.dddd..']), bottom=0))

# ice spirit knight: the ice knight's build in spirit teal, horned helm, a dark EMPTY visor (no eyes)
NEW['spirit_knight'] = hero(
    ['z..........z', 'zz.zzzzzz.zn', '.zzzzzzzzzn.', '.zwwzzzzzznn', '.zmmmmmmmmnn', '.zmmmmmmmmnn', '.zzzzmmzzznn',
     '.zzzzmmzzznn', '..zzzzzzznn.'],
    ['zzzzzznz', 'zzwzzznz', 'zzzzzznz', '.zzzznn.', '.mmzmmm.', '.zzzznn.', '.zz..zn.', '.zz..zn.', '.zz..zn.', '.nn..nn.'],
    ['.w.', '.wz', '.wz', '.wz', '.wz', '.wz', '.wz', '.wz', 'mmm', 'nnm', '.m.'], (1, 9), hand=(6.5, -8))
_a = NEW['spirit_knight']['weapon']['art']  # the white blade's outline: spirit teal, not purple
_a['palette'] = ['0x%06x' % PAL['m'] if c == '0x%06x' % PAL['p'] else c for c in _a['palette']]

ORDER = ['skeleton', 'gargoyle', 'spirit_knight']


def sheet(out):
    json.dump(NEW, open(os.path.join(HERE, 'minions-cohesion-parts.json'), 'w'), indent=1)
    e = {}
    for n in '12345': e.update(J('enemies%s-parts.json' % n))
    hero_k = J('cohesion-parts.json')['knight']
    rows = [('BEFORE', [OLD[k] for k in ORDER]), ('AFTER', [NEW[k] for k in ORDER]),
            ('ENEMIES + A HERO, to compare', [e['risen_skeleton'], e['golem'], e['ice_knight'], hero_k])]
    Z = 6; CW = 170; RH = 200; im = Image.new('RGB', (28 + CW * 4, 44 + (RH + 26) * 3 + 6), (0x12, 0x10, 0x1c))
    d = ImageDraw.Draw(im); f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=13)
    d.text((14, 12), 'MINIONS drawn the ENEMY way: skeleton, gargoyle, spirit knight', font=f1, fill=(0xf0, 0x8a, 0x6a))
    for r, (lab, ps) in enumerate(rows):
        y = 44 + r * (RH + 26); d.text((14, y + 2), lab, font=f2, fill=(0xca, 0xc6, 0xdc))
        floor(d, 14, y + 22, im.width - 15, y + RH + 18)
        for i, p in enumerate(ps):
            spr, fx, fy = render(p, Z); im.paste(spr, (14 + i * CW + CW // 2 - fx + 20, y + RH - fy), spr)
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'minions-cohesion.png'))
