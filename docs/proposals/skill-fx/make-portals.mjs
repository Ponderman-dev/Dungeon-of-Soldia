// NEREZZA'S PORTALS on the shared review page: writes portals.js (its own file there, loaded by one <script> line before </body>).
// Each look plays in her room (floor-180.png of that page) with sea creatures from enemies.json walking out, drawn like make-anim-review.mjs.
// Notes: db `portals1`, doc `pick` { verdict 'A' / 'B' / 'C', text }.   Usage: node docs/proposals/skill-fx/make-portals.mjs <out/portals.js>
import fs from 'node:fs';
const root = new URL('../../../', import.meta.url).pathname, read = (f) => fs.readFileSync(root + f, 'utf8');
const E = JSON.parse(read('src/data/enemies.json')), clips = read('src/systems/animClips.js');
const cut = (name) => { const a = clips.indexOf('export function ' + name); return clips.slice(a + 7, clips.indexOf('\n}', a) + 2); };
const IDS = ['lanternJelly', 'harpooner', 'reefShark', 'lanternJelly', 'reefShark', 'harpooner'];
const crowd = Object.fromEntries([...new Set(IDS)].map((id) => [id, { parts: E[id].parts, walk: E[id].anims.walk, fly: E[id].flying ? E[id].hover || 30 : 0 }]));
fs.writeFileSync(process.argv[2], `// NEREZZA'S PORTALS (made by docs/proposals/skill-fx/make-portals.mjs)
{
${cut('easeValue')}
${cut('sampleTrack')}
${cut('samplePose')}
const LOOKS = ${read('docs/proposals/art-redraw/kraken/portals.json')}, IDS = ${JSON.stringify(IDS)}, CROWD = ${JSON.stringify(crowd)};
const COL = 'portals1', KEY = 'soldia-portals1', Z = 3;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const css = el('style'); css.textContent = \`.np{margin:0 0 40px;color:#f2ead8;font:16px/1.5 system-ui,sans-serif}.np *{box-sizing:border-box;min-width:0}.np h2{font-size:28px;line-height:1.15;margin:0 0 6px}.np h3{font-size:18px;margin:0}.np p{margin:0;color:#c9c6d2}
.np .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px 16px;margin:16px 0}.np .card{background:#1a2036}.np .in{padding:12px 14px}.np canvas{display:block;width:100%;max-width:390px;height:auto;margin:0 auto;image-rendering:pixelated}
.np button{display:block;width:calc(100% - 28px);margin:12px 14px 14px;font:inherit;min-height:44px;color:#f2ead8;background:#2b3558;border:0;cursor:pointer}.np button.on{background:#f0b84a;color:#1a1408;font-weight:700}.np button:focus-visible,.np textarea:focus-visible{outline:3px solid #fff;outline-offset:1px}
.np textarea{display:block;width:100%;min-height:72px;font:inherit;color:#f2ead8;background:#0f1220;border:1px solid #46527e;padding:10px;resize:vertical}.np .st{min-height:20px;font-size:13px;color:#c9c6d2}\`;
const pic = (rows, pal) => { const c = el('canvas'); c.width = rows[0].length; c.height = rows.length; const k = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { k.fillStyle = '#' + pal[parseInt(ch, 36)].replace('0x', ''); k.fillRect(x, y, 1, 1); } })); return c; };
for (const q of Object.values(CROWD)) q.list = Object.entries(q.parts).map(([name, p]) => ({ name, p, pics: [p.art.rows, ...(p.frames || [])].map((r) => pic(r, p.art.palette)), ax: (p.anchor || [p.w / 2])[0], ay: (p.anchor || [0, p.h / 2])[1] }));
function creature(k, q, x, y, t) {
  const ps = samplePose(q.walk, t % q.walk.length);
  for (const g of q.list) { const o = ps[g.name] || { x: 0, y: 0, angle: 0 }, c = g.pics[o.frame || 0] || g.pics[0];
    k.save(); k.translate(Math.round(x + (g.p.x - c.width / 2 + g.ax + o.x) * Z), Math.round(y + (g.p.y - c.height / 2 + g.ay + o.y) * Z)); k.rotate((o.angle * Math.PI) / 180); k.drawImage(c, Math.round(-g.ax * Z), Math.round(-g.ay * Z), c.width * Z, c.height * Z); k.restore(); }
}
const root = el('section', 'np'), row = el('div', 'row'), room = new Image(), stages = []; room.src = 'floor-180.png';
root.append(css, el('h2', '', 'Nerezza the Abyss Kraken: her portals'), el('p', '', 'One on the left, one on the right. Your own sea creatures walk out in rows. Pick one.'), row);
const CYCLE = 9000, LX = 52, FY = 520;
function draw(s, now) {
  const k = s.cv.getContext('2d'), o = s.look, t = now % CYCLE; k.imageSmoothingEnabled = false; k.fillStyle = '#0b0d1c'; k.fillRect(0, 0, 390, 560);
  if (room.complete && room.naturalWidth) k.drawImage(room, 0, 200, 390, 560, 0, 0, 390, 560);
  const top = 200, grow = t < 600 ? Math.floor(t / 120) : t > CYCLE - 700 ? Math.max(0, Math.floor((CYCLE - 100 - t) / 120)) : -1;
  const f = grow >= 0 && grow < o.open ? grow : o.open + (Math.floor(now / 110) % o.loop), g = s.pics[f];
  for (const side of [0, 1]) { k.save(); if (side) { k.translate(390, 0); k.scale(-1, 1); } k.drawImage(g, LX - (o.w * Z) / 2, FY - top - o.foot * Z, o.w * Z, o.h * Z); k.restore(); }
  const walkers = [];
  IDS.forEach((id, i) => { const side = i % 2, u = (t - 1100 - Math.floor(i / 2) * 1700) / 1000; if (u < 0) return;
    const x = LX + Math.min(u * 12, 18), y = FY - 12 + Math.min(u * 38, 200 - Math.floor(i / 2) * 62); walkers.push([y, side ? 390 - x : x, id, u]); });
  walkers.sort((a, b) => a[0] - b[0]);
  const end = Math.min(1, Math.max(0, (CYCLE - 200 - t) / 500));
  for (const [y, x, id, u] of walkers) { const q = CROWD[id]; k.globalAlpha = Math.min(1, u * 2.5, end); k.fillStyle = 'rgba(0,0,0,.35)'; k.fillRect(Math.round(x) - 24, y - top - 3, 48, 6); creature(k, q, x, y - top - q.fly, now + x); k.globalAlpha = 1; }
}
let note = {}, db = null, dirty = false, timer; try { note = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const box = el('div', 'card'), inn = el('div', 'in'), ta = el('textarea'), st = el('div', 'st'); st.setAttribute('role', 'status'); ta.id = 'np-note'; ta.placeholder = 'What should change? (size, colours, a detail from another one...)'; ta.setAttribute('aria-label', 'What should change?');
function send() { if (!db) { st.textContent = 'Saved on this device only'; return; } const sent = JSON.stringify(note); st.textContent = 'Saving...';
  db.collection(COL).doc('pick').set({ verdict: note.verdict || '', text: note.text || '', updatedAt: new Date().toISOString() }).then(() => { if (JSON.stringify(note) === sent) { dirty = false; st.textContent = 'Saved'; } else send(); }, () => { st.textContent = 'Could not save. Your note is kept on this device.'; }); }
function change(part, wait) { note = { ...note, ...part }; dirty = true; try { localStorage.setItem(KEY, JSON.stringify(note)); } catch (e) {} clearTimeout(timer); timer = setTimeout(send, wait); }
const paint = () => { for (const s of stages) { const on = note.verdict === s.look.id; s.b.classList.toggle('on', on); s.b.setAttribute('aria-pressed', String(on)); s.b.textContent = on ? 'Picked ' + s.look.id : 'Pick ' + s.look.id; } if (document.activeElement !== ta) ta.value = note.text || ''; };
for (const look of LOOKS) {
  const card = el('div', 'card'), words = el('div', 'in'), cv = el('canvas'), b = el('button'); cv.width = 390; cv.height = 560; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', look.name + ': sea creatures walk out of it in her room');
  words.append(el('h3', '', look.id + ': ' + look.name), el('p', '', look.idea)); b.onclick = () => { change({ verdict: note.verdict === look.id ? '' : look.id }, 0); paint(); };
  card.append(words, cv, b); row.append(card); stages.push({ look, cv, b, pics: look.frames.map((r) => pic(r, look.palette)), seen: true });
}
ta.oninput = () => { st.textContent = 'Typing...'; change({ text: ta.value }, 700); }; inn.append(ta, st); box.append(inn); root.append(box);
(document.querySelector('main') || document.body).prepend(root); paint();
const eye = new IntersectionObserver((list) => { for (const e of list) stages.find((s) => s.cv === e.target).seen = e.isIntersecting; }); for (const s of stages) eye.observe(s.cv);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let last = 0;
(function tick(now) { if (now - last > 30) { last = now; for (const s of stages) if (s.seen) draw(s, still ? 5200 : now); } requestAnimationFrame(tick); })(performance.now());
(async () => { try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; } if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (d.id === 'pick' && !dirty) { const v = d.data() || {}; note = { verdict: v.verdict || '', text: v.text || '' }; } paint(); }, () => {}); if (dirty) send(); })();
}
`);
