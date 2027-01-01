// Status words over fighters (FREEZE!, STUN!): a crowd that gets the same status at once shows the word ONCE, not over
// every enemy (the icons and body effects still show who has it). Heroes and bosses always show their own word.
// seen = { statusType: when it was last shown over a normal enemy }, kept by the scene.
export function showsStatusWord(seen, unit, type, now, groupMs) {
  if (unit.side !== 'enemy' || (unit.def && unit.def.boss)) return true;
  if (seen[type] !== undefined && now - seen[type] < groupMs) return false;
  seen[type] = now;
  return true;
}

// A skill name on two rows instead of one long line: split at the space that leaves the shortest longest row.
// One word stays one row.
export function twoRows(name) {
  const words = name.split(' ');
  let best = name, size = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), longest = Math.max(a.length, b.length);
    if (longest < size) { size = longest; best = `${a}\n${b}`; }
  }
  return best;
}
