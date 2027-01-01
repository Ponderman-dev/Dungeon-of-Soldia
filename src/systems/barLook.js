// HEALTH BARS IN A CROWD (no Phaser): how loud one fighter's bar is. Numbers and the look in use: combat.json `bars`.
// -> { thin, top, level, alpha }: thin = a slim bar, top = drawn over the other bars, level = the 'Lv' label shows.
// A = one of combat.json `bars.looks`. hitAgo = ms since its health or shield last changed (Infinity = not yet).
export function barLook(A, { hero, keep, hitAgo }) {
  if (hero) return { thin: false, top: !!A.heroesOnTop, level: !A.hideLevel, alpha: 1 };
  const left = A.showMs ? (A.showMs + A.fadeMs - hitAgo) / A.fadeMs : 1;
  return { thin: !!A.thinOthers, top: false, level: false, alpha: keep ? 1 : Math.max(0, Math.min(1, left)) };
}

// The bar's length: combat.json `bars.widths`, by who it is.
export function barWidth(W, u) {
  const tier = u.def.tier || 'normal';
  if (u.side === 'hero' && !u.minion) return W.hero;
  if (u.elite || u.def.boss) return W.elite;
  return u.minion ? W.minion : W[tier] || W.normal;
}

const mix = (a, b, t) => [16, 8, 0].reduce((n, s) => n | (Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s), 0);

// The DESIGNS: pixels [x, y, w, h, colour, alpha], x from the bar's middle, y from its middle line.
// o = { w, big (a hero), frac (health 0..1), trail (what it was a moment ago), shield (0..1), color }.
//  short  = plain in a black frame;  blocks = health in chunks, each block empties on its own;
//  shaded = lit from above in a frame of its own dark colour, lost health stays pale for a moment;  line = no frame, just a line.
export function barPixels(design, { w, big, frac, trail = frac, shield = 0, color }) {
  const out = [], x0 = -w / 2, put = (x, y, ww, h, c, a = 1) => ww > 0 && out.push([x, y, ww, h, c, a]);
  const full = Math.max(frac > 0 ? 1 : 0, Math.round(w * frac)), h = design === 'line' ? (big ? 3 : 2) : design === 'shaded' ? (big ? 6 : 4) : big ? 5 : 3, top = -Math.ceil(h / 2);
  if (design === 'blocks') {
    const n = Math.max(3, Math.round((w + 1) / 5)), bw = (w - (n - 1)) / n;
    put(x0 - 1, top - 1, w + 2, h + 2, 0x0d0a14);
    for (let i = 0; i < n; i++) {
      const a = Math.round(i * (bw + 1)), b = Math.round(i * (bw + 1) + bw), on = Math.max(0, Math.min(b - a, Math.round((frac * n - i) * (b - a))));
      put(x0 + a, top, b - a, h, mix(color, 0x0d0a14, 0.72));
      put(x0 + a, top, i === 0 && frac > 0 ? Math.max(1, on) : on, h, color);
    }
  } else if (design === 'shaded') {
    const edge = mix(color, 0x000000, 0.68), lost = Math.round(w * trail);
    put(x0, top - 1, w, h + 2, edge); put(x0 - 1, top, w + 2, h, edge); // (corners cut)
    put(x0, top, w, h, mix(color, 0x0d0a14, 0.84));
    put(x0 + full, top, lost - full, h, 0xfff0d0);
    put(x0, top, full, h, color);
    put(x0, top, full, 1, mix(color, 0xffffff, 0.55));
    put(x0, top + h - (big ? 2 : 1), full, big ? 2 : 1, mix(color, 0x000000, 0.28));
  } else if (design === 'line') {
    put(x0, top, w, h, 0x0d0a14, 0.55);
    put(x0, top, full, h, color);
  } else {
    put(x0 - 1, top - 1, w + 2, h + 2, 0x000000);
    put(x0, top, full, h, color);
  }
  if (shield > 0) { const s = Math.max(2, Math.round(w * Math.min(1, shield))); put(x0 - 1, top - 4, s + 2, 3, 0x103050); put(x0, top - 4, s, 2, 0x6fd0ff); }
  return out;
}
