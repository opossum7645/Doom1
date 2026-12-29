import type { BattleScene } from './BattleScene';
import { HERO_FRAMES, RES } from '../art/atlas';
import type { HeroAnim } from '../art/hero';
import { passive } from '../core/state';
import { buzz } from '../core/audio';
import { DEPTH } from './ParticleManager';

/** Movement, dodge, vitals, ultimate charge and the Apocalypse transformation. */
export class PlayerController {
  x = 0; y = 0; vx = 0; vy = 0; kx = 0; ky = 0; fx = 1; fy = 0; r = 20;
  hp = 100; shield = 0; shieldMax = 0; shieldT = 0; onShieldHit: (() => void) | null = null; onShieldEnd: (() => void) | null = null;
  iframe = 0; hitT = 0; slowT = 0; dashT = 0; dashCd = 0; castT = 0; ult = 0; apoc = 0;
  dashMax = 1.5; private anim = 0; private frame = ''; private trail = 0; private face = 1; private dvx = 0; private dvy = 0; private regen = 0;
  img: Phaser.GameObjects.Image; aura: Phaser.GameObjects.Image; bubble: Phaser.GameObjects.Image; private ghosts: { o: Phaser.GameObjects.Image; t: number }[] = []; private gi = 0;

  constructor(private b: BattleScene) {
    this.aura = b.add.image(0, 0, 'fx', 'rune').setDepth(DEPTH.low + 2).setBlendMode('ADD').setAlpha(0.3);
    this.img = b.add.image(0, 0, 'hero', 'idle0');
    this.bubble = b.add.image(0, 0, 'fx', 'bubble').setVisible(false).setBlendMode('ADD');
    for (let i = 0; i < 9; i++) this.ghosts.push({ o: b.add.image(0, 0, 'hero', 'dash0').setVisible(false).setBlendMode('ADD'), t: 0 });
  }
  get maxHp() { return 100 + passive(this.b.run, 'vitality') + (this.b.save.data.level - 1) * 2; }
  get speed() { return 208 * (1 + passive(this.b.run, 'speed')) * (this.slowT > 0 ? 0.8 : 1) * (this.apoc > 0 ? 1.25 : 1); }
  heal(n: number, quiet = false) { if (this.hp <= 0) return; const m = this.maxHp, o = this.hp; this.hp = Math.min(m, this.hp + n); if (!quiet && this.hp > o) { this.b.fx.word(this.x, this.y - 130, '+' + Math.round(this.hp - o), 0x7dffa0); this.b.audio.fx('heal', 0.7); this.b.fx.burst('star', this.x, this.y - 60, 7, 120, { tint: 0x7dffa0, s0: 0.5, vy: -80 }); } }
  charge(n: number) { if (this.apoc > 0) return; const o = this.ult; this.ult = Math.min(100, this.ult + n); if (o < 100 && this.ult >= 100) { this.b.audio.fx('evolve', 0.5, 1.4); this.b.ui.ultReady(); buzz([20, 40, 20]); } }
  giveShield(hp: number, dur: number) { this.shieldMax = Math.max(this.shield, hp); this.shield = this.shieldMax; this.shieldT = dur; }
  breakShield() { const end = this.onShieldEnd; this.shield = 0; this.shieldT = 0; this.onShieldHit = null; this.onShieldEnd = null; this.b.fx.burst('shard', this.x, this.y - 40, 12, 300, { add: false, tint: 0x8fd4ff, g: 400 }); end?.(); }
  dash() {
    const b = this.b; if (this.dashCd > 0 || this.dashT > 0 || b.cine || this.hp <= 0) return;
    const [ix, iy] = b.input2.vector(), m = Math.hypot(ix, iy); const dx = m > 0.1 ? ix / m : this.fx, dy = m > 0.1 ? iy / m : this.fy, l = Math.hypot(dx, dy) || 1;
    this.dvx = (dx / l) * 860; this.dvy = (dy / l) * 860; this.dashT = 0.23; this.iframe = Math.max(this.iframe, 0.34); this.dashCd = this.dashMax * (1 - passive(b.run, 'cooldown') * 0.6);
    b.audio.fx('dash', 0.8); buzz(12); b.save.data.stats.dodges++; b.state.bump('dodges');
    b.fx.burst('smoke', this.x, this.y - 6, 5, 130, { add: false, s0: 0.5, life: 0.35 });
  }
  update(dt: number) {
    const b = this.b; let [ix, iy] = b.cine ? [0, 0] : b.input2.vector();
    for (const k of ['iframe', 'hitT', 'slowT', 'dashCd', 'castT'] as const) if (this[k] > 0) this[k] -= dt;
    const m = Math.hypot(ix, iy); if (m > 0.1) { this.fx = ix / m; this.fy = iy / m; }
    if (this.dashT > 0) { this.dashT -= dt; this.vx = this.dvx; this.vy = this.dvy; }
    else { const k = 1 - Math.exp(-18 * dt), s = this.speed; this.vx += (ix * s - this.vx) * k; this.vy += (iy * s - this.vy) * k; }
    this.x += (this.vx + this.kx) * dt; this.y += (this.vy + this.ky) * dt; const f = Math.exp(-9 * dt); this.kx *= f; this.ky *= f;
    if (b.ring) { const dx = this.x - b.ring.x, dy = this.y - b.ring.y, d = Math.hypot(dx, dy), R = b.ring.r - 18; if (d > R) { this.x = b.ring.x + (dx / d) * R; this.y = b.ring.y + (dy / d) * R; } }
    if (this.shieldT > 0 && (this.shieldT -= dt) <= 0 && this.shield > 0) this.breakShield();
    this.regen += passive(b.run, 'regen') * dt; if (this.regen >= 1) { this.regen--; this.heal(1, true); }
    if (this.apoc > 0) { this.apoc -= dt; if (Math.random() < 0.6) b.fx.one('flame', this.x + (Math.random() - 0.5) * 60, this.y - Math.random() * 90, { tint: 0xff3d5e, s0: 0.9, life: 0.4, vy: -160 }); }
    // sprite
    if (Math.abs(this.vx) > 12) this.face = this.vx > 0 ? 1 : -1;
    const mv = Math.hypot(this.vx, this.vy), a: HeroAnim = this.dashT > 0 ? 'dash' : this.castT > 0 ? 'cast' : mv > 24 ? 'run' : 'idle';
    this.anim += dt * (a === 'run' ? mv / 15.5 : a === 'cast' ? 9 : 8); const fr = a + (Math.floor(this.anim) % HERO_FRAMES[a]);
    if (fr !== this.frame) { this.frame = fr; this.img.setFrame(fr); }
    const res = Math.max(1, RES * 0.85), g = (this.apoc > 0 ? 1.3 : 1) * 0.78; this.img.setPosition(this.x, this.y).setScale(g / res).setDepth(this.y); this.img.flipX = this.face < 0;
    if (this.hitT > 0.16) this.img.setTintFill(0xffffff); else if (this.hitT > 0) this.img.setTint(0xff8a8a); else if (this.apoc > 0) this.img.setTint(0xffc0b0); else this.img.clearTint();
    this.img.alpha = this.iframe > 0 && this.dashT <= 0 && this.apoc <= 0 && this.shield <= 0 && Math.sin(b.time2 * 45) > 0.3 ? 0.55 : 1;
    this.aura.setPosition(this.x, this.y).setScale(((this.apoc > 0 ? 0.75 : 0.36) + Math.sin(b.time2 * 3) * 0.015) / RES, ((this.apoc > 0 ? 0.55 : 0.26) + Math.sin(b.time2 * 3) * 0.012) / RES).setTint(this.apoc > 0 ? 0xff3d5e : b.glowCol); this.aura.alpha = this.apoc > 0 ? 0.8 : 0.42;
    this.bubble.setVisible(this.shield > 0); if (this.shield > 0) this.bubble.setPosition(this.x, this.y - 50).setScale((0.72 + Math.sin(b.time2 * 5) * 0.02) / RES).setDepth(this.y + 2).setAlpha(this.shieldT < 1.2 && Math.sin(b.time2 * 20) > 0 ? 0.3 : 0.55 + (0.4 * this.shield) / this.shieldMax).setTint(0x7fd0ff);
    if (this.dashT > 0 || this.apoc > 0) { this.trail -= dt; if (this.trail <= 0) { this.trail = this.dashT > 0 ? 0.028 : 0.09; const q = this.ghosts[(this.gi = (this.gi + 1) % this.ghosts.length)]; q.t = 0.3; q.o.setFrame(this.frame).setPosition(this.x, this.y).setScale(g / res).setDepth(this.y - 1).setVisible(true).setTint(this.apoc > 0 ? 0xff3d5e : b.glowCol); q.o.flipX = this.face < 0; } }
    for (const q of this.ghosts) if (q.t > 0) { q.t -= dt; q.o.alpha = Math.max(0, q.t * 1.8); if (q.t <= 0) q.o.setVisible(false); }
  }
}
