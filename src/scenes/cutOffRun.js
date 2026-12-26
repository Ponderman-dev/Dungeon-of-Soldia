// Records a run that was cut off (systems/cutOffRun.js) with the game's data files; the title page and a new run call it.
import heroes from '../data/heroes.json';
import items from '../data/items.json';
import enemies from '../data/enemies.json';
import unlocks from '../data/unlocks.json';
import profile from '../data/profile.json';
import achievementData from '../data/achievements.json';
import quests from '../data/quests.json';
import shop from '../data/shop.json';
import { achievementList } from '../systems/achievements.js';
import { settleCutOffRun } from '../systems/cutOffRun.js';

export const settleCutOff = () => settleCutOffRun({ heroes, items, enemies, unlocks, quests, looks: shop.looks, achievements: achievementList(achievementData), banners: profile.banners });
