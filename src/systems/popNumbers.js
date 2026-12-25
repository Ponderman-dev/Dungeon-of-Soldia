// FIGHT POP-UPS WITHOUT THE PILE (no Phaser; numbers in combat.json `popups`): what the floating damage numbers and words
// over a fighter say, and which row they stand on. Hits that land close together on one fighter ADD UP into one running
// number instead of printing one number each (user: 'text damage are mostly blocking all visual').

// A hit joins the running number `run` (null = nothing running) or starts a new one.
// hit = { amount, color, big (a skill hit or a crit), mult, tick (damage over time: adds up, but is no hit of the streak) }.
// Returns { run, joined }. Every hit keeps the number up `collectMs` longer, up to `collectMaxMs` after its first hit, so a
// steady stream still gives a fresh number now and then. Its colour is that of its biggest single hit.
export function addHit(run, hit, now, rules) {
  if (run && now < run.end) {
    run.total += hit.amount;
    if (hit.amount > run.top) { run.top = hit.amount; run.color = hit.color; }
    if (hit.big && !run.big) run.color = hit.color; // the first skill hit or crit takes the colour
    run.big = run.big || !!hit.big;
    run.hits += hit.tick ? 0 : 1;
    run.strong = run.strong || hit.mult > 1;
    run.weak = run.weak && hit.mult < 1;
    run.end = Math.max(run.end, Math.min(run.start + rules.collectMaxMs, now + rules.collectMs));
    return { run, joined: true };
  }
  return { run: { start: now, end: now + rules.collectMs, total: hit.amount, top: hit.amount, color: hit.color, big: !!hit.big, hits: hit.tick ? 0 : 1, strong: hit.mult > 1, weak: hit.mult < 1 }, joined: false };
}

// How big the number stands (0 small, 1 big, 2 huge): a skill hit or crit is big at once, a long streak of hits grows.
export function runSize(run, rules) {
  if (run.hits >= rules.hugeHits) return 2;
  return run.big || run.hits >= rules.bigHits ? 1 : 0;
}

// '123', '123!' (a weakness was hit), '123...' (every hit was resisted). `sign` = '+' heals, '-' shield soaks.
// `value` = what it shows now (it rolls up to the total).
export function hitText(run, sign = '', value = run.total) {
  return `${sign}${Math.round(value)}${run.strong ? '!' : run.weak ? '...' : ''}`;
}

// The lowest free row over a fighter. rows = the time each row is free again. -1 = all taken.
export function freeRow(rows, now, count) {
  for (let i = 0; i < count; i++) if (!(rows[i] > now)) return i;
  return -1;
}
