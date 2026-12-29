import Phaser from 'phaser';
import type { Quality } from './save';
import type { RunSnapshot } from './state';
import { buildCore, buildWorld, setRes } from '../art/atlas';
import { BattleScene, type BattleDeps } from '../game/BattleScene';

export type Level = 0 | 1 | 2;
const DPR = [1, 1.5, 2], TEX = [1, 1.35, 1.6];
class Boot extends Phaser.Scene { constructor() { super('boot'); } }

/** Owns the Phaser game, the graphics profile and the switch between menus and battle. */
export class SceneManager {
  game: Phaser.Game; level: Level; private built = -1; private auto: Level; private slow = 0; private acc = 0; private n = 0; fps = 60; dprK = 1;
  ready: Promise<void>;
  constructor(parent: HTMLElement, private quality: Quality) {
    const nav = navigator as Navigator & { deviceMemory?: number }, cores = nav.hardwareConcurrency ?? 4, mem = nav.deviceMemory ?? 4;
    this.auto = cores <= 3 || mem <= 2 ? 0 : cores <= 5 || mem <= 3 ? 1 : 2; this.level = this.resolve();
    const [w, h] = this.size();
    this.game = new Phaser.Game({ type: Phaser.AUTO, parent, width: w, height: h, backgroundColor: '#0b2f3a', scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER }, render: { antialias: true, powerPreference: 'high-performance', batchSize: 4096 }, audio: { noAudio: true }, input: { mouse: false, touch: false, keyboard: false, gamepad: false }, banner: false, disableContextMenu: true, scene: [Boot, BattleScene] });
    this.ready = new Promise((r) => this.game.events.once('ready', () => r()));
    const re = () => this.resize(); addEventListener('resize', re); addEventListener('orientationchange', () => setTimeout(re, 250)); this.game.events.on('step', (_t: number, d: number) => this.monitor(d)); void this.ready.then(re);
  }
  private resolve(): Level { return this.quality === 'auto' ? this.auto : ({ low: 0, medium: 1, high: 2 } as const)[this.quality]; }
  get dpr() { return Math.min(window.devicePixelRatio || 1, DPR[this.level]) * this.dprK; }
  private size(): [number, number] { return [Math.max(2, Math.round(innerWidth * this.dpr)), Math.max(2, Math.round(innerHeight * this.dpr))]; }
  resize() { const [w, h] = this.size(), c = this.game.canvas, b = this.battle; if (b) b.dpr = this.dpr; if (c.width !== w || c.height !== h) this.game.scale.resize(w, h); c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px'; }
  setQuality(q: Quality) { this.quality = q; this.level = this.resolve(); this.dprK = 1; this.resize(); }
  get battle(): BattleScene | null { return (this.game.scene.getScene('battle') as BattleScene | null) ?? null; }
  get running() { return this.game.scene.isActive('battle'); }
  /** Draws every sprite sheet once, while the menu is on screen. */
  prepare(world: RunSnapshot['world']) { const s = this.game.scene.getScene('boot'); if (this.built !== this.level) { setRes(TEX[this.level]); for (const k of s.textures.getTextureKeys()) if (/^(ground|props)_/.test(k)) s.textures.remove(k); buildCore(s); this.built = this.level; } buildWorld(s, world); }
  start(deps: Omit<BattleDeps, 'level'>, run: RunSnapshot) { this.level = this.resolve(); this.slow = 0; this.prepare(run.world); this.stop(); this.battle!.dpr = this.dpr; this.game.scene.start('battle', { deps: { ...deps, level: this.level }, run }); this.resize(); }
  stop() { if (this.game.scene.isActive('battle') || this.game.scene.isPaused('battle')) this.game.scene.stop('battle'); }
  /** Watches frame time; on AUTO it trades resolution, then the whole profile, for smoothness. */
  private monitor(d: number) {
    this.acc += d; this.n++; if (this.acc < 1000) return; this.fps = Math.round((this.n * 1000) / this.acc); this.acc = this.n = 0;
    const b = this.battle; if (this.quality !== 'auto' || !this.running || document.hidden || !b || b.halted || b.paused || b.cine) return;
    this.slow = this.fps < 46 ? this.slow + 1 : Math.max(0, this.slow - 1); if (this.slow < 3) return; this.slow = 0;
    if (this.dprK > 0.75) { this.dprK -= 0.15; this.resize(); b.resize(); } else if (this.auto > 0) this.auto = (this.auto - 1) as Level; b.fx.density = Math.max(0.3, b.fx.density * 0.7);
  }
}
