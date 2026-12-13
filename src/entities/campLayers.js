// THE CAMP'S PICTURES, worked out ONCE. The camp floor, its darkness, every prop, the fire and the tab icons never
// change, but BaseScene worked all their pixels out again on every visit (and made the textures on the first one, a
// long frame as the title slid away). Here each layer is worked out once and kept; warmCamp() makes the textures at
// loading (entities/warmUp.js). Keys are the texture keys BaseScene draws with.
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import camp from '../data/camp.json';
import floorArt from '../data/floorArt.json';
import dungeons from '../data/dungeons.json';
import { openFloor, darkLayer, fireLayers, propLayer, blendProp } from '../systems/campArt.js';
import { layerTexture } from './pixelLayer.js';

let made = null;
export function campLayers() {
  if (made) return made;
  const P = camp.pixel, L = camp.propLook;
  const width = Math.ceil(GAME_WIDTH / P), height = Math.ceil(GAME_HEIGHT / P);
  const defs = {}; // a prop blended toward the floor's colour (propLook), once per kind
  const props = camp.place.map(([name, x, y, flip]) => {
    const def = defs[name] || (defs[name] = blendProp(camp.props[name], L.toward, L.mix));
    return { name, x, y, flip, def, key: `camp-${name}${flip ? '-flip' : ''}`, lay: propLayer(def, flip, { noOutline: !camp.propOutline, style: L.style }) };
  });
  made = {
    floor: openFloor(floorArt, camp, { width, height, tint: dungeons.A.tileColors[0] }), // the battle rooms' stone floor, no wall
    dark: darkLayer(camp, { width, height }),
    props,
    fire: fireLayers(camp),
    icons: Object.fromEntries(camp.ui.tabs.buttons.map((b) => [b.id, propLayer(b.icon, false)])),
    gem: propLayer(camp.ui.header.gem, false),
  };
  return made;
}

// Every camp texture, made now (the loading screen).
export function warmCamp(scene) {
  const C = campLayers();
  layerTexture(scene, 'camp-floor', C.floor);
  layerTexture(scene, 'camp-dark', C.dark);
  for (const p of C.props) layerTexture(scene, p.key, p.lay);
  layerTexture(scene, 'camp-glow', C.fire.glow);
  layerTexture(scene, 'camp-pit-back', C.fire.back);
  layerTexture(scene, 'camp-pit-front', C.fire.front);
  C.fire.flames.forEach((f, i) => layerTexture(scene, `camp-flame-${i}`, f));
  for (const [id, lay] of Object.entries(C.icons)) layerTexture(scene, `camp-icon-${id}`, lay);
  layerTexture(scene, 'camp-gem', C.gem);
}
