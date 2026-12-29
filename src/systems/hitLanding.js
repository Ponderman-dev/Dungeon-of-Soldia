// When a hit is SHOWN. The fight rules deal a thrown shot's damage at once (BattleState.strike with `projectile`);
// on screen the number, the health bar and the enemy's death wait until the shot arrives. No Phaser here.
import { SHOT_MS } from './skillFx.js';
import { ITEM_MS } from './itemFx.js';

// The part of a shot's effect that is flight (the rest is its burst on the target; see the recipes in skillFx / itemFx).
const FLIGHT = { knife: 1, note: 1, rain: 0.7, fireball: 0.45, darkbolt: 0.65, holybolt: 0.5, greenfire: 0.55 };
export const ARROW_MS = 200; // a shot arrow without its own flight time (motion.js showProjectile)

// Ms from a shot leaving to it reaching its target. 0 = it is there at once (lightning), or the rules already wait for it.
export function shotLandMs(kind, tune) {
  if (kind === 'arrow') return ARROW_MS;
  if (!FLIGHT[kind]) return 0;
  const shot = SHOT_MS[kind] !== undefined;
  return tune.ms(shot ? 'shot' : 'item', kind, shot ? SHOT_MS[kind] : ITEM_MS[kind]) * FLIGHT[kind];
}

// Is events[i] a shot whose hit was dealt in the same moment? strike() puts the two right after each other.
export function shotHit(events, i) {
  const e = events[i], next = events[i + 1];
  return e.type === 'projectile' && next && next.type === 'attack' && !next.basic && next.target === e.to ? next : null;
}

// Health a hit takes off the bar (shields took the rest).
export const barLoss = (e) => (e.type === 'attack' && !e.result.dodged ? Math.max(0, (e.result.amount || 0) - (e.result.absorbed || 0)) : 0);

// The health a bar shows: hits still on their way (`owed`) are not taken off yet, and the bar never rises meanwhile.
export function shownHp(unit, owed = 0, last = unit.maxHp) {
  const hp = Math.max(0, unit.hp);
  return owed > 0 ? Math.max(hp, Math.min(last, unit.maxHp, hp + owed)) : hp;
}
