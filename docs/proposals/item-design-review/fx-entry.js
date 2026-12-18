// The item effect looks, bundled into one plain script by vite.fx.config.js (window.SoldiaItemFx).
import { EFFECTS, drawEffect, Z, W, H } from './fx.js';
window.SoldiaItemFx = { EFFECTS: EFFECTS.map((e) => ({ id: e.id, title: e.title, desc: e.desc, loop: e.loop, opts: Object.fromEntries(Object.entries(e.opts).map(([k, o]) => [k, { note: o.note }])) })), drawEffect, Z, W, H };
