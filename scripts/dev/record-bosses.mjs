// Films boss fights from the REAL game as phone-sized mp4s (1170x2532, 60 fps, with the game's own sound).
// The game's clock is stepped by hand, exactly 1/60 s per picture, so a slow computer never makes a choppy video.
// Only WINS are kept (a lost fight is tried again, 4 times at most). Needs the pre-installed Playwright and ffmpeg.
// node scripts/dev/record-bosses.mjs <outDir> [floors=80,100,120,140,160] [runs=1,2,3,4,5] [atOnce=3]
// The squads: boss-squads.json (5 per boss, made 2026-12-25: levels like the smart player's real runs at that floor, items
// and pages from a reward every floor, the heroes kept alive on the way up). Keep them: the same squads make fair
// before / after videos. A fifth word `portals`: the squads fight Nerezza (floor 180) and the film stops as her first wave is over. About 4-6 minutes per video, 3 at once. Keep outDir OUT of the repo.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const [outArg, floors, runs, atOnce, wave] = process.argv.slice(2); // wave: `portals` = Nerezza's first wave only (see the top)
if (!outArg) { console.log('usage: node scripts/dev/record-bosses.mjs <outDir> [floors] [runs] [atOnce] [portals]'); process.exit(1); }
const OUT = path.resolve(outArg), list = (s) => s && s.split(',').map(Number);
const jobs = JSON.parse(fs.readFileSync(new URL('./boss-squads.json', import.meta.url)))
  .filter((j) => (!floors || list(floors).includes(j.floor)) && (!runs || list(runs).includes(Number(j.name.match(/run(\d+)$/)[1]))));
if (wave === 'portals') for (const j of jobs) { j.squadOf = j.floor; j.floor = 180; j.name = `nerezza-${j.name}`; j.untilOpen = true; j.room = process.env.ROOM && `data:image/png;base64,${fs.readFileSync(process.env.ROOM).toString('base64')}`; }
fs.mkdirSync(OUT, { recursive: true });
process.env.VITE_TESTER = '1'; // no TEST buttons in the picture
const vite = await createServer({ root: new URL('../..', import.meta.url).pathname, logLevel: 'error', server: { port: 5199 } });
await vite.listen();
const PORT = vite.httpServer.address().port;
const sinks = {}; // job name -> { ff, pcm }
const srv = http.createServer((q, r) => {
  r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*');
  if (q.method === 'OPTIONS') return r.end();
  const [, name, kind] = q.url.split('/'), sink = sinks[name], parts = [];
  q.on('data', (c) => parts.push(c)); q.on('end', () => {
    const b = Buffer.concat(parts);
    if (kind === 'wav') { fs.writeFileSync(sink.pcm, b); return r.end(); }
    if (sink.ff.stdin.write(b)) r.end(); else sink.ff.stdin.once('drain', () => r.end());
  });
}).listen(0);
await new Promise((ok) => srv.on('listening', ok));
const SP = srv.address().port;

// Runs before the game loads: a clock we can take over, and sound that is written down instead of played.
function shim() {
  const realNow = performance.now.bind(performance), realDate = Date.now.bind(Date);
  const V = (window.__V = { on: false, now: 0, date0: 0, t0: 0, pending: 0, live: [] });
  performance.now = () => (V.on ? V.now : realNow());
  Date.now = () => (V.on ? V.date0 + V.now - V.t0 : realDate());
  V.take = () => { V.now = V.t0 = realNow(); V.date0 = realDate(); V.on = true; };
  let off = null;
  const O = window.OfflineAudioContext;
  V.audio = () => (off ||= new O(2, 48000 * 260, 48000));
  const cache = new Map();
  class AC {
    get currentTime() { return V.on ? (V.now - V.t0) / 1000 : 0; }
    get state() { return V.on ? 'running' : 'suspended'; }
    get destination() { return V.audio().destination; }
    get sampleRate() { return 48000; }
    resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } addEventListener() {}
    createGain() { return V.audio().createGain(); }
    decodeAudioData(b) {
      V.pending++;
      return V.audio().decodeAudioData(b).finally(() => { V.pending--; });
    }
    createBufferSource() {
      const s = V.audio().createBufferSource(), self = this, start = s.start.bind(s);
      let ended = null;
      Object.defineProperty(s, 'onended', { set(f) { ended = f; }, get() { return ended; } });
      s.start = (when = 0) => {
        const at = Math.max(when, self.currentTime); start(at);
        if (!s.loop) V.live.push({ end: at + s.buffer.duration / s.playbackRate.value, f: () => ended && ended() });
      };
      return s;
    }
  }
  window.AudioContext = window.webkitAudioContext = AC;
}

