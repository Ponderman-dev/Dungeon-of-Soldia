// READABLE BIG FIGHTS (no Phaser): which floating numbers are 'small' and go quickly, and when the heroes get their
// highlight. All numbers in combat.json (`popups`, `heroHighlight`).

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

// Is the fight crowded (the highlight is on)? `others` = living fighters that are not heroes (enemies + minions). It
// comes on at fromOthers and only goes off again under untilOthers, so it never flickers.
export function crowded(others, wasOn, H) {
  return others >= (wasOn ? H.untilOthers : H.fromOthers);
}

// A hero's own colour mixed towards white, so the line is bright on every floor.
export function brightColor(color, towardsWhite) {
  const mix = (s) => { const c = (color >> s) & 255; return Math.round(c + (255 - c) * towardsWhite); };
  return (mix(16) << 16) | (mix(8) << 8) | mix(0);
}
