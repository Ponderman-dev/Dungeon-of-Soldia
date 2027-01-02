// The fight's texts (systems/fightText.js): one status word per crowd, no TAUNT word.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fs from 'node:fs';
import { showsStatusWord } from '../../src/systems/fightText.js';

const json = (f) => JSON.parse(readFileSync(new URL(`../../src/data/${f}.json`, import.meta.url)));
const ms = json('combat').popups.groupMs;
const enemy = { side: 'enemy', def: {} }, boss = { side: 'enemy', def: { boss: true } }, hero = { side: 'hero', def: {} };

assert.ok(ms > 0);
const seen = {};
assert.equal([1, 2, 3, 4, 5, 6, 7, 8].filter(() => showsStatusWord(seen, enemy, 'freeze', 0, ms)).length, 1, '8 enemies frozen at once = one word');
assert.equal(showsStatusWord(seen, enemy, 'stun', 0, ms), true, 'another status has its own word');
assert.equal(showsStatusWord(seen, boss, 'freeze', 0, ms), true, 'a boss always shows its word');
assert.equal(showsStatusWord(seen, hero, 'freeze', 0, ms), true, 'so does a hero');
assert.equal(showsStatusWord(seen, hero, 'freeze', 0, ms), true, 'and the next hero');
assert.equal(showsStatusWord(seen, enemy, 'freeze', ms, ms), true, 'later it shows again');
const silence = JSON.parse(fs.readFileSync(new URL('../../src/data/statuses.json', import.meta.url))).silence;
const word = (unit) => showsStatusWord({}, unit, 'silence', 0, ms, silence);
assert.deepEqual([hero, { ...hero, minion: {} }, enemy, boss].map(word), [true, false, false, false], 'SILENCE! only over the heroes');
assert.equal(showsStatusWord({}, hero, 'x', 0, ms, { popup: false }), false, 'popup false = never a word');
assert.equal(json('statuses').taunt.popup, false, 'taunt has no word: the "!", the icon and the line show it');
console.log('fight text OK');
