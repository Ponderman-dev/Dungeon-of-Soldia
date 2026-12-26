// SEEKER OWNERS (no Phaser; docs/systems/seeker.md). Someone whose wallet holds the Seeker Genesis Token. The wallet check
// will set `progress.seeker` (not built yet: only the TEST buttons can). Everything an owner gets asks isSeeker().
export const isSeeker = (progress) => !!progress && progress.seeker === true;

// The Genesis skins (shop.json `seeker: true`).
export const genesisLooks = (looks) => looks.filter((l) => l.seeker);

// An owner's Genesis skins are earned one by one (systems/quests.js puts them in progress.looks); they rest while there is no Seeker.
export const ownsGenesis = (look, progress) => isSeeker(progress) && (progress.looks || []).includes(look.id);

// Is every Genesis skin the player has worn right now?
export const wearsGenesis = (progress, looks) => { const mine = genesisLooks(looks).filter((l) => ownsGenesis(l, progress)); return mine.length > 0 && mine.every((l) => (progress.wearing || {})[l.hero] === l.id); };

// Puts every Genesis skin the player has on its hero (on) or takes them off again (other skins stay). Owners only.
export function wearGenesis(progress, looks, on = true) {
  if (!isSeeker(progress)) return false;
  const wearing = { ...(progress.wearing || {}) };
  for (const l of genesisLooks(looks)) {
    if (on) { if (ownsGenesis(l, progress)) wearing[l.hero] = l.id; }
    else if (wearing[l.hero] === l.id) delete wearing[l.hero];
  }
  progress.wearing = wearing;
  return true;
}

// THE GENESIS TOKEN as pixels: a ball of dark polished metal in thick twisting bands. The colour of cell (i, j) of a ball
// of radius r (i, j from -r to r - 1), or -1 outside it. lit = false: a dull grey-blue one (not owned). turn = 0 to 1: how far
// the bands have turned (1 = back at the start); the light stays where it is.
const METAL = [0x163443, 0x1a4153, 0x245a6c, 0x397789, 0x7cc3c9, 0xf2fdfb];
const DULL = [0x141a2e, 0x1b2240, 0x24305a, 0x2a3050, 0x46507a, 0x46507a];
export function tokenCell(i, j, r, lit = true, turn = 0) {
  const u = (i + 0.5) / r, v = (j + 0.5) / r, d = Math.hypot(u, v);
  if (d > 1) return -1;
  const k = Math.asin(d) / 1.57, f = ((Math.atan2(v + 0.12, u + 0.1) / (Math.PI * 2)) * 3 + k * 2.1 + 9 - turn) % 1, light = -u * 0.6 - v * 0.8;
  let n = f < 0.24 ? 0 : f < 0.36 ? 4 : f < 0.66 ? 3 : f < 0.86 ? 2 : 1;
  if (n && light > 0.45) n += 1; else if (n && light < -0.25) n -= 1;
  if (d > 1 - 1.2 / r) n = light > 0.3 ? 3 : 1;
  return (lit ? METAL : DULL)[Math.max(0, Math.min(5, n))];
}

// The token as a picture layer (entities/pixelLayer.js).
export function tokenLayer(r, lit = true, turn = 0) {
  const w = r * 2, pixels = new Int32Array(w * w);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) pixels[y * w + x] = tokenCell(x - r, y - r, r, lit, turn);
  return { w, h: w, ax: r, ay: r, pixels };
}
