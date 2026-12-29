// ONE PICTURE AT A TIME, on every device (session of 2026-12-29). Phaser packs up to 16 pictures into one drawing batch on
// computers (on phones it already draws one at a time). Its drawing program then finds each pixel's picture with an exact
// `==` on a number the graphics card has interpolated: a tiny rounding error and no picture matches, so triangles and
// strips went missing from the heroes. One picture per batch = the way phones draw, and nothing can be mixed up.
// Called by BootScene (earlier, right after `new Phaser.Game`, the renderer is not ready and Phaser sets it back).
// It costs a few more draw calls (about 30 -> 70 a frame), which a computer does not notice.
export function drawOneByOne(game) {
  const nodes = game.renderer && game.renderer.renderNodes;
  if (nodes && nodes.setMaxParallelTextureUnits) nodes.setMaxParallelTextureUnits(1); // (not there without WebGL)
}

// How many different pictures one batch may hold right now: warmUp.js builds one drawing program per count up to this.
export function picturesPerBatch(game) {
  const r = game.renderer;
  return (r && r.renderNodes && r.renderNodes.maxParallelTextureUnits) || (r && r.maxTextures) || 0;
}
