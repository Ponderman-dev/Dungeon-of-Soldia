// Status words over fighters (FREEZE!, STUN!): a crowd that gets the same status at once shows the word ONCE, not over
// every enemy (the icons and body effects still show who has it). Heroes and bosses always show their own word.
// seen = { statusType: when it was last shown over a normal enemy }, kept by the scene.
export function showsStatusWord(seen, unit, type, now, groupMs) {
  if (unit.side !== 'enemy' || (unit.def && unit.def.boss)) return true;
  if (seen[type] !== undefined && now - seen[type] < groupMs) return false;
  seen[type] = now;
  return true;
}
