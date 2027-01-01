// READABLE BIG FIGHTS (no Phaser): which floating numbers are 'small' and go quickly. All numbers in combat.json (`popups`).

// How long a floating number stays. `memory` = the last numbers of this fight (kept by the caller, changed here). A number
// under smallShare x their average is SMALL: what is small grows with the floor by itself, no fixed amount.
// Crits and skill hits (`big`) and plain words always stay their full time.
export function popMs(text, big, memory, P) {
  const m = /\d+/.exec(text);
  if (!m) return P.normalMs;
  const n = Number(m[0]);
  const average = memory.length >= P.smallAfter ? memory.reduce((a, b) => a + b, 0) / memory.length : 0;
  memory.push(n);
  if (memory.length > P.smallMemory) memory.shift();
  return !big && n < average * P.smallShare ? P.smallMs : P.normalMs;
}
