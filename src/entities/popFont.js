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

// THE SMALL (8px) TEXT AS A BITMAP FONT (session 75, user: a freeze every time the reward screen ends): the item name
// over a hero and the count numbers beside the item icons were new Phaser Texts on every reward (about 30 text draws,
// 8 canvas read-backs for the pixel snap and 12 uploads in ONE frame: slow on a phone, worse in Brave). Each letter is
// drawn ONCE here by a real small Text (so it gets uiKit's own pixel snap and looks the same), white with a black
// outline, and a BitmapText of it is coloured by its tint. Made at loading (warmUp.js).
// A Text is SMALL_TEXT_PAD px wider than the same BitmapText (its outline's room), so to stand exactly where the Text
// stood a bitmap text sits that much further left at origin 1, half of it at origin 0.5.
export const SMALL_TEXT_PAD = 4;
export function smallFontKey(scene, stroke = 3) {
  const key = `small-font-${stroke}`;
  if (scene.cache.bitmapFont.has(key)) return key;
  const style = { fontFamily: UI.font, fontSize: '8px', color: '#ffffff', stroke: '#000000', strokeThickness: stroke };
  const probe = scene.make.text({ text: 'M', style }, false);
  const widthOf = (str) => { probe.setText(str); return probe.canvas.width; };
  const cellH = probe.canvas.height;
  const glyphs = [];
  for (let c = FIRST; c <= LAST; c++) {
    const letter = String.fromCharCode(c);
    // How far one letter moves the next: measured over 9 more of it (a text's width is rounded up, so one more letter
    // alone can read 1px too wide). A space: the gap it adds between two letters.
    const one = widthOf(letter === ' ' ? 'M M' : letter), ten = widthOf(letter === ' ' ? `M${' '.repeat(10)}M` : letter.repeat(10));
    const adv = Math.round((ten - one) / 9);
    const w = letter === ' ' ? adv : one;
    const copy = document.createElement('canvas');
    copy.width = Math.max(1, w); copy.height = cellH;
    if (letter !== ' ') { probe.setText(letter); copy.getContext('2d').drawImage(probe.canvas, 0, 0); }
    glyphs.push({ c, adv, w: copy.width, copy });
  }
  probe.destroy();
  const cellW = Math.max(...glyphs.map((g) => g.w));
  const canvas = document.createElement('canvas');
  canvas.width = cellW * COLS;
  canvas.height = cellH * Math.ceil(glyphs.length / COLS);
  const ctx = canvas.getContext('2d');
  const chars = {};
  glyphs.forEach((g, i) => {
    const x = (i % COLS) * cellW, y = Math.floor(i / COLS) * cellH;
    ctx.drawImage(g.copy, x, y);
    chars[g.c] = {
      x, y, width: g.w, height: cellH, centerX: Math.floor(g.w / 2), centerY: Math.floor(cellH / 2),
      xOffset: 0, yOffset: 0, xAdvance: g.adv, data: {}, kerning: {},
      u0: x / canvas.width, v0: 1 - y / canvas.height, u1: (x + g.w) / canvas.width, v1: 1 - (y + cellH) / canvas.height,
    };
  });
  scene.textures.addCanvas(key, canvas);
  scene.cache.bitmapFont.add(key, { data: { font: key, size: 8, lineHeight: cellH, retroFont: false, chars }, texture: key, frame: null });
  return key;
}
