// A RUN THAT WAS CUT OFF (the app was closed mid-run; no Phaser) is recorded when the game starts again (progress.js
// settleSavedRun). It also earns its medals and quest rewards, like a run that ended normally (results.js endRun).
import { settleSavedRun, unlockedIds } from './progress.js';
import { checkAchievements } from './achievements.js';
import { settleQuests } from './quests.js';
import { savedSummary } from './runShare.js';

// The checkpoint as a summary for the achievements: its heroes, and the item kinds they held (from its share code).
export function cutOffSummary(run, data) {
  const s = savedSummary(run, data), ids = s ? s.heroes.flatMap((h) => h.items) : [];
  return { heroes: run.heroStats, items: [...new Set(ids)].map((id) => ({ id })) };
}

// data = the game's data files: { heroes, items, enemies, unlocks, achievements, banners, quests, looks }.
export function settleCutOffRun(data, storage) {
  return settleSavedRun(storage, (progress, run) => {
    const heroesUnlocked = unlockedIds(data.heroes, { ...progress, unlockAll: false }, data.unlocks).length;
    const earned = checkAchievements(progress, data.achievements, { summary: cutOffSummary(run, data), itemDefs: data.items, heroesUnlocked });
    settleQuests(progress, data.quests, data.looks, { banners: data.banners, earned });
  });
}
