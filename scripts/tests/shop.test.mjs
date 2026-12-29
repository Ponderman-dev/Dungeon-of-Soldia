// Shop (look only): the drawn skins (systems/looks.js) and daily deals; shop.json.
import fs from 'fs';
import { SETS } from '../art/skins/sets.mjs';
import { lookDef, forSale, dailyDeals, localDay } from '../../src/systems/looks.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const S = r('shop.json'), heroes = r('heroes.json');
ok('every look is for a real hero; a sold one has a price, a free / Seeker one has none', S.looks.every((l) => heroes.find((h) => h.id === l.hero) && (l.seeker || l.free || l.earned ? l.price === undefined : l.price > 0)));
ok('every hero has exactly one Seeker look', heroes.every((h) => S.looks.filter((l) => l.seeker && l.hero === h.id).length === 1));
ok('the shop never sells a Seeker, free or Champion look', forSale(S.looks).length > 0 && forSale(S.looks).every((l) => !l.seeker && !l.free && !l.earned));
ok('every hero has a free look', heroes.every((h) => S.looks.some((l) => l.free && l.hero === h.id)));
ok('every hero has exactly one Champion look', heroes.every((h) => S.looks.filter((l) => l.earned && l.hero === h.id).length === 1));
ok('every hero has two Beast Hunters for sale', heroes.every((h) => forSale(S.looks).filter((l) => l.hero === h.id && SETS.find((k) => k.id === 'beast_hunters').skins.includes(l.id)).length === 2));
ok('look ids are unique', new Set(S.looks.map((l) => l.id)).size === S.looks.length);
const look = S.looks[0], knight = heroes.find((h) => h.id === look.hero), dressed = lookDef(knight, look);
for (const l of S.looks) {
  const base = heroes.find((h) => h.id === l.hero), names = Object.keys(base.parts), rows = (p) => JSON.stringify(p.art.rows);
  ok(`${l.id}: same parts as the hero, so every clip works`, JSON.stringify(Object.keys(l.parts).sort()) === JSON.stringify(names.slice().sort()));
  ok(`${l.id}: new shapes in every part, never only a recolour (user rule)`, names.every((n) => rows(l.parts[n]) !== rows(base.parts[n])));
  ok(`${l.id}: every part's picture fits its size and palette`, names.every((n) => { const p = l.parts[n], { rows: r, palette } = p.art;
    return r.length === p.h && r.every((line) => line.length === p.w && [...line].every((c) => c === '.' || parseInt(c, 36) < palette.length)); }));
}
ok('...and never the hero itself (stats, skills)', dressed.stats === knight.stats && dressed.skills === knight.skills);
// NEVER PAY TO WIN: the fight measures a fighter by its art (reach, pushing), so a skin must measure like its hero.
{ const { default: M } = await import('../../src/systems/battle/movement.js').then((m) => ({ default: m.default || Object.values(m).find((v) => v && v.bodySize) }));
  // `normalBodyPx: 1` = no lower limit, so any difference in width shows.
  const size = (def) => M.bodySize.call({ rules: { movement: { normalBodyPx: 1 } } }, def);
  for (const l of S.looks) { const base = heroes.find((h) => h.id === l.hero), d = lookDef(base, l);
    ok(`${l.id}: same size and height in the fight rules as the plain hero`, size(d) === size(base) && size(base) > 1 && d.height === base.height); } }
ok('no look = the hero as is', lookDef(knight, null) === knight);
{ const a = dailyDeals(forSale(S.looks), S.deals, 20000), b = dailyDeals(forSale(S.looks), S.deals, 20000), c = dailyDeals(forSale(S.looks), S.deals, 20001);
  ok('deals: the same all day', JSON.stringify(a) === JSON.stringify(b));
  ok('deals: 3 different looks, cheaper than normal', a.length === S.deals.count && new Set(a.map((d) => d.look.id)).size === a.length && a.every((d) => d.price < d.look.price));
  ok('deals: change the next day', JSON.stringify(a.map((d) => d.look.id)) !== JSON.stringify(c.map((d) => d.look.id)) || JSON.stringify(a) !== JSON.stringify(c)); }
ok('local day is a whole number', Number.isInteger(localDay()));
// ---- wearing a look ----
import { ownsLook, openAllLooks, wornLook, wearLook, dressed as dress } from '../../src/systems/looks.js';
import { emptyProgress, cleanProgress } from '../../src/systems/progress.js';
{ const p = emptyProgress(), other = S.looks.find((l) => l.hero !== look.hero);
  ok('wear: a new player wears nothing', dress(knight, p, S.looks) === knight);
  ok('wear: a look you do not own cannot be worn', wearLook(p, look.hero, look.id, S.looks) === false && !wornLook(look.hero, p, S.looks));
  p.looks = [look.id, other.id];
  ok('wear: an owned look is worn', wearLook(p, look.hero, look.id, S.looks) && wornLook(look.hero, p, S.looks) === look && JSON.stringify(dress(knight, p, S.looks).parts) === JSON.stringify(lookDef(knight, look).parts));
  ok('wear: a look only fits its own hero', wearLook(p, look.hero, other.id, S.looks) === false && wornLook(look.hero, p, S.looks) === look);
  ok('wear: the other heroes stay as they are', !wornLook(other.hero, p, S.looks));
  ok('wear: it survives saving and loading', wornLook(look.hero, cleanProgress(JSON.parse(JSON.stringify(p))), S.looks) === look);
  ok('wear: never changes anything but the art', Object.keys(knight).every((k) => k === 'parts' || dress(knight, p, S.looks)[k] === knight[k]));
  wearLook(p, look.hero, null, S.looks);
  { const q = emptyProgress(); openAllLooks(); const all = S.looks.every((l) => ownsLook(l, q) && wearLook(q, l.hero, l.id, S.looks)); openAllLooks(false);
    ok('test builds can wear every look, and the save owns none of them', all && !ownsLook(look, q) && !wornLook(look.hero, q, S.looks) && !q.looks.length); }
  ok('wear: taken off = the hero as is', dress(knight, p, S.looks) === knight);
  const hacked = cleanProgress({ wearing: { knight: look.id, mage: 5 }, looks: [] });
  ok('wear: a hand-edited save cannot wear a look it does not own, and wrong types are dropped', !wornLook('knight', hacked, S.looks) && !('mage' in hacked.wearing));
  ok('wear: a damaged save loads', Object.keys(cleanProgress({ wearing: 'x' }).wearing).length === 0); }
