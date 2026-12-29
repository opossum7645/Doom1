import Phaser from 'phaser';
import type { WorldId } from '../data/types';
import { POWERS, SKINS, WORLDS, worldIndex, type BossDef, type PowerDef } from '../data/content';
import type { AudioManager } from '../core/audio';
import type { InputManager } from '../core/input';
import type { SaveManager } from '../core/save';
import { passive, type Card, type GameStateManager, type RunSnapshot } from '../core/state';
import { buildCore, buildHero } from '../art/atlas';
import { ParticleManager } from './ParticleManager';
import { ZoneSystem } from './ZoneSystem';
import { Projectiles } from './Projectiles';
import { CombatSystem } from './CombatSystem';
import { EnemyManager } from './EnemyManager';
import { PlayerController } from './PlayerController';
import { WeaponSystem } from './WeaponSystem';
import { AbilitySystem } from './AbilitySystem';
import { PowerCombinationSystem } from './PowerCombinationSystem';
import { BossManager } from './BossManager';
import { Pickups } from './Pickups';
import { ProgressionSystem } from './ProgressionSystem';
import { WaveDirector } from './WaveDirector';
import { WorldRenderer } from './WorldRenderer';

/** Everything the battle needs from the interface layer. */
export interface BattleUI {
  hud(b: BattleScene): void; toast(title: string, sub: string, col: string): void; flash(col: string, a: number): void; combo(n: number): void; hurt(): void; ultReady(): void; fusion(name: string, isNew: boolean): void;
  bossIntro(d: BossDef): void; absorbed(p: PowerDef, d: BossDef, isNew: boolean, done: () => void): void; cards(c: Card[], rerolls: number, pick: (c: Card) => void, reroll: () => Card[]): void; ended(win: boolean, b: BattleScene): void;
}
export interface BattleDeps { ui: BattleUI; audio: AudioManager; input: InputManager; save: SaveManager; state: GameStateManager; level: 0 | 1 | 2 }
interface Task { t: number; dur: number; fn: ((dt: number, t: number) => void) | null; end?: () => void; real: boolean }

/** Composition root of a run: owns the systems, the clock and the camera. */
export class BattleScene extends Phaser.Scene {
  ui!: BattleUI; audio!: AudioManager; input2!: InputManager; save!: SaveManager; state!: GameStateManager; run!: RunSnapshot;
  fx!: ParticleManager; zones!: ZoneSystem; shots!: Projectiles; combat!: CombatSystem; enemies!: EnemyManager; player!: PlayerController; weapons!: WeaponSystem; abilities!: AbilitySystem; combos!: PowerCombinationSystem; bosses!: BossManager; pickups!: Pickups; progress!: ProgressionSystem; director!: WaveDirector; world!: WorldRenderer;
  view = { x: 0, y: 0, w: 800, h: 600 }; ring: { x: number; y: number; r: number; col: number } | null = null; iris: { x: number; y: number } | null = null;
  time2 = 0; etime = 1; timeWarp = 0; freeze = 0; hitstop = 0; cine = false; halted = false; paused = false; over = false; glowCol = 0x5dffb0; dmgMul = 1; dealt = 0; opts = { numbers: true, shake: true };
  private tasks: Task[] = []; private sh = 0; private shT = 0; private camX = 0; private camY = 0; private ready = false; dpr = 1;
  private deps!: BattleDeps;
  constructor() { super('battle'); }
  init(d: { deps: BattleDeps; run: RunSnapshot }) { this.deps = d.deps; this.run = d.run; this.ready = false; }
  get worldId() { return this.world.id; }

  create() {
    const D = this.deps, s = this.run; Object.assign(this, { ui: D.ui, audio: D.audio, save: D.save, state: D.state, input2: D.input, tasks: [], ring: null, iris: null, time2: 0, timeWarp: 0, freeze: 0, hitstop: 0, cine: false, halted: false, paused: false, over: false, dealt: 0, sh: 0, shT: 0 });
    this.opts = { numbers: D.save.data.settings.numbers, shake: D.save.data.settings.shake };
    if (!this.textures.exists('mobs')) buildCore(this); buildHero(this, (SKINS.find((k) => k.id === D.save.data.skin) ?? SKINS[0]).look);
    this.fx = new ParticleManager(this, D.level); this.world = new WorldRenderer(this, [10, 22, 40][D.level]); this.zones = new ZoneSystem(this); this.shots = new Projectiles(this, [160, 240, 340][D.level]); this.combat = new CombatSystem(this); this.enemies = new EnemyManager(this, [70, 105, 145][D.level]); this.player = new PlayerController(this); this.weapons = new WeaponSystem(this); this.abilities = new AbilitySystem(this); this.combos = new PowerCombinationSystem(this); this.bosses = new BossManager(this); this.pickups = new Pickups(this, 170); this.progress = new ProgressionSystem(this); this.progress.pending = s.pending ?? 0; this.director = new WaveDirector(this);
    this.player.hp = s.hp > 0 ? Math.min(s.hp, this.player.maxHp) : this.player.maxHp; this.player.ult = s.ult; this.weapons.sync(); this.setWorld(s.world); this.resize(); this.camX = 0; this.camY = -30; this.camera(0);
    this.director.begin(); this.audio.play((['battle1', 'battle2', 'battle3'] as const)[worldIndex(s.world) % 3]); this.ready = true;
    this.scale.on('resize', this.resize, this); this.events.once('shutdown', () => { this.scale.off('resize', this.resize, this); this.ready = false; });
  }
  resize() { const w = this.scale.width, h = this.scale.height, css = Math.sqrt(w * h) / this.dpr, z = (Math.max(0.62, Math.min(1.25, css / 830)) * this.dpr); this.cameras.main.setZoom(z); this.view.w = w / z; this.view.h = h / z; }
  setWorld(id: WorldId, boss = false) { if (boss) this.ui.flash('#fff', 0.35); this.glowCol = this.world.set(id); }
  inView(x: number, y: number) { const v = this.view; return x > v.x && x < v.x + v.w && y > v.y && y < v.y + v.h; }
  shake(a: number, t: number) { if (this.opts.shake && a >= this.sh * 0.6) { this.sh = a; this.shT = t; } }
  after(t: number, end: () => void) { this.tasks.push({ t: 0, dur: t, fn: null, end, real: false }); }
  afterReal(t: number, end: () => void) { this.tasks.push({ t: 0, dur: t, fn: null, end, real: true }); }
  during(dur: number, fn: (dt: number, t: number) => void, end?: () => void, real = false) { this.tasks.push({ t: 0, dur, fn, end, real }); }
  private runTasks(dt: number, raw: number) { const L = this.tasks; for (let i = 0; i < L.length; i++) { const k = L[i], d = k.real ? raw : dt; if (d <= 0) continue; k.t += d; k.fn?.(d, Math.min(k.t, k.dur)); if (k.t >= k.dur) { L.splice(i--, 1); k.end?.(); } } }

