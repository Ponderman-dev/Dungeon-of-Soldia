// Hits are shown when the shot arrives, not when it leaves (systems/hitLanding.js).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { shotLandMs, shotHit, barLoss, shownHp } from '../../src/systems/hitLanding.js';
import { SHOT_MS } from '../../src/systems/skillFx.js';
import { makeTuner } from '../../src/systems/fxTune.js';
const tune = makeTuner({});
assert.equal(shotLandMs('knife', tune), SHOT_MS.knife, 'a knife flies for its whole effect');
assert.ok(shotLandMs('greenfire', tune) > 0 && shotLandMs('darkbolt', tune) < SHOT_MS.darkbolt, 'flight ends before the burst');
assert.equal(shotLandMs('lightning', tune), 0, 'lightning is there at once');
for (const k of ['moon', 'spiritfire', 'comet_fire', 'plasma', 'darkShot']) assert.equal(shotLandMs(k, tune), 0, `${k}: the rules already wait`);
// The rules' own flight times (attackTiming.shotMs) end exactly when the drawn shot arrives.
const { attackTiming, skillFx } = JSON.parse(fs.readFileSync(new URL('../../src/data/combat.json', import.meta.url)));
for (const [k, ms] of Object.entries(attackTiming.shotMs)) if (k !== '_about') assert.equal(Math.round(ms), Math.round(k === 'crescent' ? skillFx.counter.hitMs : shotLandMs(k, tune)), `${k}: rules and look agree`);
const A = {}, B = {}, hit = { type: 'attack', attacker: A, target: B, result: { amount: 30, absorbed: 10 } };
const shot = { type: 'projectile', from: A, to: B, kind: 'knife' };
assert.equal(shotHit([shot, hit], 0), hit);
assert.equal(shotHit([shot], 0), null, 'a shot the rules land later holds nothing');
assert.equal(shotHit([{ ...shot, to: A }, hit], 0), null, 'another target');
assert.equal(shotHit([shot, { ...hit, basic: true }], 0), null, 'basic attacks have their own timing');
assert.equal(barLoss(hit), 20);
assert.equal(barLoss({ ...hit, result: { dodged: true, amount: 0 } }), 0);
assert.equal(shownHp({ hp: 70, maxHp: 100 }, 30, 100), 100, 'the bar waits');
assert.equal(shownHp({ hp: 70, maxHp: 100 }, 0, 100), 70, 'then drops');
assert.equal(shownHp({ hp: 0, maxHp: 100 }, 500, 40), 40, 'overkill does not refill the bar');
console.log('hit-landing: all good');
