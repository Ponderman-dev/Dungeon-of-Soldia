// Part of BattleState (mixed into its prototype): two rules against sudden hero deaths (user, 2026-12-29;
// docs/proposals/sudden-deaths). Numbers in combat.json. NOT ON BOSS FLOORS (`this.bossFloor`): those play as before.
//   heroHitLimit { percent }: ONE hit by a NORMAL enemy (not an elite, not a boss) takes at most that % of a hero's max
//     health. Elites and bosses still hit in full (user: 'I still want some one hit death just not frequently').
//   heroGuard { windowMs, losePercent, cutPercent, durationMs, restMs }: a hero who loses losePercent of max health
//     within windowMs is on GUARD: all damage on it is cut by cutPercent for durationMs, then restMs before the next one.
export const protectionMethods = {
  // The amount a hit may deal after the hit limit.
  hitLimit(attacker, target, amount) {
    const rule = this.rules.heroHitLimit;
    if (!rule || !rule.percent || this.bossFloor || target.side !== 'hero' || target.minion) return amount;
    if (!attacker || attacker.side !== 'enemy' || attacker.elite || (attacker.def && attacker.def.boss)) return amount;
    return Math.min(amount, Math.ceil((target.maxHp * rule.percent) / 100));
  },

  // Is this hero on guard right now?
  onGuard(unit) {
    const g = unit.floor && unit.floor.burstGuard;
    return !!(this.rules.heroGuard && !this.bossFloor && g && g.until > (this.floorMs || 0));
  },

  // How much of `amount` the guard takes off (0 = not on guard).
  guardCut(target, amount) {
    if (amount <= 0 || !this.onGuard(target)) return 0;
    return amount - Math.ceil(amount * (1 - this.rules.heroGuard.cutPercent / 100));
  },

  // The hero just lost `lost` health: enough within the window puts it on guard (event `guard` { unit, ms }).
  guardNote(target, lost, events) {
    const rule = this.rules.heroGuard;
    if (!rule || this.bossFloor || lost <= 0 || target.side !== 'hero' || target.minion || target.hp <= 0) return;
    const now = this.floorMs || 0;
    const g = ((target.floor ||= {}).burstGuard ||= { until: 0, readyAt: 0, lost: [] });
    g.lost.push([now, lost]);
    g.lost = g.lost.filter((x) => now - x[0] <= rule.windowMs);
    if (g.until > now || g.readyAt > now || g.lost.reduce((a, x) => a + x[1], 0) < (target.maxHp * rule.losePercent) / 100) return;
    g.until = now + rule.durationMs;
    g.readyAt = g.until + (rule.restMs || 0);
    if (events) events.push({ type: 'guard', unit: target, ms: rule.durationMs });
  },
};
