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
