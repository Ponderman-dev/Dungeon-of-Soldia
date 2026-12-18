// Item effects (systems/itemFx.js + data/itemFx.json): each item its own effect, and the icon pops.
import fs from 'fs';
import * as fx from '../../src/systems/itemFx.js';
import * as hit from '../../src/systems/hitFx.js';
import * as newFx from '../../src/systems/newItemFx.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const items = r('items.json'), data = r('itemFx.json');
const listed = Object.keys(data).filter((k) => !k.startsWith('_') && k !== 'iconPop');
ok('itemFx.json only names real items', listed.every((id) => items[id]), listed.filter((id) => !items[id]).join());
const withFx = listed.filter((id) => data[id].effect); // an entry may only switch the icon pop off (noPop)
const fxMs = (e) => fx.ITEM_MS[e] || newFx.NEW_FX_MS[e];
ok('every named effect exists', withFx.every((id) => fxMs(data[id].effect) > 0), withFx.filter((id) => !fxMs(data[id].effect)).join());
ok('entries without an effect are only switches (noPop), a popup text or a sound', listed.filter((id) => !data[id].effect).every((id) => data[id].noPop === true || typeof data[id].text === 'string' || typeof data[id].sound === 'string'));
ok('every item sound is a real cue', listed.filter((id) => data[id].sound).every((id) => JSON.parse(fs.readFileSync(new URL('../../src/data/sounds.json', import.meta.url))).cues[data[id].sound]));
ok('every item has an icon to pop', Object.keys(items).filter((k) => !k.startsWith('_')).every((id) => r('itemIcons.json')[id]));
const clean = (d) => Array.isArray(d) && d.every((p) => p.length === 6 && p.every((v) => typeof v === 'number' && !Number.isNaN(v)));
const a = { x: 20, y: 40 }, b = { x: 70, y: 38 }, u = { x: 70, y: 50, top: 28, mid: 39, bot: 50, hw: 6 };
const calls = {
  bomb: (q, t) => fx.bombFx(q, a, b, t), lightning: (q, t) => fx.lightningFx(q, a, b, t, 3), greenfire: (q) => fx.greenfireFx(q, a, b),
  battleCry: (q, t) => [...fx.battleCryFx(q, u), ...fx.speedLinesFx(q, u, t)], shatter: (q) => fx.shatterFx(q, u), knifeBurst: (q) => fx.knifeBurstFx(q, u.x, u.mid),
  plague: (q) => fx.plagueFx(q, a, b), suckerPunch: (q) => fx.suckerPunchFx(q, u, -1), executioner: (q) => fx.executionerFx(q, u), dice: (q, t) => fx.diceFx(q, u, t), mimic: (q, t) => fx.mimicFx(q, 60, 50, t), thunderbolt: (q) => fx.thunderboltFx(q, u), aegisBlast: (q) => fx.aegisBlastFx(q, u), thorns: (q) => fx.thornsFx(q, u), lifesteal: (q) => fx.lifestealFx(q, a, b),
  spiritAxe: (q, t) => fx.spiritAxeFx(q, u, t), moon: (q, t) => fx.moonFx(q, a, b, t, 3),
  spiritfire: (q, t) => fx.spiritFireFx(q, a, b, t, 3), soulLantern: (q, t) => fx.soulLanternFx(q, u, t), ghastlyFire: (q, t) => fx.ghastlyDraws(hit.impactFx('fire', q, { ...u, side: -1 }, t, 1, a).draws, u),
  thunderstruck: (q, t) => fx.thunderstruckFx(q, u, t, 3),
  heartSlash: (q) => fx.heartSlashFx(q, u, -1),
  cleave: (q) => fx.cleaveFx(q, a, b, 20),
  euclid: (q, t) => fx.euclidFx(q, a, b, t, ['fire', 'ice', 'electric']),
  iceSpike: (q, t) => fx.iceSpikeFx(q * fx.ITEM_MS.iceSpike, u, t, fx.ITEM_MS.iceSpike - fx.ICE_SPIKE.shatterMs),
};
ok('Demon Head icicle stays up while the enemy is frozen (no shatter yet)', fx.iceSpikeFx(4000, u, 61, null).length > 100 && clean(fx.iceSpikeFx(4000, u, 61, null)));
ok('Thunderstruck circle draws clean pixels and grows', [0, 0.5, 1].every((p) => clean(fx.thunderMarkFx(p, b, 12, 61))) && fx.thunderMarkFx(0.9, b, 12, 61).length > 20);
ok('every effect has a recipe here', fx.ITEM_FX.every((k) => calls[k]), fx.ITEM_FX.filter((k) => !calls[k]).join());
const bad = [];
for (const [k, fn] of Object.entries(calls)) for (const q of [0, 0.1, 0.3, 0.5, 0.7, 0.95, 1]) for (const t of [0, 61, 500]) { try { if (!clean(fn(q, t))) bad.push(k); } catch (e) { bad.push(k + ': ' + e.message); } }
ok('every effect draws clean pixels at any moment', bad.length === 0, [...new Set(bad)].join('; '));
ok('every effect shows something while it plays', Object.entries(calls).every(([, fn]) => [0.2, 0.4, 0.65].some((q) => [0, 61].some((t) => fn(q, t).length > 0))), Object.entries(calls).filter(([, fn]) => ![0.2, 0.4, 0.65].some((q) => [0, 61].some((t) => fn(q, t).length > 0))).map(([k]) => k).join());
const nearB = (d) => d.filter((p) => Math.hypot(p[0] - b.x, p[1] - b.y) < 8).length;
ok('the bomb flies first, then explodes on the target', nearB(fx.bombFx(0.3, a, b, 0)) === 0 && nearB(fx.bombFx(0.75, a, b, 0)) > 10);
ok('effects are over when they end', Object.entries(calls).filter(([k]) => k !== 'lightning').every(([, fn]) => fn(1, 0).length === 0));
ok('the tornado draws a big funnel', fx.tornadoFx(50, 50, 100).length > 70 && clean(fx.tornadoFx(50, 50, 100)) && Math.min(...fx.tornadoFx(50, 50, 100).map((d) => d[1])) <= 27);
// Session-74 item looks (systems/newItemFx.js): clean pixels at any moment, something drawn while they play.
const newCalls = {
  nightBolt: (q, t) => newFx.nightBoltFx(q, a, b, t, 2), plasma: (q, t) => newFx.plasmaFx(q, a, b, t, 2),
  ...Object.fromEntries(['fire', 'ice', 'electric', 'dark'].map((el) => [`comet_${el}`, (q, t) => newFx.cometFx(q, a, b, t, el)])),
  frostfireBurst: (q) => newFx.frostfireBurstFx(q, u).draws, blackHoleBurst: (q) => newFx.blackHoleBurstFx(q, 50, 40, 30),
  blackHole: (q, t) => newFx.blackHoleFx(50, 40, q * 2000, 2000 - q * 2000 + 1, t), coldPool: (q, t) => newFx.coldPoolFx(50, 50, 17, t, 1 - q * 0.9, 3),
};
const bad2 = [];
for (const [k, fn] of Object.entries(newCalls)) for (const q of [0, 0.1, 0.3, 0.5, 0.7, 0.95]) for (const t of [0, 61, 500]) { try { if (!clean(fn(q, t))) bad2.push(k); } catch (e) { bad2.push(k + ': ' + e.message); } }
ok('the new item looks draw clean pixels', bad2.length === 0, [...new Set(bad2)].join('; '));
ok('the new item looks show something while they play', Object.entries(newCalls).every(([, fn]) => [0.2, 0.4, 0.65].some((q) => fn(q, 61).length > 0)), Object.entries(newCalls).filter(([, fn]) => ![0.2, 0.4, 0.65].some((q) => fn(q, 61).length > 0)).map(([k]) => k).join());
