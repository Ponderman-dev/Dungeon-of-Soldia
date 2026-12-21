import json
opts = [json.load(open(f'scripts/art/batch3-draw/wyv{l}.json')) for l in 'ABC']
json.dump({'id': 'stormWyvern', 'name': 'Storm Wyvern', 'zoom': 3, 'options': opts}, open('docs/proposals/art-redraw/batch3-options/stormWyvern.json', 'w'), indent=1)
print('wrote stormWyvern.json')
