import './entities/fastCanvas.js'; // first: before Phaser makes any canvas
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, BG_COLOR } from './config.js';
import BootScene from './scenes/BootScene.js';
import BattleScene from './scenes/BattleScene.js';
import RewardScene from './scenes/RewardScene.js';
import SquadScene from './scenes/SquadScene.js';
import DebugScene from './scenes/DebugScene.js';
import PuzzleScene from './scenes/PuzzleScene.js';
import MerchantScene from './scenes/MerchantScene.js';
import GambleScene from './scenes/GambleScene.js';
import BaseScene from './scenes/BaseScene.js';
import PauseScene from './scenes/PauseScene.js';
import TitleScene from './scenes/TitleScene.js';
import SettingsScene from './scenes/SettingsScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import ProfileScene from './scenes/ProfileScene.js';
import HeroesScene from './scenes/HeroesScene.js';
import GlossaryScene from './scenes/GlossaryScene.js';
import LeadersScene from './scenes/LeadersScene.js';
import ShopScene from './scenes/ShopScene.js';
import TutorialScene from './scenes/TutorialScene.js';
import { openAllLooks } from './systems/looks.js';

// The store / playtest builds (VITE_TESTER=1) leave the TEST buttons out: DebugScene and its test panel are not packed.
const TESTER = import.meta.env.VITE_TESTER === '1';
if (!TESTER) openAllLooks(); // test builds: every skin can be worn

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: BG_COLOR,
  pixelArt: true, // nearest-neighbour scaling = crisp pixels
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT, // scale the 390x844 screen to fit any phone/window
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, TitleScene, BaseScene, SquadScene, BattleScene, RewardScene, PuzzleScene, MerchantScene, GambleScene, PauseScene, SettingsScene, GameOverScene, ProfileScene, HeroesScene, GlossaryScene, LeadersScene, ShopScene, TutorialScene, ...(TESTER ? [] : [DebugScene])],
});

// Dev server only (never in the built page): browser checks drive the game through this.
if (import.meta.env.DEV) window.__game = game;
