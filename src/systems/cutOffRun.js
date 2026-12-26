// A RUN THAT WAS CUT OFF (the app was closed mid-run; no Phaser) is recorded when the game starts again (progress.js
// settleSavedRun). It also earns its medals and quest rewards, like a run that ended normally (results.js endRun).
import { settleSavedRun, unlockedIds } from './progress.js';
import { checkAchievements } from './achievements.js';
import { settleQuests } from './quests.js';
import { savedSummary } from './runShare.js';

// The checkpoint as a summary for the achievements: the numbers finishRun() (runStats.js) gives, read
// from its share code (which boss was beaten with one hero left is not in there).
export function cutOffSummary(run, data) {
  const s = savedSummary(run, data), held = {};
  for (const h of s ? s.heroes : []) for (const id of h.items) held[id] = (held[id] || 0) + (h.copies[id] || 1);
  const items = Object.entries(held).map(([id, copies]) => ({ id, copies }));
  return { floor: run.floor, kills: run.kills, heroes: run.heroStats, items, itemCount: items.reduce((n, it) => n + it.copies, 0), bosses: s ? s.bosses : [] };
}

// data = the game's data files: { heroes, items, enemies, unlocks, achievements, banners, quests, looks }.
export function settleCutOffRun(data, storage) {
  return settleSavedRun(storage, (progress, run) => {
    const heroesUnlocked = unlockedIds(data.heroes, { ...progress, unlockAll: false }, data.unlocks).length;
    // gaveUp: the app closed, nobody fell (the 'fell early' trophy asks for a real defeat).
    const earned = checkAchievements(progress, data.achievements, { summary: cutOffSummary(run, data), itemDefs: data.items, heroesUnlocked, gaveUp: true });
    settleQuests(progress, data.quests, data.looks, { banners: data.banners, earned });
  });
}
