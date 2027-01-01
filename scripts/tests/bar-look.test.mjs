// The health bars of a fight (systems/barLook.js, combat.json `bars`).
import fs from 'node:fs';
import { barAlpha, barPixels, barWidth } from '../../src/systems/barLook.js';
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const B = JSON.parse(fs.readFileSync(new URL('../../src/data/combat.json', import.meta.url))).bars, W = B.widths;
ok('hidden until hit, then shown, then fades out', barAlpha(B, false, Infinity) === 0 && barAlpha(B, false, 0) === 1 && barAlpha(B, false, B.showMs + B.fadeMs / 2) === 0.5 && barAlpha(B, false, B.showMs + B.fadeMs) === 0);
ok('a hero, elite, boss or focused enemy always shows', barAlpha(B, true, Infinity) === 1);
const foe = (tier, more = {}) => ({ side: 'enemy', def: { tier }, ...more });
ok('common enemies have shorter bars', barWidth(W, foe('fodder')) < barWidth(W, foe()) && barWidth(W, foe()) < barWidth(W, foe('strong')) && barWidth(W, foe('strong')) < barWidth(W, foe('strong', { elite: {} })));
ok('a hero longer than its minion', barWidth(W, { side: 'hero', def: {} }) > barWidth(W, { side: 'hero', minion: {}, def: {} }));
const C = 0xe04b4b, lit = (frac) => barPixels({ w: 24, frac, color: C }).filter((p) => p[4] === C).reduce((n, p) => n + p[2], 0);
ok('shrinks with health, a sliver stays while alive', lit(1) === 24 && lit(0.5) === 12 && lit(0.01) === 1 && lit(0) === 0);
const pale = (trail) => barPixels({ w: 24, frac: 0.5, trail, color: C }).filter((p) => p[4] === 0xfff0d0).reduce((n, p) => n + p[2], 0);
ok('health just lost stays pale', pale(0.75) === 6 && pale(0.5) === 0);
ok('a shield adds a line', barPixels({ w: 24, frac: 1, shield: 0.5, color: C }).length > barPixels({ w: 24, frac: 1, color: C }).length);
ok('no pure black', barPixels({ w: 24, frac: 0.5, trail: 0.7, color: C }).every((p) => p[4] !== 0));
