import Phaser from 'phaser';
import { RES, DIGITS } from '../art/atlas';
import type { BattleScene } from './BattleScene';

interface P { img: Phaser.GameObjects.Image; on: boolean; x: number; y: number; vx: number; vy: number; t: number; life: number; s0: number; s1: number; a0: number; rot: number; vr: number; g: number; drag: number; stretch: boolean; boom: boolean; sx: number }
export interface POpt { vx?: number; vy?: number; life?: number; s0?: number; s1?: number; a?: number; tint?: number; rot?: number; vr?: number; g?: number; drag?: number; add?: boolean; stretch?: boolean; low?: boolean }
interface Bolt { x1: number; y1: number; x2: number; y2: number; t: number; col: number; w: number }
export const DEPTH = { ground: -1000, low: -500, zone: -400, ent: 0, shot: 200000, fx: 210000, add: 220000, high: 230000, num: 240000 };

/** Pooled sprites, lightning and damage numbers. Budget follows the graphics profile. */
export class ParticleManager {
  private n: P[] = []; private a: P[] = []; private in = 0; private ia = 0;
  private bolts: Bolt[] = []; private nums: { o: Phaser.GameObjects.BitmapText; t: number; vy: number; vx: number; s: number }[] = []; private inum = 0;
  private g: Phaser.GameObjects.Graphics;
  cap: number; density: number;
  constructor(private b: BattleScene, level: 0 | 1 | 2) {
    this.cap = [70, 150, 280][level]; this.density = [0.4, 0.75, 1][level];
    const mk = (add: boolean): P => ({ img: b.add.image(0, 0, 'fx', 'dot').setVisible(false).setDepth(add ? DEPTH.add : DEPTH.fx).setBlendMode(add ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL), on: false, x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 1, s0: 1, s1: 0, a0: 1, rot: 0, vr: 0, g: 0, drag: 0, stretch: false, boom: false, sx: 1 });
    for (let i = 0; i < this.cap; i++) { this.a.push(mk(true)); if (i < this.cap * 0.6) this.n.push(mk(false)); }
    this.g = b.add.graphics().setDepth(DEPTH.high).setBlendMode(Phaser.BlendModes.ADD);
    for (let i = 0; i < 34; i++) this.nums.push({ o: b.add.bitmapText(0, 0, 'digits', '0').setLetterSpacing(-9).setOrigin(0.5).setVisible(false).setDepth(DEPTH.num), t: 0, vy: 0, vx: 0, s: 1 });
  }
  one(frame: string, x: number, y: number, o: POpt = {}): P {
    const add = o.add !== false, L = add ? this.a : this.n;
    const i = add ? (this.ia = (this.ia + 1) % L.length) : (this.in = (this.in + 1) % L.length), p = L[i];
    p.on = true; p.x = x; p.y = y; p.vx = o.vx ?? 0; p.vy = o.vy ?? 0; p.t = 0; p.life = o.life ?? 0.4; p.s0 = o.s0 ?? 1; p.s1 = o.s1 ?? 0; p.a0 = o.a ?? 1; p.rot = o.rot ?? 0; p.vr = o.vr ?? 0; p.g = o.g ?? 0; p.drag = o.drag ?? 0; p.stretch = !!o.stretch; p.boom = false;
    p.img.setFrame(frame).setTint(o.tint ?? 0xffffff).setVisible(true).setDepth(o.low ? DEPTH.low + 1 : add ? DEPTH.add : DEPTH.fx);
    this.put(p, 0); return p;
  }
  /** Radial burst of particles. */
  burst(frame: string, x: number, y: number, n: number, spd: number, o: POpt = {}) {
    const k = Math.max(1, Math.round(n * this.density));
    for (let i = 0; i < k; i++) { const q = Math.random() * 6.283, v = spd * (0.35 + Math.random() * 0.75); this.one(frame, x, y, { drag: 3, rot: q, vr: frame === 'shard' ? 9 : 0, ...o, vx: Math.cos(q) * v + (o.vx ?? 0), vy: Math.sin(q) * v + (o.vy ?? 0), life: (o.life ?? 0.4) * (0.7 + Math.random() * 0.6) }); }
  }
  ring(x: number, y: number, r: number, tint: number, life = 0.35, a = 1) { this.one('ring', x, y, { s0: 0.15, s1: r / 74, life, tint, a }); }
  flash(x: number, y: number, r: number, tint: number, life = 0.18, a = 1) { this.one('glow', x, y, { s0: r / 50, s1: r / 90, life, tint, a }); }
  boom(x: number, y: number, r: number, tint: number) {
    const p = this.one('boom0', x, y, { add: false, s0: r / 58, s1: r / 58, life: 0.42, tint, rot: Math.random() * 6 }); p.boom = true;
    this.flash(x, y, r * 1.3, tint, 0.22, 0.9); this.burst('dot', x, y, 6, r * 3.4, { tint, s0: 0.5, life: 0.35 });
  }
  bolt(x1: number, y1: number, x2: number, y2: number, col: number, w = 5, t = 0.16) { if (this.bolts.length < 60) this.bolts.push({ x1, y1, x2, y2, t, col, w }); }
  num(x: number, y: number, v: number, crit: boolean, col: number) {
    if (!this.b.opts.numbers) return;
    const n = this.nums[(this.inum = (this.inum + 1) % this.nums.length)];
    n.t = 0.6; n.s = (crit ? 0.95 : 0.56) / 1; n.vy = -90; n.vx = (Math.random() - 0.5) * 60;
    n.o.setText((v > 9999 ? Math.round(v / 1000) + 'K' : String(Math.max(1, Math.round(v)))) + (crit ? '!' : '')).setTint(col).setPosition(x + (Math.random() - 0.5) * 22, y).setVisible(true).setAlpha(1);
  }
  word(x: number, y: number, s: string, col: number) { if ([...s].some((c) => !DIGITS.includes(c))) return; const n = this.nums[(this.inum = (this.inum + 1) % this.nums.length)]; n.t = 0.8; n.s = 0.8; n.vy = -70; n.vx = 0; n.o.setText(s).setTint(col).setPosition(x, y).setVisible(true).setAlpha(1); }
  private put(p: P, k: number) {
    const s = (p.s0 + (p.s1 - p.s0) * (p.boom ? 0 : 1 - (1 - k) * (1 - k))) / RES;
    p.img.x = p.x; p.img.y = p.y; p.img.alpha = p.a0 * (p.boom ? 1 : 1 - k * k);
    if (p.stretch) { p.img.rotation = Math.atan2(p.vy, p.vx); p.img.setScale(s * 1.3, s * 0.8); } else { p.img.rotation = p.rot; p.img.setScale(s); }
    if (p.boom) p.img.setFrame('boom' + Math.min(5, (k * 6) | 0));
  }
  update(dt: number) {
    for (const L of [this.n, this.a]) for (const p of L) {
      if (!p.on) continue;
      p.t += dt; const k = p.t / p.life;
      if (k >= 1) { p.on = false; p.img.setVisible(false); continue; }
      if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; this.put(p, k);
    }
    const z = 1 / RES * 1.5; void z;
    for (const n of this.nums) if (n.t > 0) { n.t -= dt; n.vy += 130 * dt; n.o.y += n.vy * dt; n.o.x += n.vx * dt; const k = n.t / 0.6; n.o.setScale(n.s * (k > 0.85 ? 1 + (k - 0.85) * 4 : 1)); n.o.alpha = Math.min(1, k * 2.2); if (n.t <= 0) n.o.setVisible(false); }
    const g = this.g; g.clear();
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const q = this.bolts[i]; q.t -= dt; if (q.t <= 0) { this.bolts.splice(i, 1); continue; }
      const dx = q.x2 - q.x1, dy = q.y2 - q.y1, d = Math.hypot(dx, dy) || 1, n = Math.max(3, Math.min(9, Math.round(d / 34))), pts: number[] = [q.x1, q.y1];
      for (let k = 1; k < n; k++) { const j = (Math.random() - 0.5) * Math.min(38, d * 0.22); pts.push(q.x1 + (dx * k) / n - (dy / d) * j, q.y1 + (dy * k) / n + (dx / d) * j); }
      pts.push(q.x2, q.y2);
      for (const [w, c, a] of [[q.w * 2.6, q.col, 0.35], [q.w, q.col, 0.9], [q.w * 0.4, 0xffffff, 1]]) { g.lineStyle(w, c, a); g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); g.strokePath(); }
    }
  }
}
