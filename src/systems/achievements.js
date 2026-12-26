import { isSeeker } from './seeker.js';

// Achievements (no Phaser; docs/systems/achievements.md): checked when a run ends, after its results are saved (progress.recordRun),
// and when the Profile opens (what the save already holds). The list is data (achievements.json); each `when` is one of:
//   { stat, value }          a lifetime number (progress.stats, or heroesUnlocked) reaches value
//   { deed, value }          progress.deeds (elites, controls, fountains)
//   { beaten: [ids], value } enemies of these kinds beaten, added up (progress.seen.beaten)
//   { seen, value }          different things met: progress.seen.items / .met
//   { hero, value }          the best floor that hero lived to
//   { looks, value }         skins owned
//   { boss: [ids] }          every listed boss was beaten at least once
//   { run, value }           something in THIS run (summary from systems/runStats.js finishRun): see RUN
export const achievementList = (data) => data.groups.flatMap((g) => g.list);

const best = (run, key) => Math.max(0, ...(run.heroes || []).map((h) => h[key] || 0)); // the best single hero
const RUN = {
  legendaries: (r, ctx) => (r.items || []).filter((it) => ctx.itemDefs && ctx.itemDefs[it.id] && ctx.itemDefs[it.id].rarity === 'legendary').length, // different ones
  itemKinds: (r) => (r.items || []).length,
  itemsHeld: (r) => r.itemCount || 0,
  copies: (r) => Math.max(0, ...(r.items || []).map((it) => it.copies || 1)),
  heroDamage: (r) => best(r, 'damage'), heroHealing: (r) => best(r, 'healing'), heroTaken: (r) => best(r, 'taken'), heroKills: (r) => best(r, 'kills'),
  kills: (r) => r.kills || 0,
  bosses: (r) => (r.bosses || []).length,
  lastStand: (r) => (r.bosses || []).filter((b) => b.alone).length, // bosses beaten with one hero left
  allReach: (r) => ((r.heroes || []).length ? Math.min(...r.heroes.map((h) => (h.reached ?? h.fellFloor) || 0)) : 0), // every hero lived to this floor
};

// How far a goal that counts over all runs is: { have, need }; null for the ones about a single run or a boss.
export function goalOf(a, progress, ctx = {}) {
  const w = a.when, s = progress.stats || {}, seen = progress.seen || {};
  let have;
  if (w.stat) have = w.stat === 'heroesUnlocked' ? ctx.heroesUnlocked : s[w.stat];
  else if (w.deed) have = (progress.deeds || {})[w.deed];
  else if (w.beaten) have = w.beaten.reduce((n, id) => n + ((seen.beaten || {})[id] || 0), 0);
  else if (w.seen) have = (seen[w.seen] || []).length;
  else if (w.hero) have = ((s.heroRecords || {})[w.hero] || {}).bestFloor;
  else if (w.looks) have = (progress.looks || []).length;
  else return null;
  return { have: have || 0, need: w.value };
}

// True when achievement `a` is met. ctx = { heroesUnlocked, summary (this run, or null), itemDefs, gaveUp }.
export function isMet(a, progress, ctx = {}) {
  const w = a.when, run = ctx.summary, goal = goalOf(a, progress, ctx);
  if (a.soon) return false;
  if (goal) return goal.have >= goal.need;
  if (w.boss) return w.boss.every((id) => (progress.stats.bossIds || []).includes(id));
  if (!run) return false;
  if (w.run === 'bossUnderMs') return (run.bosses || []).some((b) => b.ms < w.value);
  if (w.run === 'fellBefore') return !ctx.gaveUp && run.floor < w.value; // giving up is not falling
  return !!RUN[w.run] && RUN[w.run](run, ctx) >= w.value;
}

// Marks every newly met achievement as earned (progress.achievements) and returns their ids.
export function checkAchievements(progress, list, ctx = {}) {
  progress.achievements = progress.achievements || [];
  const fresh = list.filter((a) => !progress.achievements.includes(a.id) && isMet(a, progress, ctx)).map((a) => a.id);
  progress.achievements.push(...fresh);
  return fresh;
}

// Banners the player may pick: those with no unlock, or whose achievement is earned; `seeker` ones = Seeker owners only.
export function openBanners(progress, banners) {
  return banners.filter((b) => (b.seeker ? isSeeker(progress) : !b.unlock) || (progress.achievements || []).includes(b.unlock)).map((b) => b.id);
}
