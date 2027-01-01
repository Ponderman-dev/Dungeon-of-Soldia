// HEALTH BARS (no Phaser): who shows one, how long it is, and its pixels. Numbers: combat.json `bars`. Drawn by drawBars() (hud.js).

// How visible a bar is, 0..1. always = a hero, an elite, a boss or the focused enemy; the rest only for a moment after a
// change. hitAgo = ms since its health or shield last changed (Infinity = not yet).
export function barAlpha(B, always, hitAgo) {
  return always ? 1 : Math.max(0, Math.min(1, (B.showMs + B.fadeMs - hitAgo) / B.fadeMs));
}

// The bar's length, by who it is.
export function barWidth(W, u) {
  if (u.side === 'hero' && !u.minion) return W.hero;
  if (u.elite || u.def.boss) return W.elite;
  return u.minion ? W.minion : W[u.def.tier] || W.normal;
}

const mix = (a, b, t) => [16, 8, 0].reduce((n, s) => n | (Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s), 0);

// The bar's pixels [x, y, w, h, colour, alpha], x from its middle, y from its middle line: lit from above, in a frame of its
// own dark colour (no black). big = a hero, frac = health 0..1, trail = what it was a moment ago (that part stays pale),
// shield = 0..1 (a light-blue line above).
export function barPixels({ w, big, frac, trail = frac, shield = 0, color }) {
  const out = [], x0 = -w / 2, put = (x, y, ww, h, c) => ww > 0 && out.push([x, y, ww, h, c, 1]);
  const h = big ? 6 : 4, top = -h / 2, low = big ? 2 : 1, edge = mix(color, 0x000000, 0.68);
  const full = Math.max(frac > 0 ? 1 : 0, Math.round(w * frac));
  put(x0, top - 1, w, h + 2, edge); put(x0 - 1, top, w + 2, h, edge); // (corners cut)
  put(x0, top, w, h, mix(color, 0x0d0a14, 0.84));
  put(x0 + full, top, Math.round(w * trail) - full, h, 0xfff0d0);
  put(x0, top, full, h, color);
  put(x0, top, full, 1, mix(color, 0xffffff, 0.55));
  put(x0, top + h - low, full, low, mix(color, 0x000000, 0.28));
  if (shield > 0) { const s = Math.max(2, Math.round(w * Math.min(1, shield))); put(x0 - 1, top - 4, s + 2, 3, 0x103050); put(x0, top - 4, s, 2, 0x6fd0ff); }
  return out;
}