// Plays and films one fight. Returns { won, secs, alive }.
async function film({ job, port }) {
  const g = window.__game, V = window.__V, STEP = 1000 / 60;
  g.loop.stop(); 
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  g.registry.set('squadIds', job.heroes.map((h) => h.id));
  g.registry.set('testJump', { floor: job.floor, heroes: job.heroes });
  if (job.room) { await new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width / 3; c.height = i.height / 3; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(i, 0, 0, c.width, c.height); g.textures.addCanvas('roomPic', c); ok(); }; i.src = job.room; }); g.scene.getScene('Battle').floorKey = () => 'roomPic'; }
  V.take();
  window.dispatchEvent(new Event('pointerup')); // the first tap unlocks the game's sound
  g.scene.start('Battle');
  const gl = g.renderer.gl, W = g.canvas.width, H = g.canvas.height, N = 6;
  let buf = new Uint8Array(W * H * 4 * N), n = 0, wait = null, frames = 0, lastTap = 0, fightFrom = 0, fightTo = 0, endAt = 0;
  const post = (body, kind = 'pic') => fetch(`http://localhost:${port}/${job.name}/${kind}`, { method: 'POST', body });
  const tick = async () => {
    V.now += STEP;
    const t = (V.now - V.t0) / 1000;
    V.live = V.live.filter((l) => (l.end <= t ? (l.f(), false) : true));
    g.loop.time = g.loop.now = V.now; g.loop.delta = g.loop.rawDelta = STEP; g.loop.frame++;
    g.step(V.now, STEP);
  };
  for (;;) {
    await tick();
    const sc = g.scene.getScene('Battle');
    if (sc.state) {
      gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf.subarray(n * W * H * 4, (n + 1) * W * H * 4));
      frames++;
      if (++n === N) { await wait; wait = post(buf); buf = new Uint8Array(W * H * 4 * N); n = 0; }
    }
    await new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = ok; c.port2.postMessage(0); });
    while (V.pending) await new Promise((ok) => setTimeout(ok, 2));
    if (!sc.state) continue;
    // The player: boss objects first, else the weakest enemy; one skill tap at a time, about 4 a second.
    if (sc.mode === 'fighting') {
      fightFrom ||= V.now; fightTo = V.now;
      const s = sc.state;
      if (!s.allEnemiesDead() && !s.allHeroesDead()) {
        const obj = s.enemies.find((e) => e.alive && e.def.object && !s.untargetable(e));
        if (obj) { if (s.focusUnit !== obj) s.setFocus(obj.uid); }
        else if (!s.focusUnit) { const l = s.enemies.filter((e) => e.alive && !s.untargetable(e)); if (l.length) s.setFocus(l.reduce((a, b) => (b.hp < a.hp ? b : a)).uid); }
        if (V.now - lastTap > 230) {
          search: for (const h of s.heroes) for (let i = 0; h.alive && i < h.skills.length; i++) {
            const ev = s.castSkill(h.uid, i);
            if (ev && ev.length) { sc.showEvents(ev); lastTap = V.now; break search; }
          }
        }
      }
    }
    if (job.untilOpen && sc.state.enemies.some((e) => e.tide && e.tide.part === 'open')) { endAt ||= V.now; if (V.now - endAt > 2500) break; }
    if (sc.mode === 'lost') return { won: false, secs: (fightTo - fightFrom) / 1000 };
    if (g.scene.isActive('Reward')) endAt ||= V.now; // the fight, the boss's death and 'Floor cleared' are over
    if (endAt && !job.untilOpen) break;
    if (frames > 60 * 200) return { won: false, secs: 200, tooLong: true };
  }
  await wait; if (n) await post(buf.subarray(0, n * W * H * 4));
  const a = await V.audio().startRendering(), L = a.getChannelData(0), R = a.getChannelData(1), len = Math.min(a.length, Math.round(frames / 60 * 48000));
  const pcm = new Float32Array(len * 2); for (let i = 0; i < len; i++) { pcm[2 * i] = L[i]; pcm[2 * i + 1] = R[i]; }
  await post(pcm, 'wav');
  const s = g.scene.getScene('Battle').state;
  return { won: true, secs: (fightTo - fightFrom) / 1000, alive: s.heroes.filter((h) => h.alive).length, total: frames / 60 };
}

const browser = await chromium.launch({ args: ['--disable-background-timer-throttling'] });
async function record(job) {
  for (let k = 1; k <= (job.tries || 4); k++) {
    const t0 = Date.now(), ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(shim);
    await p.goto(`http://localhost:${PORT}/`);
    await p.waitForFunction(() => window.__game && window.__game.scene.isActive('Title'), null, { timeout: 60000 });
    await p.waitForTimeout(1500);
    const mp4 = path.join(OUT, `${job.name}.mp4`), v = path.join(OUT, `${job.name}.v.mp4`), pcm = path.join(OUT, `${job.name}.pcm`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb0', '-s', '390x844', '-r', '60', '-i', '-', '-vf', 'vflip,scale=1170:2532:flags=neighbor', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '25', '-pix_fmt', 'yuv420p', '-threads', '2', v], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((ok) => ff.on('close', ok));
    sinks[job.name] = { ff, pcm };
    let r; try { r = await p.evaluate(film, { job, port: SP }); } catch (e) { r = { won: false, error: e.message.slice(0, 300) }; }
    ff.stdin.end(); await done; await ctx.close();
    if (r.won) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', v, '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', pcm, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]);
    for (const f of [v, pcm]) fs.rmSync(f, { force: true });
    console.log(JSON.stringify({ name: job.name, try: k, ...r, errors, took: Math.round((Date.now() - t0) / 1000), mb: r.won ? +(fs.statSync(mp4).size / 1e6).toFixed(1) : 0 }));
    if (r.won) break;
  }
}
await Promise.all(Array.from({ length: Number(atOnce) || 3 }, async () => { while (jobs.length) await record(jobs.shift()); }));
await browser.close(); srv.close(); await vite.close(); process.exit(0);
