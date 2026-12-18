// ROOM PROP LOOK 'A' (session 77, user: the special-room props' black outlines did not blend with the floor, whose own
// barrels and crates have none). Every room prop (chest, fountain, dealer, tablet, merchant, shrine) and room decoration
// loses its OUTER dark outline; a dark line INSIDE the picture (between two parts of it) becomes the floor's own dark
// (`softLine`); the colours stay. The scene adds a soft shadow under it (roomMethods). Rules: roomProps.json `look`.
// No Phaser: art = { palette: ['0x..'], rows: ['..01..'] } (pixelArt.js format).

const rgbMax = (c) => { const n = Number(c); return Math.max((n >> 16) & 255, (n >> 8) & 255, n & 255); };

// The art with look A. lineMax = a palette colour this dark or darker counts as an outline.
export function softenArt(art, { lineMax, softLine }) {
  const lines = new Set(art.palette.map((c, i) => (rgbMax(c) <= Number(lineMax) ? i.toString(36) : null)).filter(Boolean));
  if (!lines.size) return art;
  const soft = art.palette.length.toString(36);
  const rows = art.rows;
  const at = (x, y) => (rows[y] && rows[y][x]) || '.';
  const out = rows.map((r, y) => [...r].map((c, x) => {
    if (!lines.has(c)) return c;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) === '.');
    return edge ? '.' : soft;
  }).join(''));
  return { ...art, palette: [...art.palette, softLine], rows: out };
}

// A character-style def (parts with `art`) with look A on every part.
export function softenDef(def, look) {
  return { ...def, parts: Object.fromEntries(Object.entries(def.parts).map(([k, p]) => [k, p.art ? { ...p, art: softenArt(p.art, look) } : p])) };
}

// Where a flat picture (rows) casts its 1-pixel shadow on the floor: the empty cell under each drawn pixel
// (like the floor's own props, floorArt.js stamp). Returns [[x, y], ...] in the picture's cells.
export function shadowCells(rows) {
  const cells = [];
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c !== '.' && (!rows[y + 1] || (rows[y + 1][x] || '.') === '.')) cells.push([x, y + 1]);
  }));
  return cells;
}
