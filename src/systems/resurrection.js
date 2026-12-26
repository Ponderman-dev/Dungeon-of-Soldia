// RESURRECTION (no Phaser; docs/systems/resurrection.md): after a defeat the run goes back some floors, with the squad as
// it was then. The scene keeps a TRAIL: a copy of the squad at the start of each floor, the last few only.
import { tokensLeft } from './tokens.js';

export function squadCopy(state, floor, director = {}) {
  return {
    floor,
    heroes: state.heroes.map((h) => ({ level: h.level, xp: h.xp, items: h.items.slice(), pages: h.skills.map((k) => (k.pages || []).slice()) })),
    blessing: state.blessing ? { ...state.blessing } : null, // the rest fountain's
    offered: [...(state.offeredOnce || [])], // once-per-run items already seen on a reward screen
    director: JSON.parse(JSON.stringify(director)),
  };
}

// One more floor on the trail; only the last `floorsBack` + 1 stay, so the oldest is where a defeat now would lead.
export function keepTrail(trail, copy, floorsBack) {
  trail.push(copy);
  while (trail.length > floorsBack + 1) trail.shift();
  return trail;
}

// Gives a NEW state's heroes these levels, items and skill pages; everyone is alive with full health.
export function dressSquad(state, heroes) {
  state.heroes.forEach((h, i) => {
    const saved = heroes[i];
    if (!saved) return;
    while (h.level < saved.level) state.levelUp(h);
    h.xp = saved.xp || 0;
    for (const id of saved.items) state.giveItem(h.uid, id);
    saved.pages.forEach((pages, k) => { for (const page of pages) state.addPage(h.uid, k, page); });
  });
  for (const h of state.heroes) h.hp = h.maxHp;
}

export function restoreSquad(state, copy) {
  dressSquad(state, copy.heroes);
  if (copy.blessing) state.blessing = { ...copy.blessing };
  state.offeredOnce = new Set(copy.offered);
}

// The run's stats go on (what was done was done: kills, bosses, time), only who fell where is forgotten.
// `deepest` = how far each hero had got: that still counts for their records (runStats.js finishRun `reached`).
export function standUp(runStats) {
  for (const h of Object.values(runStats.heroes)) Object.assign(h, { deepest: Math.max(h.deepest || 0, h.fellFloor || 0), fellFloor: null, killer: null, lastHitBy: null });
  return runStats;
}

// What the defeat screen may offer: { floor, left }, or null (no token, used up for this run, floor 1).
export function resurrectOffer(progress, rules, trail, { floor, used = 0 }, day) {
  const left = tokensLeft(progress, rules, 'resurrect', day);
  if (left < 1 || used >= rules.resurrect.maxPerRun || floor < 2 || !trail.length) return null;
  return { floor: trail[0].floor, left };
}
