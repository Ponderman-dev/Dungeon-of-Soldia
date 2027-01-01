// HEALTH BARS IN A CROWD (no Phaser): how loud one fighter's bar is. Numbers and the look in use: combat.json `bars`.
// -> { thin, top, level, alpha }: thin = a slim bar, top = drawn over the other bars, level = the 'Lv' label shows.
// A = one of combat.json `bars.looks`. hitAgo = ms since its health or shield last changed (Infinity = not yet).
export function barLook(A, { hero, keep, hitAgo }) {
  if (hero) return { thin: false, top: !!A.heroesOnTop, level: !A.hideLevel, alpha: 1 };
  const left = A.showMs ? (A.showMs + A.fadeMs - hitAgo) / A.fadeMs : 1;
  return { thin: !!A.thinOthers, top: false, level: false, alpha: keep ? 1 : Math.max(0, Math.min(1, left)) };
}
