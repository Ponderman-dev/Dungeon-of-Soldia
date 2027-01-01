// Big fights stay readable: small hits go quickly (systems/readable.js).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { popMs } from '../../src/systems/readable.js';
const rules = JSON.parse(fs.readFileSync(new URL('../../src/data/combat.json', import.meta.url), 'utf8'));
const P = rules.popups;
const fight = () => Array(P.smallMemory).fill(100);
assert.ok(P.smallMs < P.normalMs, 'a small hit is gone sooner');
assert.equal(popMs('3', false, fight(), P), P.smallMs, 'small');
assert.equal(popMs('Shield -3', false, fight(), P), P.smallMs, 'a small soak too');
assert.equal(popMs('100', false, fight(), P), P.normalMs, 'an ordinary hit');
assert.equal(popMs('3!', true, fight(), P), P.normalMs, 'a crit is never small');
assert.equal(popMs('STUN!', false, fight(), P), P.normalMs, 'words');
assert.equal(popMs('1', false, [], P), P.normalMs, 'nothing to compare with yet');
const m = fight(); popMs('5', false, m, P); assert.equal(m.length, P.smallMemory, 'the memory does not grow');
const low = Array(P.smallMemory).fill(4); assert.equal(popMs('3', false, low, P), P.normalMs, 'floor 1: 3 is not small there');
console.log('PASS readable big fights');
