// Hit effects (systems/hitFx.js): every damage type has its own shot and its own impact; crits add a layer.
import fs from 'fs';
import { projectileFx, impactFx, critFx, bossCritRed, bossCritStarts, IMPACT_MS, HIT_TYPES } from '../../src/systems/hitFx.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const types = Object.entries(r('damageTypes.json')).filter(([, t]) => t.element !== false).map(([k]) => k); // not Poison's own type: it only ever ticks, never hits
ok('every damage type has its own impact', types.every((k) => IMPACT_MS[k] > 0), types.filter((k) => !IMPACT_MS[k]).join());
const clean = (d) => Array.isArray(d) && d.every((p) => p.length === 6 && p.every((v) => typeof v === 'number' && !Number.isNaN(v)));
const u = { x: 60, y: 50, top: 28, mid: 39, hw: 6, side: -1 };
const bad = [];
for (const k of HIT_TYPES) for (const q of [0, 0.1, 0.3, 0.5, 0.8, 0.99, 1]) for (const t of [0, 70, 333]) {
  try { const o = impactFx(k, q, u, t, 3, { x: 20, y: 40 }); if (!clean(o.draws) || (o.tint && !(o.tint[1] > 0 && o.tint[1] <= 1))) bad.push(k); } catch (e) { bad.push(k + ': ' + e.message); }
  try { if (!clean(projectileFx(k, { x: 10, y: 40 }, { x: 10 + q * 40, y: 40 - q * 5 }, t, 2))) bad.push('shot ' + k); } catch (e) { bad.push('shot ' + k + ': ' + e.message); }
}
ok('impacts and shots draw clean pixels at any moment', bad.length === 0, [...new Set(bad)].join('; '));
ok('every impact shows something while it plays', HIT_TYPES.every((k) => [0.1, 0.3, 0.5].some((q) => impactFx(k, q, u, 0, 1, { x: 20, y: 40 }).draws.length > 0)));
ok('every ranged-type shot shows something', ['ranged', 'fire', 'ice', 'electric', 'dark', 'holy'].every((k) => projectileFx(k, { x: 0, y: 0 }, { x: 20, y: 0 }, 0, 1).length > 0));
ok('impacts are over when they end', HIT_TYPES.every((k) => impactFx(k, 1, u, 0, 1, null).draws.length === 0));
const types2 = HIT_TYPES.map((k) => JSON.stringify(impactFx(k, 0.3, u, 0, 1, { x: 20, y: 40 }).draws));
ok('each damage type looks different', new Set(types2).size === HIT_TYPES.length);
ok('fire, ice and dark colour the target for a moment', ['fire', 'ice', 'dark'].every((k) => impactFx(k, 0.2, u, 0).tint) && !impactFx('melee', 0.2, u, 0).tint);
// (session 54, user: 'not centered to the enemies', the old slash 'reversed') melee hits sit on the middle of the body
// and sweep away from the attacker.
const midX = (d) => d.reduce((t, p) => t + p[0], 0) / d.length;
const centred = (d) => d.length > 0 && Math.abs(midX(d) - u.x) <= u.hw;
ok('the melee slash lands on the middle of the body', centred(impactFx('melee', 0.3, u, 0).draws) && centred(impactFx('melee', 0.3, { ...u, side: 1 }, 0).draws));
ok('the melee slash sweeps away from the attacker', midX(impactFx('melee', 0.15, u, 0).draws) < midX(impactFx('melee', 0.45, u, 0).draws));
ok('crits add slashes and rays', critFx(0.3, u, 0).length > 20 && critFx(1, u, 0).length === 0);
// The other hit moments: miss, block, shield soak, shield break, heal, death puff.
import { MOMENT_MS, dodgeFx, blockFx, soakFx, shieldBreakFx, healFx, deathPuffFx } from '../../src/systems/hitFx.js';
const ub = { ...u, bot: 50 };
const mom = { dodge: (q) => dodgeFx(q, ub).draws, block: (q) => blockFx(q, ub), soak: (q) => soakFx(q, ub), shieldBreak: (q) => shieldBreakFx(q, ub), heal: (q) => healFx(q, ub, 2).draws, puff: (q) => deathPuffFx(q, 60, 50) };
ok('every moment has a duration', Object.keys(mom).every((k) => MOMENT_MS[k] > 0));
const bad2 = [];
for (const [k, fn] of Object.entries(mom)) for (const q of [0, 0.05, 0.2, 0.5, 0.9, 1]) { try { if (!clean(fn(q))) bad2.push(k); } catch (e) { bad2.push(k + ': ' + e.message); } }
ok('moments draw clean pixels', bad2.length === 0, [...new Set(bad2)].join('; '));
ok('every moment shows something', Object.values(mom).every((fn) => [0.1, 0.3, 0.5].some((q) => fn(q).length > 0)));
ok('a dodge steps AWAY from the attacker and comes back', dodgeFx(0.3, ub).dx > 0 && dodgeFx(0.3, { ...ub, side: 1 }).dx < 0 && dodgeFx(1, ub).dx === 0);
ok('a heal glows green for a moment', healFx(0.35, ub).tint && healFx(0.95, ub).tint === null);
ok('the death puff is gone at the end', deathPuffFx(1, 60, 50).length === 0);
// Session 39 (user): calmer holy and electric basic hits, elemental melee = a coloured slash.
import { ELEMENT_SLASH } from '../../src/systems/hitFx.js';
const span = (d) => d.length ? Math.max(...d.map((p) => p[1])) - Math.min(...d.map((p) => p[1])) : 0;
ok('holy hit: no tall light column any more', [0.1, 0.3, 0.6].every((q) => span(impactFx('holy', q, u, 0, 1).draws) < 20));
ok('electric hit: no bolt from the attacker', [0.1, 0.3, 0.6].every((q) => impactFx('electric', q, u, 0, 1, { x: 0, y: 40 }).draws.every((p) => p[0] > 40)));
ok('electric shot: a short spark, not a line from the shooter', projectileFx('electric', { x: 0, y: 0 }, { x: 40, y: 0 }, 0, 1).every((p) => p[0] > 30));
ok('elemental melee: a slash in the element colour on the body', Object.entries(ELEMENT_SLASH).every(([k, [c]]) => { const d = impactFx(k, 0.3, u, 0, 1, null, true).draws; return d.some((p) => p[4] === c) && centred(d); }));
ok('elemental melee looks different from the plain slash and from the shot impact', Object.keys(ELEMENT_SLASH).every((k) => { const m = JSON.stringify(impactFx(k, 0.3, u, 0, 1, null, true).draws); return m !== JSON.stringify(impactFx('melee', 0.3, u, 0, 1).draws) && m !== JSON.stringify(impactFx(k, 0.3, u, 0, 1).draws); }));
ok('elemental melee is over when it ends', Object.keys(ELEMENT_SLASH).every((k) => impactFx(k, 1, u, 0, 1, null, true).draws.length === 0));
// Session 54 (user picks): a melee look per hero weapon / enemy kind (`hitLook` in the data), shots per damage type.
import { MELEE_LOOK_NAMES } from '../../src/systems/hitFx.js';
const withLook = [...r('heroes.json'), ...Object.values(r('enemies.json')), ...Object.values(r('enemies.json')).flatMap((d) => (d.stages || []).map((g) => ({ ...g, id: d.name + ' stage', damageType: d.damageType })))].filter((d) => d.hitLook);
ok('every hitLook in the data is a real melee look', withLook.length > 0 && withLook.every((d) => MELEE_LOOK_NAMES.includes(d.hitLook)), withLook.filter((d) => !MELEE_LOOK_NAMES.includes(d.hitLook)).map((d) => d.name).join());
ok('only melee fighters have a melee look', withLook.every((d) => d.damageType === 'melee'));
ok('each melee look lands on the middle of the body', MELEE_LOOK_NAMES.every((k) => centred(impactFx(k, 0.3, u, 0).draws)), MELEE_LOOK_NAMES.filter((k) => !centred(impactFx(k, 0.3, u, 0).draws)).join());
const { slagHammerFx } = await import('../../src/systems/bossFx.js');
ok('Slag Hammer smash: draws all the way, blue differs, gone at the end', [0.05, 0.3, 0.6].every((q) => slagHammerFx(q, u).length > 10 && slagHammerFx(q, u).every((d) => d.every(Number.isFinite))) && JSON.stringify(slagHammerFx(0.3, u)) !== JSON.stringify(slagHammerFx(0.3, u, true)) && !slagHammerFx(1, u).length);
ok('the melee looks all look different', new Set(MELEE_LOOK_NAMES.map((k) => JSON.stringify(impactFx(k, 0.3, u, 0).draws))).size === MELEE_LOOK_NAMES.length);
ok('a shot hit works without knowing the attacker', ['ranged', 'fire', 'ice', 'electric', 'dark', 'holy'].every((k) => clean(impactFx(k, 0.3, u, 0, 1, null).draws)));
{ // the red of a crit on a boss: his art must always show through, also when every hit is a crit
  const spec = r('combat.json').skillFx.bossCrit; let at = NaN, red = 0, most = 0;
  for (let t = 0; t < 20000; t += 16) { if (bossCritStarts(t - at, spec)) at = t; const q = bossCritRed(t - at, spec); most = Math.max(most, q); if (q > 0) red++; }
  ok('a boss crit red is see-through, and gone most of the time even with a crit every frame', most > 0 && most <= 0.5 && red / 1250 < 0.5, `strongest ${most}, shown ${Math.round(red / 12.5)}% of the time`);
}
