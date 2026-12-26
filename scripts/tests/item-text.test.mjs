// Item texts (items.json description / details / perStack) and their coloured words (textColors.json, systems/textColors.js).
import fs from 'fs';
import { colorRuns } from '../../src/systems/textColors.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const items = Object.entries(r('items.json')), C = r('textColors.json');
const texts = items.flatMap(([, i]) => [i.description, i.details, i.perStack].filter(Boolean));
ok('every item has a description', items.every(([, i]) => i.description));
ok('descriptions are short: at most 5 lines', items.every(([, i]) => i.description.split('\n').length <= 5), items.filter(([, i]) => i.description.split('\n').length > 5).map(([id]) => id).join());
ok('no empty lines', texts.every((t) => t.split('\n').every((l) => l.trim() === l && l)));
ok('every colour rule uses a known colour', C.rules.every(([re, k]) => C.colors[k] && new RegExp(re)));
ok('colouring never changes a text', texts.every((t) => t.split('\n').every((l) => colorRuns(l, C).map((x) => x.text).join('') === l)));
const kind = (line, word) => (colorRuns(line, C).find((x) => x.text.includes(word)) || {}).kind;
ok('Chill = ice, Burn = fire, heals = heal, Poison = poison', kind('15% Chill on hit', 'Chill') === 'ice' && kind('Melee attackers Burn', 'Burn') === 'fire' && kind('Ally: heal 8% HP', 'heal') === 'heal' && kind('10% Poison on hit', 'Poison') === 'poison');
ok('long wording is coloured too', kind('Melee attackers are Burned for 3s', 'Burned') === 'fire' && kind('Every 6th attack stuns for 0.6s', 'stuns') === 'control' && kind('+25% melee damage', 'melee') === 'damage' && kind('jumps and Shocks them', 'Shocks') === 'electric');
