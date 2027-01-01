// How loud each health bar is in a fight (systems/barLook.js, combat.json `bars`).
import fs from 'node:fs';
import { barLook } from '../../src/systems/barLook.js';
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const { use, looks } = JSON.parse(fs.readFileSync(new URL('../../src/data/combat.json', import.meta.url))).bars;
ok('the look in use exists', !!looks[use]);
for (const [name, A] of Object.entries(looks)) ok(`${name}: a hero's bar always shows`, barLook(A, { hero: true, hitAgo: Infinity }).alpha === 1);
const T = looks.tidy, H = looks.onHit;
ok('tidy: others thin, heroes on top, no Lv', barLook(T, { hitAgo: 0 }).thin && barLook(T, { hero: true }).top && !barLook(T, { hero: true }).level && barLook(T, { hitAgo: Infinity }).alpha === 1);
ok('onHit: hidden until hit, then shown, then fades out', barLook(H, { hitAgo: Infinity }).alpha === 0 && barLook(H, { hitAgo: 0 }).alpha === 1 && barLook(H, { hitAgo: H.showMs + H.fadeMs / 2 }).alpha === 0.5 && barLook(H, { hitAgo: H.showMs + H.fadeMs }).alpha === 0);
ok('onHit: an elite or the focused enemy keeps its bar', barLook(H, { keep: true, hitAgo: Infinity }).alpha === 1);
