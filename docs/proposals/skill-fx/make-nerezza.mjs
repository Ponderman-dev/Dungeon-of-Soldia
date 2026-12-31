// NEREZZA on the shared review page: writes portals.js (its own file there, loaded by one <script> line before </body>). Now: clips of her first
// wave in the real game (nerezza-3.mp4, nerezza-4.mp4 next to it; filmed with scripts/dev/record-bosses.mjs ... portals) and the creatures of the wave.
// Notes: db `phase1`, doc `note` { text }. (Earlier rounds: `portals1`, `feeders1`.)
// Usage: node docs/proposals/skill-fx/make-nerezza.mjs <out/portals.js>
import fs from 'node:fs';
const root = new URL('../../../', import.meta.url).pathname, E = JSON.parse(fs.readFileSync(root + 'src/data/enemies.json', 'utf8')), W = E.kraken.waves;
const WHAT = {
  pearlCrab: 'New. Walks up and pinches. Stands in the way.', spitSeahorse: 'New. Stays back and spits freezing water.', lanternJelly: 'Floats up and stings. Melee hits on it can shock you.',
  reefShark: 'Big. Hits hard, makes heroes bleed.', harpooner: 'Drags your back hero to the front.', siren: 'Her song turns a hero on the squad.', deepAngler: 'Blinds the squad, then bites the weakest hero.',
};
const LIST = Object.keys(WHAT).map((id) => ({ id, name: E[id].name, what: WHAT[id], count: Math.round((W.list.filter((x) => x === id).length * 2 * W.ms) / W.everyMs / W.list.length), z: E[id].tier === 'fodder' ? 2 : 3, // (a fodder enemy is drawn smaller deep down)
  parts: Object.values(E[id].parts).map((p) => ({ x: p.x, y: p.y, rows: p.art.rows, pal: p.art.palette.map((c) => '#' + c.replace(/^0x|^#/, '')) })) }));
fs.writeFileSync(process.argv[2], `// NEREZZA (made by docs/proposals/skill-fx/make-nerezza.mjs)
{
const LIST = ${JSON.stringify(LIST)}, COL = 'phase1', KEY = 'soldia-phase1';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const css = el('style'); css.textContent = \`.np{margin:0 0 40px;color:#f2ead8;font:16px/1.5 system-ui,sans-serif}.np *{box-sizing:border-box;min-width:0}.np h2{font-size:28px;line-height:1.15;margin:0 0 6px}.np h3{font-size:18px;margin:24px 0 8px}.np p{margin:0;max-width:62ch}
.np .clips{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),390px));gap:20px 16px;margin:16px 0}.np video{display:block;width:100%;aspect-ratio:390/844;background:#0b0d1c}.np .cap{padding:8px 0 0;color:#c9c6d2}
.np .list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px 16px;max-width:900px}.np .one{display:grid;grid-template-columns:112px 1fr;gap:12px;align-items:center}.np canvas{display:block;width:112px;height:112px;background:#20203c}
.np textarea{display:block;width:100%;max-width:900px;min-height:88px;font:inherit;color:#f2ead8;background:#0f1220;border:1px solid #46527e;padding:10px;resize:vertical}.np .st{min-height:20px;font-size:13px;color:#c9c6d2}\`;
const root = el('section', 'np'), clips = el('div', 'clips'), list = el('div', 'list');
root.append(css, el('h2', '', 'Nerezza, first wave'), el('p', '', 'New: twice as many enemies, and the portals stand further back, beside her. Each clip ends when the portals are down and her shield falls.'), clips);
for (const [src, cap] of [['nerezza-3.mp4', 'Knight, Mage, Warden'], ['nerezza-4.mp4', 'Archer, Mage, Cleric']]) { const f = el('div'), v = el('video'); v.controls = true; v.playsInline = true; v.loop = true; v.preload = 'metadata'; v.src = src + '#t=8'; v.setAttribute('aria-label', cap); f.append(v, el('div', 'cap', cap)); clips.append(f); }
root.append(el('h3', '', 'The enemies in the wave'));
for (const d of LIST) { const one = el('div', 'one'), cv = el('canvas'), text = el('div'); cv.width = cv.height = 112; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', d.name); const k = cv.getContext('2d'), px = [];
  for (const p of d.parts) p.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') px.push([Math.round(p.x - r.length / 2) + x, Math.round(p.y - p.rows.length / 2) + y, p.pal[parseInt(c, 36)]]); }));
  const xs = px.map((q) => q[0]), ys = px.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1, z = Math.max(1, Math.min(d.z, Math.floor(108 / Math.max(w, h))));
  for (const [x, y, c] of px) { k.fillStyle = c; k.fillRect(Math.floor((112 - w * z) / 2) + (x - x0) * z, Math.floor((112 - h * z) / 2) + (y - y0) * z, z, z); }
  const b = el('strong', '', d.name + ', up to ' + d.count); text.append(b, el('div', '', d.what)); one.append(cv, text); list.append(one); }
root.append(list, el('h3', '', 'Your notes'));
const ta = el('textarea'), st = el('div', 'st'); st.setAttribute('role', 'status'); ta.id = 'np-note'; ta.setAttribute('aria-label', 'Your notes on the first wave'); ta.placeholder = 'More enemies? Fewer? Too messy?';
let db = null, dirty = false, timer; try { ta.value = localStorage.getItem(KEY) || ''; } catch (e) {}
function send() { if (!db) { st.textContent = 'Saved on this device only'; return; } const text = ta.value; st.textContent = 'Saving...';
  db.collection(COL).doc('note').set({ text, updatedAt: new Date().toISOString() }).then(() => { if (ta.value === text) { dirty = false; st.textContent = 'Saved'; } }).catch(() => { st.textContent = 'Not saved, try again'; }); }
ta.oninput = () => { dirty = true; st.textContent = 'Typing...'; try { localStorage.setItem(KEY, ta.value); } catch (e) {} clearTimeout(timer); timer = setTimeout(send, 700); };
root.append(ta, st); (document.querySelector('main') || document.body).prepend(root);
(async () => { try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; } if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (d.id === 'note' && !dirty) ta.value = (d.data() || {}).text || ''; }); })();
}
`);
