// The picture behind a hero on their page: src/assets/scenes/<heroId>.png (98 x 75, drawn by scripts/art/hero-backs/make.mjs),
// shown at a whole-number scale. Files are packed into the game code (Vite `?inline`, like the sounds): no fetch, so the one-file
// preview page has them too.
const files = import.meta.glob('../assets/scenes/*.png', { eager: true, query: '?inline', import: 'default' });

export const heroSceneKey = (id) => 'scene_' + id;

// The picture of hero `id`, its top-left at (x, y). Returns the Image (empty until the picture is decoded the first time; then it
// shows by itself).
export function heroScene(scene, id, x, y, scale) {
  const key = heroSceneKey(id), url = files[`../assets/scenes/${id}.png`];
  const img = scene.add.image(x, y, '__MISSING').setOrigin(0).setScale(scale).setVisible(false);
  const show = () => { if (img.scene) img.setTexture(key).setVisible(true); }; // (not if the page was closed before it was ready)
  if (!url) return img;
  if (scene.textures.exists(key)) show();
  else {
    const el = new Image();
    el.onload = () => { if (!scene.textures.exists(key)) scene.textures.addImage(key, el); show(); };
    el.src = url;
  }
  return img;
}
