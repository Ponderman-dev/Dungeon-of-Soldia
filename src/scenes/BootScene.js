import Phaser from 'phaser';
import { loadUiFont } from '../entities/uiKit.js';
import { drawOneByOne } from '../entities/oneTexture.js';

// First scene: loads the interface font, then opens the title screen with its INTRO (TitleScene: the logo and the
// LOADING bar up in the night sky while every picture is made once, then the camera glides down to the forest).
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    drawOneByOne(this.game); // no holes in the characters on computers
    // The interface font must be ready before any text is drawn (else the first screen shows the fallback font).
    loadUiFont().then(() => {
      if (import.meta.env.VITE_SQUAD_DEMO === '1') return this.scene.start('Squad'); // the squad screen demo page: straight to it, no test buttons
      if (import.meta.env.VITE_DEMO === 'sim') return this.scene.start('Battle'); // the animation simulator page: straight into the fight
      this.scene.start('Title', { intro: true });
      if (import.meta.env.VITE_TESTER !== '1') this.scene.launch('Debug'); // test buttons, always on top (not in the playtest build, npm run build:itch)
    });
  }
}
