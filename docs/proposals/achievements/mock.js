// ACHIEVEMENTS page, round 1: the three picture styles on a phone screen, drawn with the game's own windows and letters. Not in the game;
// which ones are earned is a sample. Pictures: shoot.mjs.
import { GAME_WIDTH, UI } from '/src/config.js';
import { Mock } from '/docs/proposals/wallet-ui/mock.js';
const X = 24, W = GAME_WIDTH - 48, EARNED = ['grukk', 'brood_mother', 'frost_warden', 'bandits', 'morthul', 'kills_10000', 'legendary', 'hoarder', 'together', 'hero_archer'];
class Ach extends Mock {
  constructor() { super('Ach'); }
  create({ pics, style }) {
    this.scene.bringToTop(); this.root = this.add.container(0, 0); this.page('< BACK', ''); this.c(GAME_WIDTH / 2, 74, 'ACHIEVEMENTS');
    const T = 96; this.win(X, T, W, 40); this.t(X + 14, T + 17, '22 / 50', 'small', UI.gold); const g = this.g(); g.fillStyle(0x0b0f20, 1).fillRect(X + 96, T + 14, W - 112, 12).fillStyle(0xe8b84e, 1).fillRect(X + 98, T + 16, Math.round((W - 116) * 0.44), 8);
    const A = style === 'tile', rowH = A ? 100 : 114, picH = A ? 68 : 92, cw = W / 4;
    const group = (y, name, n, list) => {
      this.t(X, y, name, 'small', UI.gold); this.t(X + W, y, n, 'small', UI.dim).setOrigin(1, 0); y += 20;
      list.forEach((p, i) => {
        const cx = Math.round(X + (i % 4) * cw + cw / 2), top = y + Math.floor(i / 4) * rowH, on = EARNED.includes(p.id);
        if (style === 'trophy' && i % 4 === 0) this.g().fillStyle(0x7a4e2e, 1).fillRect(X - 8, top + picH, W + 16, 4).fillStyle(0x4a2e22, 1).fillRect(X - 8, top + picH + 4, W + 16, 16);
        const key = `ach-${style}-${p.id}`, src = on ? p.on : p.off;
        if (!this.textures.exists(key)) { const t = this.textures.createCanvas(key, src[0].length, src.length); src.forEach((r, j) => r.forEach((c, k) => { if (c !== null) { t.context.fillStyle = '#' + c.toString(16).padStart(6, '0'); t.context.fillRect(k, j, 1, 1); } })); t.refresh(); }
        this.root.add(this.add.image(cx - src[0].length, top, key).setOrigin(0).setScale(2));
        this.c(cx, top + picH + 12, p.name, 'small', on ? UI.text : UI.dim);
      });
      return y + Math.ceil(list.length / 4) * rowH;
    };
    const y = group(150, 'BOSSES', '5 / 10', pics.slice(0, 10));
    group(y + 8, 'MORE', '17 / 40', pics.slice(10, A ? 16 : 14).concat(A ? [] : pics.slice(14)));
  }
}
export function show(game, data) { if (!game.scene.getScene('Ach')) game.scene.add('Ach', Ach, false); game.scene.stop('Ach'); game.scene.start('Ach', data); }
