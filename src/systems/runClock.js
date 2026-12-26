// The run's clock (no Phaser): play time only. It stands still while something holds it: the pause window, the app in the
// background (phone locked). Holds are named, so two at once (paused, then locked) are not counted twice.
export function newRunClock(ms = 0, now = Date.now) {
  let sum = ms, since = now();
  const holds = new Set();
  return {
    ms: () => sum + (holds.size ? 0 : now() - since),
    hold(why) { if (!holds.size) sum += now() - since; holds.add(why); },
    release(why) { if (holds.delete(why) && !holds.size) since = now(); },
  };
}
