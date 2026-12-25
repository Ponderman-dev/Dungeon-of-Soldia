// Square pixel sparks (rerollShow.js, resurrectShow.js): one graphics object draws them all on a 2px grid and removes itself.
const snap = (v) => Math.round(v / 2) * 2;
const between = (a, b) => a + Math.random() * (b - a);

// Sparks start anywhere in the box (x, y = its middle, w, h). speed [min, max] px/s outwards; angle [from, to] in degrees
// (default: all round); gravity px/s2; life [min, max] ms; inward = they fly from outside INTO the middle.
export function pixelBurst(scene, { x, y, w = 0, h = 0, colors, count, speed = [60, 220], angle = [0, 360], gravity = 0, life = [300, 700], size = [2, 5], depth = 0, parent = null, inward = false }) {
  const g = scene.add.graphics().setDepth(depth);
  if (parent) parent.add(g);
  const bits = Array.from({ length: count }, () => {
    const a = (between(...angle) * Math.PI) / 180, v = between(...speed), ms = between(...life);
    return { x: x + (Math.random() - 0.5) * w, y: y + (Math.random() - 0.5) * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ms, s: snap(between(...size)) || 2, c: Number(colors[Math.floor(Math.random() * colors.length)]) };
  });
  const long = Math.max(1, ...bits.map((b) => b.ms));
  scene.tweens.addCounter({ from: 0, to: long, duration: long, onUpdate: (tw) => {
    if (!g.active) return;
    g.clear();
    const now = tw.getValue();
    for (const b of bits) {
      if (now >= b.ms) continue;
      const k = now / b.ms, t = (inward ? (1 - k) * b.ms : now) / 1000, s = k > 0.7 && !inward ? 2 : b.s;
      g.fillStyle(b.c, inward ? k : 1).fillRect(snap(b.x + b.vx * t), snap(b.y + b.vy * t + (gravity * t * t) / 2), s, s);
    }
  }, onComplete: () => g.destroy() });
  return g;
}

// Hard-edged light rays turning slowly round (x, y), fading out.
export function pixelRays(scene, { x, y, r, color, count, ms, depth = 0, parent = null, alpha = 0.5 }) {
  const g = scene.add.graphics().setDepth(depth).setPosition(x, y);
  if (parent) parent.add(g);
  g.fillStyle(color, 1);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2, d = Math.PI / count / 2, far = r * (i % 2 ? 0.75 : 1);
    g.fillTriangle(0, 0, Math.cos(a - d) * far, Math.sin(a - d) * far, Math.cos(a + d) * far, Math.sin(a + d) * far);
  }
  g.setAlpha(alpha).setScale(0.3);
  scene.tweens.add({ targets: g, scale: 1, duration: ms * 0.4, ease: 'Quad.easeOut' });
  scene.tweens.add({ targets: g, angle: 28, alpha: 0, duration: ms, ease: 'Quad.easeIn', onComplete: () => g.destroy() });
  return g;
}
