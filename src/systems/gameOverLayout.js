// Where everything on the game-over page goes (no Phaser), so nothing can cover the run code or the buttons however
// deep the run went. `G` = gameOver.json, `width` = the cards' width, `bottomY` = the lowest y the bosses box may reach,
// `itemCounts` = item kinds per hero, `bosses` = how many were beaten.
// Tries G.fits in order and takes the first that fits: full page -> without the damage-share bar -> item icons closer
// together (they overlap like a hand of cards) -> without the title (the defeat screen just showed it).
export function gameOverLayout(G, { width, bottomY, itemCounts, bosses }) {
  const bossRows = Math.max(1, Math.ceil(bosses / G.bosses.cols));
  const bossH = G.bosses.h + (bossRows - 1) * G.bosses.rowH;
  let best = null;
  for (const { step, share, title } of G.fits) {
    const perRow = Math.floor((width - G.pad * 2 - G.hero.icon) / step) + 1;
    const heroH = itemCounts.map((n) => G.hero.h + (Math.max(1, Math.ceil(n / perRow)) - 1) * G.hero.extraRowH);
    const runY = title ? G.run.y : G.title.y;
    const top = runY + G.run.h, gaps = itemCounts.length + 1 + (share ? 1 : 0);
    const used = (share ? G.share.h : 0) + heroH.reduce((a, b) => a + b, 0) + bossH;
    const spare = (bottomY - top - used) / gaps; // the room between two boxes
    best = { step, share, title, perRow, heroH, bossH, runY, gap: Math.max(0, Math.min(G.gap * 2, Math.floor(spare))), fits: spare >= G.minGap };
    if (best.fits) break;
  }
  let y = best.runY + G.run.h + best.gap;
  best.shareY = y;
  if (best.share) y += G.share.h + best.gap;
  best.heroY = best.heroH.map((h) => { const at = y; y += h + best.gap; return at; });
  best.bossY = y;
  return best;
}
