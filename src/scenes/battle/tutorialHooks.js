// The HOW TO PLAY tips in the fight (data/tutorial.json, scenes/TutorialScene.js showTips): when each moment comes
// and where each tip's arrow points. Mixed into BattleScene.prototype.
import { GAME_WIDTH } from '../../config.js';
import tutorial from '../../data/tutorial.json';
import { loadProgress } from '../../systems/progress.js';
import { tipsFor, tutorialOn } from '../../systems/tutorial.js';
import { showTips } from '../TutorialScene.js';
import { charScale, SKILL_W, SKILL_H } from './shared.js';
import { bodyBox } from '../../systems/statusFx.js';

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

  // What a tip SPOTLIGHTS (TutorialScene asTarget): { holes: [rects to keep bright], arrow: { x, y }, tap: { x, y },
  // drag: { from, to } }, or null.
  tutorialPoint(kind) {
    const views = [...this.views.values()].filter((v) => v.unit.alive);
    const heroes = views.filter((v) => v.unit.side === 'hero' && !v.unit.minion);
    const foes = views.filter((v) => v.unit.side === 'enemy');
    // A fighter's body on the screen (the same box as its tap area: bodyBox) and its middle.
    const body = (v) => {
      const s = charScale(v.unit.def), h = v.unit.def.height, w = Math.max(32, bodyBox(v.unit.def.parts, h).hw * 2 + 6);
      return { x: v.ch.x - (w * s) / 2, y: v.ch.y - h * s - 2, w: w * s, h: h * s + 4 };
    };
    const mid = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
    if (kind === 'enemy') {
      if (!foes.length) return null;
      const r = body(foes.reduce((a, b) => (Math.abs(b.ch.x - GAME_WIDTH / 2) < Math.abs(a.ch.x - GAME_WIDTH / 2) ? b : a))); // the one nearest the middle
      return { holes: [r], arrow: { x: r.x + r.w / 2, y: r.y - 6 }, tap: mid(r) };
    }
    if (kind === 'hero') { // the DRAG: from the middle hero onto the enemy nearest to it
      if (!heroes.length) return null;
      const v = heroes[Math.floor(heroes.length / 2)], hr = body(v);
      if (!foes.length) return { holes: [hr], arrow: { x: hr.x + hr.w / 2, y: hr.y - 6 } };
      const er = body(foes.reduce((a, b) => (Math.hypot(b.ch.x - v.ch.x, b.ch.y - v.ch.y) < Math.hypot(a.ch.x - v.ch.x, a.ch.y - v.ch.y) ? b : a)));
      return { holes: [hr, er], drag: { from: mid(hr), to: mid(er) } };
    }
    if (kind === 'skill') { // the ready skill button itself
      for (const v of heroes) {
        const j = v.unit.skills.findIndex((_, k) => this.state.canCast(v.unit, k));
        const b = j >= 0 && v.skillButtons && v.skillButtons[j];
        if (b) return { holes: [{ x: b.x, y: b.y, w: SKILL_W, h: SKILL_H }], arrow: { x: b.code.x, y: b.y - 4 }, tap: { x: b.code.x, y: b.y + SKILL_H / 2 } };
      }
      return null;
    }
    if (kind === 'floor') { // a clear spot halfway between the lowest enemy and the highest hero, away from everyone
      const ys = heroes.map((v) => v.ch.y), fy = foes.map((v) => v.ch.y);
      if (!ys.length) return null;
      const y = fy.length ? Math.round((Math.max(...fy) + Math.min(...ys)) / 2) : Math.min(...ys) - 90;
      const xs = [GAME_WIDTH / 4, GAME_WIDTH / 2, (GAME_WIDTH * 3) / 4];
      const far = (x) => Math.min(...views.map((v) => Math.hypot(v.ch.x - x, v.ch.y - y)));
      const x = xs.reduce((a, b) => (far(b) > far(a) ? b : a));
      return { holes: [{ x: x - 40, y: y - 26, w: 80, h: 52 }], arrow: { x, y: y - 26 }, tap: { x, y } };
    }
    return null;
  },
};
