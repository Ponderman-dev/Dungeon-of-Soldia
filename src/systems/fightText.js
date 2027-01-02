// Status words over fighters (FREEZE!, STUN!): a crowd that gets the same status at once shows the word ONCE, not over
// every enemy (the icons and body effects still show who has it). Heroes and bosses always show their own word.
// info.popup (statuses.json): false = never a word, "heroes" = only over the squad's heroes, not minions or enemies (SILENCE!).
// seen = { statusType: when it was last shown over a normal enemy }, kept by the scene.
export function showsStatusWord(seen, unit, type, now, groupMs, info = {}) {
  if (info.popup === false) return false;
  if (info.popup === 'heroes' && (unit.side !== 'hero' || unit.minion)) return false;
  if (unit.side !== 'enemy' || (unit.def && unit.def.boss)) return true;
  if (seen[type] !== undefined && now - seen[type] < groupMs) return false;
  seen[type] = now;
  return true;
}
