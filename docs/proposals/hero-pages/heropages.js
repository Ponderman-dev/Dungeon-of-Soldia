// HERO PAGES review (2026-12-26): its own file on the shared review page, above the other cards. Pictures = real screenshots
// (hp-<hero><n>.png, 390 x 844). Notes: db collection `heropages1`, docs layout / <hero id> { verdict, text }.
{
const COL = 'heropages1', KEY = 'soldia-heropages1';
const PAGES = [
  ["mage", "Mage", "The academy that expelled her, far away, with one light still on.", ["Classic", "Scholar", "Elder", "Mushroom Sage", "Genesis Mage"]],
  ["knight", "Knight", "The wall of the city he sealed, with one broken tower.", ["Classic", "Plate Knight", "Shieldbearer", "Dragon Knight", "Lion Knight", "Genesis Knight"]],
  ["berserker", "Berserker", "The war camps that threw him out.", ["Classic", "Iron Boar", "Genesis Berserker"]],
  ["rogue", "Rogue", "The lord\u2019s town at night, one window still lit.", ["Classic", "Night Blade", "Highwayman", "Fox Trickster", "Genesis Rogue"]],
  ["archer", "Archer", "The edge of her forest.", ["Classic", "Skytalon", "Genesis Archer"]],
  ["samurai", "Samurai", "The hill where he buried his master, under a red sun.", ["Classic", "House Guard", "Genesis Samurai"]],
  ["cleric", "Cleric", "The house of the dawn, with a candle in its window.", ["Classic", "Thornrose", "Genesis Cleric"]],
  ["necromancer", "Necromage", "The village graveyard, and a light in the crypt.", ["Classic", "Bone Lord", "Pumpkin Reaper", "Genesis Necromage"]],
  ["warden", "Warden", "The deep cells, and the chain he still carries.", ["Classic", "Dreadgate", "Genesis Warden"]],
  ["alchemist", "Alchemist", "His crooked workshop, smoking again.", ["Classic", "Viper", "Genesis Alchemist"]]];
let notes = {}, db = null; const dirty = new Set(), views = {}, timers = {};
try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const css = el('style'); css.textContent = `.hp{margin:0 0 28px;color:#f2ead8;font:16px/1.5 system-ui,sans-serif}.hp *{box-sizing:border-box;min-width:0}.hp h2{font-size:22px;line-height:1.2;margin:0;color:#f2ead8}.hp p{margin:0 0 10px;color:#c9c6d2;font-size:16px}
.hp .card{background:#1a2036;border:0;margin:0}.hp .top{display:block;padding:12px 14px 10px}.hp .in{padding:12px 14px 14px}.hp .verdict{display:flex;gap:6px;margin:12px 0 8px}.hp .verdict button{flex:1}
.hp button{font:inherit;font-size:15px;min-height:44px;min-width:44px;padding:8px 12px;color:#f2ead8;background:#2b3558;border:0;cursor:pointer}.hp button.on{background:#f0b84a;color:#1a1408;font-weight:700}.hp button:focus-visible,.hp textarea:focus-visible{outline:3px solid #fff;outline-offset:1px}
.hp textarea{display:block;width:100%;min-height:72px;font:inherit;color:#f2ead8;background:#0f1220;border:1px solid #46527e;padding:10px;resize:vertical}.hp .st{min-height:20px;font-size:13px;color:#c9c6d2}
.hp .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px;margin-top:14px}
.hp .shot{position:relative;touch-action:pan-y;user-select:none}.hp img{display:block;width:100%;max-width:390px;margin:0 auto;image-rendering:pixelated}
.hp .step{display:flex;align-items:center;gap:8px;padding:10px 14px 0}.hp .step b{flex:1;text-align:center}`;
const root = el('section', 'hp'), row = el('div', 'row');
root.append(css, el('h2', '', 'Hero pages: all ten'), el('p', '', 'One colour, one moon and one simple shape per hero. No crosses. Step through the skins with the arrows or a swipe.'), row);
function send(id) {
  const v = views[id]; if (!db) { v.st.textContent = 'Saved on this device only'; return; }
  const n = notes[id] || {}, sent = JSON.stringify(n); v.st.textContent = 'Saving...';
  db.collection(COL).doc(id).set({ verdict: n.verdict || '', text: n.text || '', updatedAt: new Date().toISOString() })
    .then(() => { if (JSON.stringify(notes[id] || {}) === sent) { dirty.delete(id); v.st.textContent = 'Saved'; } else send(id); }, () => { v.st.textContent = 'Could not save. Your note is kept on this device.'; });
}
function change(id, part, wait) {
  notes[id] = { ...(notes[id] || {}), ...part }; dirty.add(id); try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {}
  clearTimeout(timers[id]); timers[id] = setTimeout(() => send(id), wait);
}
function form(id, hint) {
  const box = el('div', 'in'), ver = el('div', 'verdict'), ta = el('textarea'), st = el('div', 'st');
  for (const [v, label] of [['keep', 'Yes'], ['change', 'Change'], ['drop', 'No']]) { const b = el('button', '', label); b.dataset.v = v; b.onclick = () => { change(id, { verdict: (notes[id] || {}).verdict === v ? '' : v }, 0); paint(); }; ver.append(b); }
  ta.id = 'hp-note-' + id; ta.placeholder = hint; ta.setAttribute('aria-label', hint); ta.oninput = () => { st.textContent = 'Typing...'; change(id, { text: ta.value }, 700); }; st.setAttribute('role', 'status');
  box.append(ver, ta, st); views[id] = { ver, ta, st }; return box;
}
function paint() { for (const [id, v] of Object.entries(views)) { const n = notes[id] || {}; for (const b of v.ver.children) { const on = b.dataset.v === n.verdict; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } if (document.activeElement !== v.ta) v.ta.value = n.text || ''; } }
for (const [id, name, story, skins] of PAGES) {
  const card = el('div', 'card'), top = el('div', 'top'), shot = el('div', 'shot'), img = el('img'), step = el('div', 'step'), prev = el('button', '', '\u2039'), label = el('b'), next = el('button', '', '\u203a'), words = el('div', 'in');
  let at = 1, x0 = null;
  const show = (d) => { at = (at + d + skins.length) % skins.length; img.src = `hp-${id}${at}.png`; img.alt = `${name} page showing the ${skins[at]} skin`; label.textContent = `${skins[at]} (${at + 1} of ${skins.length})`; };
  prev.setAttribute('aria-label', 'Previous skin'); next.setAttribute('aria-label', 'Next skin'); prev.onclick = () => show(-1); next.onclick = () => show(1);
  img.loading = 'lazy'; img.width = 390; img.height = 844; img.style.height = 'auto'; img.draggable = false;
  shot.onpointerdown = (e) => { x0 = e.clientX; }; addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 30) show(e.clientX < x0 ? 1 : -1); x0 = null; }); shot.onpointercancel = () => { x0 = null; };
  top.append(el('h2', '', name)); shot.append(img); step.append(prev, label, next); words.append(el('p', '', story)); show(0);
  card.append(top, shot, step, words, form(id, `The ${name}\u2019s background: what should change?`)); row.append(card);
}
const lay = el('div', 'card'), lt = el('div', 'top'), lp = el('div', 'in'), im = el('img');
im.src = 'hp-locked.png'; im.alt = 'The Mage page with a skin that is not earned yet'; im.width = 390; im.height = 844; im.style.height = 'auto';
lt.append(el('h2', '', 'The layout')); lp.append(el('p', '', 'A skin you do not own yet shows its goal. Nothing changes until WEAR is pressed; the green dot marks the skin worn now. The records are back on the page. DETAILS opens the story and skills.'));
lay.append(lt, im, lp, form('layout', 'The layout: what should change?')); row.append(lay);
const main = document.querySelector('main') || document.body; main.prepend(root); paint();
(async () => {
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) return;
  db.collection(COL).onSnapshot((snap) => { for (const d of snap.docs) if (!dirty.has(d.id)) { const v = d.data() || {}; notes[d.id] = { verdict: v.verdict || '', text: v.text || '' }; } paint(); }, () => {});
  for (const id of dirty) send(id);
})();
}
