// Player settings (no Phaser): what the Settings screen shows and changes. The list of settings, their defaults and
// their choices live in src/data/settings.json (`defs`); the chosen values are kept in the save (progress.settings).

// Every setting with its current value: the saved one when it is still a valid choice, else the default.
export function readSettings(progress, defs) {
  const saved = (progress && progress.settings) || {};
  const out = {};
  for (const [id, def] of Object.entries(defs.defaults)) {
    const was = (cardOf(defs, id) || {}).was, v = saved[id];
    const now = was && typeof v !== 'number' && String(v) in was ? was[String(v)] : v; // a setting that changed kind (ON / OFF -> a bar) keeps an old save's choice
    out[id] = isValid(defs, id, now) ? now : def;
  }
  return out;
}

// The card that shows setting `id` (null if none).
export function cardOf(defs, id) {
  for (const tab of defs.tabs) for (const c of tab.cards) if (c.id === id) return c;
  return null;
}

function isValid(defs, id, v) {
  const c = cardOf(defs, id);
  if (v === undefined || !c) return false;
  if (c.type === 'bar') return Number.isInteger(v) && v >= 0 && v <= c.max;
  if (c.type === 'choice') return c.options.some((o) => o.value === v);
  return false;
}

// Sets one setting in the save copy (not written to storage: the caller saves). A value that is not one of the
// setting's choices is ignored. Returns true when something changed.
export function changeSetting(progress, defs, id, value) {
  if (!isValid(defs, id, value)) return false;
  const now = readSettings(progress, defs)[id];
  progress.settings = { ...(progress.settings || {}), [id]: value };
  return now !== value;
}

// A bar setting one step up (+1) or down (-1), kept between 0 and its max.
export function stepSetting(progress, defs, id, dir) {
  const c = cardOf(defs, id);
  if (!c || c.type !== 'bar') return false;
  const v = Math.max(0, Math.min(c.max, readSettings(progress, defs)[id] + dir));
  return changeSetting(progress, defs, id, v);
}

// DAMAGE TEXT level (0 .. max) -> how solid the fight's floating texts are drawn (alpha): level 1 = `dimmest`, max = 1.
// Level 0 hides the numbers; the words (Miss!, LEVEL UP) still show, at the dimmest.
export function textAlpha(level, max, dimmest) {
  return dimmest + (1 - dimmest) * (Math.max(1, level) - 1) / (max - 1);
}