  update(_t: number, ms: number) { if (this.ready) this.step(Math.min(ms, 50) / 1000); }
  /** One simulation tick; the QA bot calls it directly to fast-forward. */
  step(raw: number) {
    if (this.paused || this.halted || this.over) return;
    let dt = raw; if (this.hitstop > 0) { this.hitstop -= raw; dt = 0; } else if (this.iris && this.cine && this.bosses.cur && this.bosses.cur.hp <= 0) dt = raw * 0.75;
    this.time2 += dt; if (this.timeWarp > 0) this.timeWarp -= dt; if (this.freeze > 0) this.freeze -= dt;
    const target = this.freeze > 0 ? 0 : this.timeWarp > 0 ? 0.28 : 1; this.etime += (target - this.etime) * Math.min(1, raw * 14); if (target === 0 && this.etime < 0.05) this.etime = 0; const edt = this.cine ? 0 : dt * this.etime;
    this.runTasks(dt, raw); if (this.over || this.halted) return;
    this.player.update(dt); this.enemies.update(dt, edt); this.zones.update(dt, edt); this.shots.update(dt, edt); this.weapons.update(dt); this.abilities.update(dt); this.combos.update(dt); this.combat.update(dt); this.pickups.update(dt); this.fx.update(raw); this.progress.update(dt); this.director.update(dt);
    if (!this.over) { this.camera(raw); this.world.update(dt); this.ui.hud(this); }
  }
  private camera(dt: number) {
    const c = this.cameras.main, p = this.player, t = this.iris ?? { x: p.x + p.vx * 0.12, y: p.y - 30 + p.vy * 0.12 }, k = dt ? 1 - Math.exp(-(this.iris ? 5 : 9) * dt) : 1; this.camX += (t.x - this.camX) * k; this.camY += (t.y - this.camY) * k;
    let ox = 0, oy = 0; if (this.shT > 0) { this.shT -= dt; ox = (Math.random() - 0.5) * this.sh * 1.5; oy = (Math.random() - 0.5) * this.sh * 1.5; if (this.shT <= 0) this.sh = 0; }
    c.centerOn(this.camX + ox, this.camY + oy); this.view.x = this.camX - this.view.w / 2; this.view.y = this.camY - this.view.h / 2;
  }
  action(a: 'dash' | 'special' | 'ult') { if (this.paused || this.halted || this.over || !this.ready) return; if (a === 'dash') this.player.dash(); else if (a === 'special') this.abilities.special(); else this.abilities.ultimate(); }
  /** Autosave point: every wave start can be resumed with CONTINUE. */
  snapshot() { const s = this.run; s.hp = this.player.hp; s.ult = this.player.ult; s.pending = this.progress.pending; this.save.data.run = JSON.parse(JSON.stringify(s)) as RunSnapshot; this.save.data.lastMode = s.mode; if (s.mode === 'campaign') this.save.data.lastWorld = s.world; this.save.save(); }
  playerDown() {
    const p = this.player, s = this.run; p.hp = 0;
    if (passive(s, 'revive') > 0 && !s.revived) { s.revived = true; p.hp = p.maxHp * 0.5; p.iframe = 3; this.ui.flash('#ffd36a', 0.5); this.audio.fx('evolve'); this.fx.boom(p.x, p.y - 40, 160, 0xffb02e); this.combat.area(p.x, p.y, 360, 200, { el: 'fire', knock: 500, power: true }); this.ui.toast('Fenice di Ferro', 'Non è finita', '#ffb52e'); return; }
    this.cine = true; this.hitstop = 0.3; this.shake(20, 0.6); this.fx.boom(p.x, p.y - 40, 150, 0xff4a5e); this.fx.burst('shard', p.x, p.y - 40, 20, 460, { add: false, tint: this.glowCol, s0: 1.4, g: 700, life: 0.8 }); this.audio.fx('bigdie'); p.img.setVisible(false); p.aura.setVisible(false); for (const w of this.weapons.list) w.img.setVisible(false); this.afterReal(1.3, () => this.finish(false));
  }
  finish(win: boolean) { if (this.over) return; this.over = true; this.run.hp = this.player.hp; this.ui.ended(win, this); }
  powerName() { return POWERS[this.run.active].name; }
  worldName() { return WORLDS[worldIndex(this.world.id)].name; }
}
