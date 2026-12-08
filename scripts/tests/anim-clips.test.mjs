// Keyframe clips from the studio timeline: sampling, easing, hold, keys in order.
import fs from 'node:fs';
import { sampleTrack, samplePose, setKey, tidyClip, easeValue, addPose, CLIP_INFO, PROPS, EASES } from '../../src/systems/animClips.js';
import { validLook } from '../../src/studio/validDesign.js';
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);

const keys = [{ t: 0, v: 0, ease: 'linear' }, { t: 100, v: 10, ease: 'hold' }, { t: 200, v: 50 }];
ok('no keys = 0', sampleTrack([], 50) === 0 && sampleTrack(undefined, 50) === 0);
ok('linear halfway', sampleTrack(keys, 50) === 5);
ok('hold keeps the value until the next key', sampleTrack(keys, 199) === 10 && sampleTrack(keys, 200) === 50);
ok('before the first / after the last key', sampleTrack([{ t: 100, v: 3 }], 0) === 3 && sampleTrack(keys, 999) === 50);
ok('ease is slow at the ends, half at the middle', Math.abs(easeValue('ease', 0.5) - 0.5) < 1e-9 && easeValue('ease', 0.1) < 0.1);

const k2 = [];
setKey(k2, 200, 1);
setKey(k2, 0, 2);
setKey(k2, 200, 5);
ok('setKey keeps time order and replaces a key at the same time', k2.length === 2 && k2[0].t === 0 && k2[1].v === 5);

const clip = { length: 400, tracks: { weapon: { angle: [{ t: 0, v: 0, ease: 'linear' }, { t: 200, v: 90 }], x: [] }, body: { y: [] } } };
const pose = samplePose(clip, 100);
ok('samplePose gives every moved part x, y, angle', pose.weapon.angle === 45 && pose.weapon.x === 0 && pose.weapon.y === 0);
tidyClip(clip);
ok('tidyClip drops empty tracks and parts', !clip.tracks.body && !clip.tracks.weapon.x && clip.tracks.weapon.angle);

// The timeline starts from the game's built-in motion.
import { defaultClip } from '../../src/systems/animClips.js';
const parts = {
  body: { idle: { dy: -1, duration: 500 } },
  head: { idle: { dy: -1.5, duration: 500, delay: 120 } },
  weapon: { idle: { angle: 8, duration: 700 } },
};
const idle = defaultClip('idle', parts);
ok('idle default: one loop of the slowest wiggle', idle.length === 1400, String(idle.length));
ok('idle default: body bobs 0 > -1 > 0', sampleTrack(idle.tracks.body.y, 0) === 0 && sampleTrack(idle.tracks.body.y, 500) === -1 && sampleTrack(idle.tracks.body.y, 1000) === 0);
ok('idle default: head waits for its delay', sampleTrack(idle.tracks.head.y, 100) === 0 && sampleTrack(idle.tracks.head.y, 620) === -1.5);
ok('idle default: weapon tilts to 8 degrees', sampleTrack(idle.tracks.weapon.angle, 700) === 8);
const atk = defaultClip('attack', parts);
ok('attack default: weapon swings 75 degrees and back', sampleTrack(atk.tracks.weapon.angle, 200) === 75 && sampleTrack(atk.tracks.weapon.angle, 400) === 0);
ok('wind-up default: crouch and weapon cocked back', sampleTrack(defaultClip('windup', parts).tracks.body.y, 500) === 1.5 && sampleTrack(defaultClip('windup', parts).tracks.weapon.angle, 500) === -55);
ok('walk / hurt / death defaults are empty', ['walk', 'hurt', 'death'].every((id) => !Object.keys(defaultClip(id, parts).tracks).length));
ok('no weapon: no weapon tracks', !defaultClip('attack', { body: {} }).tracks.weapon);

ok('back overshoots then lands', easeValue('back', 0.8) > 1 && Math.abs(easeValue('back', 1) - 1) < 1e-9);
ok('bounce lands on the next key', Math.abs(easeValue('bounce', 1) - 1) < 1e-9 && easeValue('bounce', 0) === 0);

// The hurt flinch is added on top of the clip that is playing.
const sum = addPose({ weapon: { x: 1, y: 2, angle: 30 } }, { weapon: { x: 1, y: 0, angle: -10 }, head: { x: 0, y: 0, angle: 5 } });
ok('addPose adds part by part', sum.weapon.x === 2 && sum.weapon.y === 2 && sum.weapon.angle === 20 && sum.head.angle === 5);

// The heroes' own clips (scripts/art/hero-anims.mjs): every track moves a part that exists, loops start where they
// end, and the Studio accepts them.
const heroDefs = JSON.parse(fs.readFileSync(new URL('../../src/data/heroes.json', import.meta.url), 'utf8')).filter((h) => h.anims);
const bad = [];
for (const h of heroDefs) for (const [id, clip] of Object.entries(h.anims)) {
  if (!CLIP_INFO[id]) bad.push(`${h.id}.${id}: unknown clip`);
  for (const [part, tracks] of Object.entries(clip.tracks)) {
    if (!h.parts[part]) bad.push(`${h.id}.${id}: no part ${part}`);
    for (const [prop, ks] of Object.entries(tracks)) {
      if (!PROPS.includes(prop) || ks.some((k, i) => !EASES.includes(k.ease) || k.t > clip.length || (i && k.t <= ks[i - 1].t))) bad.push(`${h.id}.${id}.${part}.${prop}: bad keys`);
      if (CLIP_INFO[id] && CLIP_INFO[id].loop && Math.abs(ks[0].v - ks[ks.length - 1].v) > 1e-9) bad.push(`${h.id}.${id}.${part}.${prop}: loop jumps`);
    }
  }
  if (clip.hitAt && !(clip.hitAt > 0 && clip.hitAt < clip.length)) bad.push(`${h.id}.${id}: hitAt outside the clip`);
}
ok('hero clips: real parts, ordered keys, loops close', !bad.length, bad.slice(0, 5).join('; '));
ok('hero clips pass the Studio check', heroDefs.every((h) => validLook({ height: h.height, parts: h.parts, anims: h.anims })));
