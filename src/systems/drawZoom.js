// How many screen pixels one sprite pixel of a character is drawn with (before the game canvas is fitted to the phone).
// `drawScale` (enemies.json; fodder / elites / bosses change it) times `artScale` (the redrawn enemies' size), always
// snapped to a WHOLE number, at least 2, so every sprite pixel is the same size on screen (pixel perfect; user, session 67).
export function drawZoom(def, normal = 3) {
  const base = def.drawScale ?? normal;
  const zoom = def.artScale ? Math.max(2, Math.round(base * def.artScale)) : base;
  // `minZoom` (the enemies redrawn at TRUE 3x, session 77): never finer pixels than the heroes', also as fodder
  // (tier drawScale 2, which still shrinks their RULES body) or as an elite's split copy.
  return def.minZoom ? Math.max(def.minZoom, zoom) : zoom;
}
