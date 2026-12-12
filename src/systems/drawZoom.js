// How many screen pixels one sprite pixel of a character is drawn with (before the game canvas is fitted to the phone).
// `drawScale` (enemies.json; fodder / elites / bosses change it) times `artScale` (the redrawn enemies' size), always
// snapped to a WHOLE number, at least 2, so every sprite pixel is the same size on screen (pixel perfect; user, session 67).
export function drawZoom(def, normal = 3) {
  const base = def.drawScale ?? normal;
  return def.artScale ? Math.max(2, Math.round(base * def.artScale)) : base;
}
