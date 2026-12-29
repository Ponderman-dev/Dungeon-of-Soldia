// Draws effect pixels ([x, y, w, h, colour, alpha], in character pixels) on a Graphics: at (ox, oy), each pixel `S` big.
// Neighbours in a row with the same colour and alpha go to the graphics card as ONE wider rectangle, and the colour is
// only set when it changes. The picture is exactly the same; a busy fight just draws far fewer rectangles.
export function paintPixels(g, draws, ox, oy, S, alpha = 1) {
  let x = 0, y = 0, w = 0, h = 0, c, a, setC, setA, open = false;
  const flush = () => {
    if (c !== setC || a !== setA) { g.fillStyle(c, a * alpha); setC = c; setA = a; }
    g.fillRect(ox + x * S, oy + y * S, w * S, h * S);
  };
  for (const d of draws) {
    if (open && d[1] === y && d[3] === h && d[4] === c && d[5] === a && d[0] === x + w) { w += d[2]; continue; }
    if (open) flush();
    [x, y, w, h, c, a] = d;
    open = true;
  }
  if (open) flush();
}
