// The HOW TO PLAY tutorial's rules (no Phaser; tips in data/tutorial.json, drawn by scenes/TutorialScene.js).
// A new player's FIRST run shows each tip once, in order. The save keeps `tutorial: { done, seen }`:
// done = finished or skipped (never shown again), seen = tip ids already shown.

// Is the tutorial still running for this save?
export function tutorialOn(progress) {
  return !!progress && !!progress.tutorial && !progress.tutorial.done;
}

// The tips to show now, in order: not seen yet, on this screen (`where`), at this moment (`when`; a step's `when` may
// list several with '|'), from their floor on.
export function tipsFor(progress, data, where, when, floor = 1) {
  if (!tutorialOn(progress)) return [];
  const seen = new Set(progress.tutorial.seen);
  return data.steps.filter((s) => !seen.has(s.id) && s.where === where && s.when.split('|').includes(when) && floor >= (s.floor || 1));
}

// A tip has been shown: remember it. The last tip of the list ends the tutorial.
export function markSeen(progress, data, id) {
  if (!progress.tutorial) progress.tutorial = { done: false, seen: [] };
  if (!progress.tutorial.seen.includes(id)) progress.tutorial.seen.push(id);
  const last = data.steps[data.steps.length - 1];
  if (last && id === last.id) progress.tutorial.done = true;
}

// SKIP TUTORIAL: done, nothing more shows.
export function skipTutorial(progress) {
  progress.tutorial = { done: true, seen: (progress.tutorial && progress.tutorial.seen) || [] };
}

// The run ended (defeat / give up) before the tutorial's last tip: it still counts as done (first run only, user).
export function endTutorialRun(progress) {
  if (tutorialOn(progress)) progress.tutorial.done = true;
}

// TEST button: play the tutorial again from the start.
export function resetTutorial(progress) {
  progress.tutorial = { done: false, seen: [] };
}

// Tips counted for the 'TIP n / all' line.
export function tipNumber(data, id) {
  return { n: data.steps.findIndex((s) => s.id === id) + 1, all: data.steps.length };
}

// SPOTLIGHT: the dark shade over the screen as plain rectangles, with holes left where the tip's targets are (so the
// skill / enemy / hero it talks about stays bright). holes = [{ x, y, w, h }] (may overlap). Returns [{ x, y, w, h }]
// that cover the W x H screen except the holes: cut into horizontal bands at every hole edge, each band filled
// between the holes that cross it.
export function shadeBands(W, H, holes) {
  const hs = holes.map((r) => ({ x0: Math.max(0, Math.round(r.x)), y0: Math.max(0, Math.round(r.y)), x1: Math.min(W, Math.round(r.x + r.w)), y1: Math.min(H, Math.round(r.y + r.h)) }))
    .filter((r) => r.x1 > r.x0 && r.y1 > r.y0);
  const ys = [...new Set([0, H, ...hs.flatMap((r) => [r.y0, r.y1])])].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < ys.length - 1; i++) {
    const y0 = ys[i], y1 = ys[i + 1];
    const cuts = hs.filter((r) => r.y0 <= y0 && r.y1 >= y1).map((r) => [r.x0, r.x1]).sort((a, b) => a[0] - b[0]);
    let x = 0;
    for (const [a, b] of cuts) { if (a > x) out.push({ x, y: y0, w: a - x, h: y1 - y0 }); x = Math.max(x, b); }
    if (x < W) out.push({ x, y: y0, w: W - x, h: y1 - y0 });
  }
  return out;
}

// Where the tip window (h tall) goes: the free spot (between `margin` and H - margin, in `step` px) that covers none
// of `avoid` (rects), nearest to `prefer`; if every spot covers one, the spot that covers the least.
export function boxSpot(H, h, avoid, prefer, { margin = 16, step = 8 } = {}) {
  let best = null;
  for (let y = margin; y <= H - h - margin; y += step) {
    const over = avoid.reduce((s, r) => s + Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)), 0);
    const score = over * 1000 + Math.abs(y - prefer);
    if (!best || score < best.score) best = { y, score };
  }
  return best ? best.y : margin;
}
