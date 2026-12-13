// POP NUMBERS AS A BITMAP FONT (fight speed): the floating damage / heal numbers and words were Phaser Texts, and every
// new number redraws a text canvas and sends it to the graphics card: many per second in a big fight. Here the
// interface font is drawn ONCE per size into one picture (every letter white with its black outline), and a pop is a
// BitmapText of that picture, coloured by its tint: no canvas, no upload, however many numbers fly.
import { UI } from '../config.js';
import { gridPx } from './uiKit.js';

const FIRST = 32, LAST = 126; // the letters it holds (plain ASCII)
const COLS = 16;

// True when every letter of `text` is in the font (anything else keeps the old Text way).
export function popFontHas(text) {
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); if (c < FIRST || c > LAST) return false; }
  return true;
}

// The bitmap font for texts asked at `sizePx` with a `stroke` px black outline (made on first use, then kept).
export function popFontKey(scene, sizePx, stroke = 3) {
  const px = gridPx(sizePx); // the same size the Text style would get (uiKit: Ironslab's grid)
  const key = `pop-font-${px}-${stroke}`;
  if (scene.cache.bitmapFont.has(key)) return key;
  const font = `${px}px ${UI.font}`;
  const pad = Math.ceil(stroke / 2) + 1;
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const m = probe.measureText('Mgjy|');
  const up = Math.ceil(m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent), down = Math.ceil(m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent);
  const cellH = up + down + pad * 2;
  const adv = [];
  for (let c = FIRST; c <= LAST; c++) adv.push(Math.round(probe.measureText(String.fromCharCode(c)).width));
  const cellW = Math.max(...adv) + pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = cellW * COLS;
  canvas.height = cellH * Math.ceil(adv.length / COLS);
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = stroke;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#000000';
  ctx.fillStyle = '#ffffff';
  const chars = {};
  adv.forEach((a, i) => {
    const letter = String.fromCharCode(FIRST + i);
    const x = (i % COLS) * cellW, y = Math.floor(i / COLS) * cellH, w = a + pad * 2;
    if (stroke > 0) ctx.strokeText(letter, x + pad, y + pad + up);
    ctx.fillText(letter, x + pad, y + pad + up);
    chars[FIRST + i] = {
      x, y, width: w, height: cellH, centerX: Math.floor(w / 2), centerY: Math.floor(cellH / 2),
      xOffset: -pad, yOffset: 0, xAdvance: a, data: {}, kerning: {},
      u0: x / canvas.width, v0: 1 - y / canvas.height, u1: (x + w) / canvas.width, v1: 1 - (y + cellH) / canvas.height,
    };
  });
  scene.textures.addCanvas(key, canvas);
  scene.cache.bitmapFont.add(key, { data: { font: key, size: px, lineHeight: cellH, retroFont: false, chars }, texture: key, frame: null });
  return key;
}
