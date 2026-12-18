// The HOW TO PLAY tips in the fight (data/tutorial.json, scenes/TutorialScene.js showTips): when each moment comes
// and where each tip's arrow points. Mixed into BattleScene.prototype.
import { GAME_WIDTH } from '../../config.js';
import tutorial from '../../data/tutorial.json';
import { loadProgress } from '../../systems/progress.js';
import { tipsFor, tutorialOn } from '../../systems/tutorial.js';
import { showTips } from '../TutorialScene.js';
import { charScale } from './shared.js';

export const tutorialMethods = {
  // The tutorial run's set room (tutorial.json rules.room: floor 4 = a Treasure Room), or null. Asked by roomKindFor.
  tutorialRoom(n) {
    const R = tutorial.rules.room;
    if (!R || n !== R.floor || import.meta.env.VITE_DEMO) return null;
    return tutorialOn(loadProgress()) ? R.kind : null;
  },

  // A moment of the fight ('fightStart', 'roomStart', 'skillReady', 'clear'): its tips, if any are left.
  // `then` runs after them (only when tips came: see showTips).
  tutorialAt(when, then = null) {
    if (this.testRoom) return false; // a TEST floor jump: no tips
    const stillOk = when === 'clear' ? () => true : when === 'roomStart' ? () => this.mode === 'room' : () => this.mode === 'fighting';
    return showTips(this, 'battle', when, { floor: this.floor, pointAt: (kind) => this.tutorialPoint(kind), stillOk, then });
  },

  // After the fight-start tips: is a 'skill ready' tip still to come this fight? (update() then watches the skill buttons.)
  tutorialWatch() {
    if (this.mode !== 'fighting') return;
    this.tutSkill = !this.testRoom && tipsFor(loadProgress(), tutorial, 'battle', 'skillReady', this.floor).length > 0;
  },

  // Every frame while fighting: the first time a living hero's skill is ready, the skill tip shows.
  tutorialTick() {
    if (!this.tutSkill || this.scene.isActive('Tutorial')) return;
    const ready = this.state.heroes.some((h) => h.alive && h.skills.some((_, j) => this.state.canCast(h, j)));
    if (!ready) return;
    this.tutSkill = false;
    this.tutorialAt('skillReady');
  },

  // Where a tip's arrow points (screen px), or null.
  tutorialPoint(kind) {
    const views = [...this.views.values()].filter((v) => v.unit.alive);
    const heroes = views.filter((v) => v.unit.side === 'hero' && !v.unit.minion);
    const head = (v) => ({ x: v.ch.x, y: v.ch.y - v.unit.def.height * charScale(v.unit.def) - 14 });
    if (kind === 'enemy') {
      const foes = views.filter((v) => v.unit.side === 'enemy');
      if (!foes.length) return null;
      return head(foes.reduce((a, b) => (Math.abs(b.ch.x - GAME_WIDTH / 2) < Math.abs(a.ch.x - GAME_WIDTH / 2) ? b : a))); // the one nearest the middle
    }
    if (kind === 'hero') return heroes.length ? head(heroes[Math.floor(heroes.length / 2)]) : null;
    if (kind === 'skill') {
      for (const v of heroes) {
        const j = v.unit.skills.findIndex((_, k) => this.state.canCast(v.unit, k));
        const b = j >= 0 && v.skillButtons && v.skillButtons[j];
        if (b) return { x: b.code.x, y: b.y };
      }
      return null;
    }
    if (kind === 'floor') { // a clear spot halfway between the lowest enemy and the highest hero, away from everyone
      const ys = heroes.map((v) => v.ch.y), foes = views.filter((v) => v.unit.side === 'enemy').map((v) => v.ch.y);
      if (!ys.length) return null;
      const y = foes.length ? Math.round((Math.max(...foes) + Math.min(...ys)) / 2) : Math.min(...ys) - 90;
      const xs = [GAME_WIDTH / 4, GAME_WIDTH / 2, (GAME_WIDTH * 3) / 4];
      const far = (x) => Math.min(...views.map((v) => Math.hypot(v.ch.x - x, v.ch.y - y)));
      return { x: xs.reduce((a, b) => (far(b) > far(a) ? b : a)), y };
    }
    return null;
  },
};
