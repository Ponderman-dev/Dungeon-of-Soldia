# UI UPGRADE, ROUND 2 (session 69): a REFERENCE BOARD. Real store screenshots of pixel-art games with very different
# interface styles; the user taps the ones they like, the next looks are built from those (round 1's 4 invented looks
# repeated ideas the user had already turned down). Published over the Skill Effects page. Likes + note in the page's
# db, collection `uiRefs` (doc per game id {like: true}; doc 'general' {text}).
# Usage: python3 make-ui-refs.py <out.html>   (needs store.steampowered.com + shared.*.steamstatic.com allowed)
import sys, json, subprocess, io, base64, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
def get(u): return subprocess.run(['curl', '-sL', '-m', '25', u], capture_output=True).stdout
def b64(path): return base64.b64encode(open(path, 'rb').read()).decode()
# id, name, steam app id, which screenshots, what is special about its interface
G = [('shogun', 'Shogun Showdown', 2084000, (1, 2), 'Almost no frames. Black bars top and bottom, the art in a wide strip, a small wooden tray for the tiles, tiny icons. Very calm.'),
     ('breach', 'Into the Breach', 590380, (1, 0), 'Clean navy panels with thin pale lines and plain tidy text. Looks like a control room. Everything lines up.'),
     ('slice', 'Slice and Dice', 1775490, (1, 3), 'Each hero is a row with a face and a thin coloured outline (colour = class). Chunky bottom buttons. Reads fast.'),
     ('balatro', 'Balatro', 2379780, (0, 2), 'Fat rounded colour blocks, huge bold numbers, one colour per meaning (red, blue, orange). Juicy and loud.'),
     ('peglin', 'Peglin', 1296610, (2, 4), 'Paper notes pinned on dark wood, a wooden banner for titles, friendly round font.'),
     ('moon', 'Moonlighter', 606150, (2, 1), 'Soft and friendly: cream notebook pages, round shapes, pastel green tabs, big simple icons.'),
     ('backpack', 'Backpack Hero', 1970580, (2, 4), 'Warm brown leather and wood, thick dark outlines, cosy and hand-made.'),
     ('wargroove', 'Wargroove', 607050, (0, 2), 'Bright cream cards with a dark frame, ribbons with names, colourful and clean. Feels like a polished console game.'),
     ('dome', 'Dome Keeper', 1637320, (3, 2), 'Dark blue panels with thin GOLD line art, round icon badges joined by dotted lines. Elegant.'),
     ('loop', 'Loop Hero', 1282730, (1, 2), 'Gritty grey metal frames, dense, dark, old computer RPG feel. Lots of small detail.'),
     ('despot', 'Despots Game', 1227280, (4, 0), 'Two-tone: everything in deep purple and teal, tiny quiet buttons at the edges, the fight fills the screen.'),
     ('halls', 'Halls of Torment', 2218750, (1, 4), 'Gothic: stone panels, blood red buttons, thin serif text, like an old dungeon crawler from the 90s.'),
     ('dwarves', 'Dwarves: Glory, Death and Loot', 2205850, (2, 3), 'Ornate gold and steel title bars with wings, bright loot squares in rarity colours.')]
cards = ''
for gid, name, aid, idx, why in G:
    shots = json.loads(get(f'https://store.steampowered.com/api/appdetails?appids={aid}&filters=screenshots'))[str(aid)]['data']['screenshots']
    pics = ''
    for i in idx:
        im = Image.open(io.BytesIO(get(shots[i]['path_thumbnail']))).convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=78)
        pics += f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" width="{im.width}" height="{im.height}" alt="{name} screenshot" loading="lazy">'
    cards += f'<section class="opt" data-id="{gid}"><div class="ttl"><span class="nm">{name}</span></div><p>{why}</p><div class="pics">{pics}</div><button class="btn pk" type="button" aria-pressed="false">I LIKE THIS</button></section>'
    print(name)
html = open(os.path.join(HERE, 'ui-refs.html')).read()
html = (html.replace('/*IRONSLAB*/', 'data:font/ttf;base64,' + b64(os.path.join(HERE, '../../../src/assets/fonts/ironslab.ttf'))).replace('<!--CARDS-->', cards))
open(sys.argv[1], 'w').write(html); print(len(html) // 1024, 'KB')
