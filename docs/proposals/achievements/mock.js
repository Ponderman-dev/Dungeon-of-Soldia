// ACHIEVEMENTS page, round 2: the trophy shelves on phone screens, drawn with the game's own windows and letters. Not in the game; which
// ones are earned is a sample. Pictures: shoot.mjs.
import { GAME_WIDTH, UI } from '/src/config.js';
import { Mock } from '/docs/proposals/wallet-ui/mock.js';
const X = 24, W = GAME_WIDTH - 48, CX = GAME_WIDTH / 2, SHORT = { NECROMANCER: 'NECRO' }, ROW = 114, PIC = 92;
class Shelves extends Mock {
  constructor() { super('Ach'); }
  create({ groups, page, pages, earned, total, tap }) {
    this.scene.bringToTop(); this.root = this.add.container(0, 0); this.page('< BACK', ''); this.c(CX, 74, 'ACHIEVEMENTS');
    this.win(X, 96, W, 40); this.t(X + 14, 113, `${earned} / ${total}`, 'small', UI.gold); this.g().fillStyle(0x0b0f20, 1).fillRect(X + 96, 110, W - 112, 12).fillStyle(0xe8b84e, 1).fillRect(X + 98, 112, Math.round(((W - 116) * earned) / total), 8);
    let y = 150;
    for (const { name, list } of groups) {
      this.t(X, y, name.toUpperCase(), 'small', UI.gold); this.t(X + W, y, `${list.filter((p) => p.got).length} / ${list.length}`, 'small', UI.dim).setOrigin(1, 0); y += 14;
      list.forEach((p, i) => { const col = i % 4, cx = Math.round(X + (col + 0.5) * (W / 4)), top = y + Math.floor(i / 4) * ROW;
        if (!col) this.g().fillStyle(0x7a4e2e, 1).fillRect(X - 8, top + PIC, W + 16, 4).fillStyle(0x4a2e22, 1).fillRect(X - 8, top + PIC + 4, W + 16, 16);
        this.pic(p, cx, top, 2); const n = p.name.toUpperCase(); this.c(cx, top + PIC + 12, p.hidden && !p.got ? '???' : SHORT[n] || n, 'small', p.got ? UI.text : UI.dim); });
      y += Math.ceil(list.length / 4) * ROW + 8;
    }
    this.btn(X, 790, 64, 36, '<', { size: 'small' }); this.btn(X + W - 64, 790, 64, 36, '>', { size: 'small' }); this.c(CX, 808, `${page} / ${pages}`, 'small', UI.dim);
    if (tap) this.info(groups.flatMap((g) => g.list).find((p) => p.id === tap));
  }
  pic(p, cx, top, s) { const src = p.got ? p.on : p.off, key = `trophy-${p.id}-${p.got}`;
    if (!this.textures.exists(key)) { const t = this.textures.createCanvas(key, src[0].length, src.length); src.forEach((r, j) => r.forEach((c, k) => { if (c !== null) { t.context.fillStyle = '#' + c.toString(16).padStart(6, '0'); t.context.fillRect(k, j, 1, 1); } })); t.refresh(); }
    this.root.add(this.add.image(cx - (src[0].length * s) / 2, top, key).setOrigin(0).setScale(s)); }
  info(p) { this.wash(0.72); this.win(X + 20, 250, W - 40, 300); this.pic(p, CX, 276, 4 - 1); this.c(CX, 446, p.hidden && !p.got ? '???' : p.name.toUpperCase());
    this.c(CX, 482, p.hidden && !p.got ? p.text.replace(/^Beat .*, floor (\d+)$/, 'Beat the boss of floor $1') : p.text, 'small'); this.c(CX, 520, 'Tap to close', 'small', UI.dim); }
}
export function show(game, data) { if (!game.scene.getScene('Ach')) game.scene.add('Ach', Shelves, false); game.scene.stop('Ach'); game.scene.start('Ach', data); }
