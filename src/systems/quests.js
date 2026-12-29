// QUESTS (no Phaser; docs/systems/quests.md, numbers in data/quests.json `Q`). Skins, Genesis skins and tokens are earned by
// playing. Goals read counters the save keeps anyway; `progress.quests` holds only what the counters cannot tell:
// used = { repeat quest id: how much of its counter was already paid out }, day = the day of the daily quests, list = that
// day's quests [{ id, hero?, value, from }] (from = the counter when the day began), paid = that day's reward was given,
// news = rewards the player has not been told about yet [{ kind: look | banner | reroll | resurrect, id?, n? }].
// Rewards are given by themselves (settleQuests: when a run ends, in the camp and on the Quests page): nothing to miss.
import { localDay, isNewDay } from './looks.js';
import { isSeeker } from './seeker.js';

export const emptyQuests = () => ({ used: {}, day: 0, list: [], paid: false, news: [] });

const record = (p, hero) => (p.stats.heroRecords || {})[hero] || {};
const goal = (have, need) => ({ have: Math.min(have, need), need, done: have >= need });

// How far a skin of the game (shop.json look) is: { have, need, done, kind: 'kills' | 'floors' | 'boss' }, or null (a sold one).
export function lookGoal(progress, Q, look) {
  if (look.free && Q.skins[look.id]) return { ...goal(record(progress, look.hero).kills || 0, Q.skins[look.id]), kind: 'kills' };
  // Champion skins (`earned`): beat Q.champion.boss with this hero still standing.
  if (look.earned) return { ...goal(((progress.stats.heroBosses || {})[look.hero] || {})[Q.champion.boss] || 0, Q.champion.value), kind: 'boss' };
  if (!look.seeker) return null;
  const g = goal(record(progress, look.hero).floors || 0, Q.seeker.floors);
  return { ...g, kind: 'floors', gift: look.id === Q.seeker.gift, done: g.done || look.id === Q.seeker.gift };
}

// Really earned: the goal is met (a Genesis skin: and the player owns a Seeker). TEST builds open every skin to wear; this does not count that.
export function lookEarned(progress, Q, look) {
  const g = lookGoal(progress, Q, look);
  return !!g && (g.done || (progress.looks || []).includes(look.id)) && (!look.seeker || isSeeker(progress));
}

// The skin nearest to done: free ones first, heroes the player has first; then an owner's Genesis skins, then the Champions. null = all earned.
export function nextLook(progress, Q, looks, unlocked) {
  const share = (l) => { const g = lookGoal(progress, Q, l); return g.have / g.need; };
  const best = (list) => list.filter((l) => !lookEarned(progress, Q, l)).reduce((a, l) => (!a || share(l) > share(a) ? l : a), null);
  const free = looks.filter((l) => l.free && Q.skins[l.id]);
  return best(free.filter((l) => unlocked.includes(l.hero))) || (isSeeker(progress) ? best(looks.filter((l) => l.seeker)) : null) || best(free) || best(looks.filter((l) => l.earned));
}

// A repeating token quest: { have, need, done } of the round it is in.
export const repeatGoal = (progress, r) => goal(Math.max(0, (progress.stats[r.stat] || 0) - (progress.quests.used[r.id] || 0)), r.value);

// ---- the daily quests ----
const counter = (p, def, hero) => (def.type === 'hero' ? record(p, hero).kills : def.type === 'deed' ? p.deeds[def.key] : p.stats[def.key]) || 0;

// A new day: other quests, counted from now on. `unlocked` = the player's heroes (one quest names one). true = it was a new day.
export function rollDaily(progress, Q, looks, unlocked, day = localDay()) {
  const q = progress.quests;
  if (!isNewDay(q.day, day) && q.list.length) return false; // (a date turned back is no new day)
  let seed = (day * 2654435761) >>> 0;
  const pick = (list) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return list.splice(Math.floor((seed / 4294967296) * list.length), 1)[0]; };
  const pool = Q.daily.pool.slice();
  q.list = Array.from({ length: Math.min(Q.daily.count, pool.length) }, () => {
    const def = pick(pool);
    if (def.type !== 'hero') return { id: def.id, value: def.value, from: counter(progress, def) };
    const hero = pick(unlocked.slice()), first = Math.min(...looks.filter((l) => l.free && l.hero === hero && Q.skins[l.id]).map((l) => Q.skins[l.id]));
    return { id: def.id, hero, value: Math.max(5, Math.round((first * Q.daily.heroShare) / 5) * 5), from: counter(progress, def, hero) };
  });
  q.day = day;
  q.paid = false;
  return true;
}

// Today's quests: [{ def, hero, have, need, done }].
export const dailyGoals = (progress, Q) => progress.quests.list.map((d) => {
  const def = Q.daily.pool.find((x) => x.id === d.id);
  return def && { def, hero: d.hero, ...goal(Math.max(0, counter(progress, def, d.hero) - d.from), d.value) };
}).filter(Boolean);

// ---- paying out ----
// Gives everything that is done and not given yet. `earned` = achievement ids that are new (their banners are news too).
// Returns the fresh rewards; they also wait in progress.quests.news until the Quests page has shown them.
export function settleQuests(progress, Q, looks, { banners = [], earned = [] } = {}) {
  const q = progress.quests, fresh = [];
  for (const l of looks) {
    if ((progress.looks || []).includes(l.id) || !lookEarned(progress, Q, l)) continue;
    progress.looks = [...(progress.looks || []), l.id];
    fresh.push({ kind: 'look', id: l.id });
  }
  for (const b of banners) if (b.unlock && earned.includes(b.unlock)) fresh.push({ kind: 'banner', id: b.id });
  const token = (kind, n) => { progress.tokens[kind] += n; fresh.push({ kind, n }); };
  for (const r of Q.repeat) {
    const n = Math.floor(((progress.stats[r.stat] || 0) - (q.used[r.id] || 0)) / r.value);
    if (n > 0) { q.used[r.id] = (q.used[r.id] || 0) + n * r.value; token(r.token, n); }
  }
  const today = dailyGoals(progress, Q);
  if (!q.paid && today.length && today.every((d) => d.done)) { q.paid = true; token(Q.daily.token, Q.daily.amount); }
  q.news = [...q.news, ...fresh].slice(-30);
  return fresh;
}

// A saved `quests` read back: every field the right type, whatever the file says.
export function cleanQuests(v) {
  const num = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0), obj = (o) => !!o && typeof o === 'object' && !Array.isArray(o), arr = (a) => (Array.isArray(a) ? a.filter(obj) : []);
  if (!obj(v)) return emptyQuests();
  return {
    used: Object.fromEntries(Object.entries(obj(v.used) ? v.used : {}).map(([k, n]) => [k, num(n)])),
    day: num(v.day),
    list: arr(v.list).filter((d) => typeof d.id === 'string' && num(d.value) > 0).slice(0, 10).map((d) => ({ id: d.id, ...(typeof d.hero === 'string' ? { hero: d.hero } : {}), value: num(d.value), from: num(d.from) })),
    paid: v.paid === true,
    news: arr(v.news).filter((n) => ['look', 'banner', 'reroll', 'resurrect'].includes(n.kind)).slice(-30).map((n) => ({ kind: n.kind, ...(typeof n.id === 'string' ? { id: n.id } : {}), ...(num(n.n) ? { n: num(n.n) } : {}) })),
  };
}
