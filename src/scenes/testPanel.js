// TEST ONLY (left out of the store build: npm run build:release never starts DebugScene): an HTML panel over the game to jump to any floor (the squad
// keeps its levels, items and skill pages; dead heroes come back), pick what that floor is (a fight or a room),
// give any item to a hero, level everyone up and heal. Opened by the 'TEST: tools' button (DebugScene).
import rawItems from '../data/items.json';
import rarities from '../data/rarities.json';
import roomRules from '../data/rooms.json';
import heroDefs from '../data/heroes.json';
import { loadProgress, saveProgress, recordRun } from '../systems/progress.js';
import { resetTutorial } from '../systems/tutorial.js';
import tokenRules from '../data/tokens.json';
import { tokensLeft, rerollsLeft } from '../systems/tokens.js';

const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary'];
let panel = null;

const css = (c) => `#${Number(c).toString(16).padStart(6, '0')}`;

export function toggleTestPanel(game) {
  if (panel) { panel.remove(); panel = null; return; }
  panel = document.createElement('div');
  panel.style.cssText =
    'position:fixed;left:50%;top:44px;transform:translateX(-50%);width:min(370px,calc(100vw - 16px));max-height:calc(100vh - 56px);' +
    'overflow:auto;background:#000;border:2px solid #ffe08a;color:#fff;font:12px monospace;padding:10px;box-sizing:border-box;z-index:10;';
  document.body.appendChild(panel);
  const battle = () => {
    const s = game.scene.getScene('Battle');
    return s && game.scene.isActive('Battle') && s.state ? s : null;
  };
  const btn = 'background:#222;color:#ffe08a;border:1px solid #ffe08a;font:12px monospace;padding:6px 8px;cursor:pointer;';
  const field = 'background:#111;color:#fff;border:1px solid #888;font:12px monospace;padding:5px;';
  const rooms = Object.entries(roomRules.kinds).map(([k, r]) => `<option value="${k}">${r.name} (${k})</option>`).join('');
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <b style="color:#ffe08a">TEST TOOLS</b><button data-a="close" style="${btn}">X</button></div>
    <div data-r="msg" style="color:#6ee07a;min-height:14px;margin-bottom:6px"></div>
    <div style="margin-bottom:10px">
      Floor <input data-r="floor" type="number" min="1" value="20" style="${field}width:64px">
      <select data-r="room" style="${field}max-width:170px"><option value="">normal (game picks)</option><option value="fight">fight</option>${rooms}</select>
      <button data-a="jump" style="${btn}margin-top:6px">Go to floor</button>
    </div>
    <div style="margin-bottom:10px"><button data-a="level" style="${btn}">All heroes +1 level</button>
      <button data-a="heal" style="${btn}">Heal all</button></div>
    <div style="margin-bottom:10px"><button data-a="tutorial" style="${btn}">Replay HOW TO PLAY (back to camp)</button></div>
    <div style="margin-bottom:10px"><button data-a="tokens" style="${btn}">+5 reroll tokens</button>
      <button data-a="res" style="${btn}">+1 resurrection</button>
      <button data-a="fall" style="${btn}">Squad falls now</button>
      <button data-a="seeker" style="${btn}">Seeker owner on / off</button>
      <button data-a="quests" style="${btn}">Quest progress (one good run)</button></div>
    <div style="margin-bottom:6px">Give to <select data-r="hero" style="${field}"></select>
      <input data-r="find" placeholder="search item" style="${field}width:120px"></div>
    <div data-r="items"></div>`;
  const $ = (r) => panel.querySelector(`[data-r="${r}"]`);
  const say = (t, bad = false) => { $('msg').textContent = t; $('msg').style.color = bad ? '#ff7a5a' : '#6ee07a'; };

  const fillHeroes = () => {
    const s = battle();
    $('hero').innerHTML = s ? s.state.heroes.map((h) => `<option value="${h.uid}">${h.def.name}${h.alive ? '' : ' (dead)'}</option>`).join('') : '<option>no run</option>';
  };
  const items = Object.entries(rawItems)
    .map(([id, d]) => ({ id, ...d }))
    .sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.name.localeCompare(b.name));
  const fillItems = () => {
    const q = $('find').value.trim().toLowerCase();
    $('items').innerHTML = items
      .filter((it) => !q || it.name.toLowerCase().includes(q) || it.rarity.includes(q))
      .map((it) => `<div data-item="${it.id}" style="border-left:4px solid ${css(rarities[it.rarity].color)};padding:5px 6px;margin:3px 0;background:#151515;cursor:pointer">
        <b style="color:${css(rarities[it.rarity].color)}">${it.name}</b> <span style="color:#8a8a9a">${it.rarity}</span><br><span style="color:#ccc">${it.description || ''}</span></div>`)
      .join('');
  };
  fillHeroes();
  fillItems();
  $('find').addEventListener('input', fillItems);

  panel.addEventListener('click', (ev) => {
    const s = battle();
    const row = ev.target.closest('[data-item]');
    if (row) {
      if (!s) return say('Start a run first', true);
      const hero = s.state.heroes.find((h) => String(h.uid) === $('hero').value);
      if (!hero || !hero.alive) return say('That hero is dead (Go to floor brings them back)', true);
      s.giveItem(row.dataset.item, hero.uid);
      return say(`Gave ${rawItems[row.dataset.item].name} to ${hero.def.name}`);
    }
    const a = ev.target.dataset.a;
    if (a === 'close') return toggleTestPanel(game);
    if (!a) return;
    if (a === 'tutorial') { // the first-run tips again: the save's tutorial is reset, the run (if any) is dropped, the camp opens
      const p = loadProgress();
      resetTutorial(p);
      saveProgress(p);
      for (const k of ['Battle', 'Reward', 'Puzzle', 'Merchant', 'Gamble', 'Pause', 'Tutorial', 'Squad', 'GameOver', 'Settings', 'Base', 'Title']) game.scene.stop(k);
      game.scene.start('Base', { fromTitle: true });
      return toggleTestPanel(game);
    }
    if (a === 'res') {
      const p = loadProgress();
      p.tokens.resurrect += 1;
      saveProgress(p);
      return say(`Resurrections now: ${tokensLeft(p, tokenRules, 'resurrect')} (offered on the defeat screen)`);
    }
    if (a === 'quests') { // as if a good run had just ended; the Quests page gives what is done when it opens
      const p = loadProgress(), ids = heroDefs.map((h) => h.id);
      recordRun(p, { floor: 60, kills: 230, bosses: ['test', 'test'], heroStats: ids.map((id) => ({ id, fellFloor: 60, kills: 60 })) });
      p.stats.bossIds = p.stats.bossIds.filter((id) => id !== 'test');
      p.deeds.elites += 5;
      saveProgress(p);
      return say('+60 kills and +59 floors for every hero, +2 bosses. Open QUESTS in the camp');
    }
    if (a === 'tokens' || a === 'seeker') { // seen on the next reward screen
      const p = loadProgress();
      if (a === 'tokens') p.tokens.reroll += 5; else p.seeker = !p.seeker;
      saveProgress(p);
      return say(`Seeker owner: ${p.seeker ? 'yes' : 'no'}. Rerolls now: ${rerollsLeft(p, tokenRules)}`);
    }
    if (!s) return say('Start a run first', true);
    if (a === 'jump') {
      const floor = Math.max(1, Math.floor(Number($('floor').value) || 1));
      s.testJump(floor, $('room').value || null);
      say(`Floor ${floor}`);
      setTimeout(fillHeroes, 300);
    } else if (a === 'fall') { // the real defeat: the fight sees them dead and ends the run
      if (!s.testFall()) return say('Only during a fight', true);
      say('The squad fell');
    } else if (a === 'level') {
      s.testLevelUp();
      say('Everyone +1 level');
    } else if (a === 'heal') {
      s.testHeal();
      say('Everyone healed');
    }
  });
}

// TEST ONLY: a small speed readout (top left), to see how smooth the game runs on a real phone. Per second:
// fps = pictures drawn, slow = the longest wait between two pictures (ms; 17 = perfect at 60), game = how long the
// game itself needed for its slowest picture (ms). Second line: the device (drawing mode, screen, cores).
let fpsBox = null;
export function toggleFps(game) {
  if (fpsBox) { cancelAnimationFrame(fpsBox.raf); game.step = fpsBox.step; game.loop.callback = fpsBox.step; fpsBox.el.remove(); fpsBox = null; return; }
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:2px;top:2px;background:rgba(0,0,0,.75);color:#6ee07a;font:11px monospace;padding:3px 5px;z-index:11;pointer-events:none;white-space:pre';
  document.body.appendChild(el);
  const step = game.step;
  let work = 0;
  const timed = function (time, delta) { const a = performance.now(); step.call(game, time, delta); work = Math.max(work, performance.now() - a); };
  game.step = timed; game.loop.callback = timed;
  const device = `${game.renderer.gl ? 'webgl' : 'canvas'} ${screen.width}x${screen.height}@${window.devicePixelRatio} cores ${navigator.hardwareConcurrency || '?'}`;
  let frames = 0, slow = 0, last = performance.now(), mark = last, worstFps = 999;
  fpsBox = { el, step, raf: 0 };
  // SLOW MOMENTS (session 75): the last few frames that took over 50 ms, each with WHERE the game was (the screens open,
  // the fight's mode, the reward screen's step) and how much of the wait was the game's own work ('game'; the rest =
  // the browser / graphics card). The user screenshots this after a stutter, so the slow step is known, not guessed.
  const slowLog = [];
  let frameWork = 0;
  const timedLog = function (time, delta) { const a = performance.now(); step.call(game, time, delta); frameWork = performance.now() - a; work = Math.max(work, frameWork); };
  game.step = timedLog; game.loop.callback = timedLog;
  const where = () => {
    const names = game.scene.getScenes(true).map((sc) => sc.scene.key);
    const b = game.scene.getScene('Battle'), r = game.scene.getScene('Reward');
    return `${names.join('+')}${b && b.mode ? ` ${b.mode}` : ''}${names.includes('Reward') && r.step ? ` ${r.step}${r.closing ? ' closing' : ''}` : ''}`;
  };
  const tick = (now) => {
    if (now - last > 50) { slowLog.push(`${(now - last).toFixed(0)}ms (game ${frameWork.toFixed(0)}) ${where()}`); if (slowLog.length > 6) slowLog.shift(); }
    frames++; slow = Math.max(slow, now - last); last = now;
    if (now - mark >= 1000) {
      const fps = Math.round((frames * 1000) / (now - mark));
      worstFps = Math.min(worstFps, fps);
      el.textContent = `fps ${fps} (lowest ${worstFps})  slow ${slow.toFixed(0)}ms  game ${work.toFixed(0)}ms\n${device}${slowLog.length ? `\nslow moments (newest last):\n${slowLog.join('\n')}` : ''}`;
      el.style.color = fps >= 50 ? '#6ee07a' : fps >= 30 ? '#ffe08a' : '#ff7a5a';
      frames = 0; slow = 0; work = 0; mark = now;
    }
    if (fpsBox) fpsBox.raf = requestAnimationFrame(tick);
  };
  fpsBox.raf = requestAnimationFrame(tick);
}
