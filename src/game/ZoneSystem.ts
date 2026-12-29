import Phaser from 'phaser';
import type { BattleScene } from './BattleScene';
import type { Zone } from './entities';
import { DEPTH } from './ParticleManager';

/** Telegraphs, ground hazards, beams and shock rings, for both sides. */
export class ZoneSystem {
  list: Zone[] = [];
  private low: Phaser.GameObjects.Graphics; private hi: Phaser.GameObjects.Graphics;
  constructor(private b: BattleScene) {
    this.low = b.add.graphics().setDepth(DEPTH.zone);
    this.hi = b.add.graphics().setDepth(DEPTH.high - 1).setBlendMode(Phaser.BlendModes.ADD);
  }
  add(o: Partial<Zone>): Zone {
    let z = this.list.find((q) => !q.on); if (!z) { z = {} as Zone; this.list.push(z); }
    return Object.assign(z, { on: true, shape: 'circle', x: 0, y: 0, r: 80, ang: 0, len: 600, w: 40, warn: 0, t: 0, dur: 0, dmg: 10, foe: true, ally: false, tick: 0.4, acc: 0, el: 'arcane', col: 0xff4a4a, follow: null, spin: 0, grow: 0, fire: null, fired: false, hits: new Set<number>(), hitP: false, quiet: false } as Zone, o);
  }
  clearFoes() { for (const z of this.list) if (z.foe) z.on = false; }
  clear() { for (const z of this.list) z.on = false; this.low.clear(); this.hi.clear(); }
  private inside(z: Zone, x: number, y: number, r: number) {
    const dx = x - z.x, dy = y - z.y;
    if (z.shape === 'circle') return dx * dx + dy * dy < (z.r + r * 0.6) ** 2;
    if (z.shape === 'ring') return Math.abs(Math.hypot(dx, dy) - z.r) < z.w * 0.5 + r * 0.5;
    const c = Math.cos(z.ang), s = Math.sin(z.ang), l = dx * c + dy * s, q = Math.abs(-dx * s + dy * c);
    return l > -r && l < z.len + r && q < z.w * 0.5 + r * 0.5;
  }
  private strike(z: Zone) {
    const b = this.b, p = b.player;
    if (z.foe && z.dmg > 0 && !(z.shape === 'ring' && z.hitP) && this.inside(z, p.x, p.y, p.r)) { if (b.combat.hurt(z.dmg, z.x, z.y)) z.hitP = true; }
    if (z.ally) for (const e of b.enemies.list) if (e.on && this.inside(z, e.x, e.y, e.r)) { if (z.shape === 'ring') { if (z.hits.has(e.uid)) continue; z.hits.add(e.uid); } b.combat.hit(e, z.dmg, { el: z.el, knock: z.shape === 'ring' ? 260 : 0, fx: z.x, fy: z.y, power: true, quiet: z.quiet }); }
  }
  update(dt: number, edt: number) {
    const L = this.low, H = this.hi; L.clear(); H.clear();
    for (const z of this.list) {
      if (!z.on) continue;
      const d = z.foe ? edt : dt; z.t += d;
      if (z.follow) { z.x = z.follow.x; z.y = z.follow.y; }
      if (z.t < z.warn) { this.telegraph(z, L); if (z.spin && z.warn > 0) z.ang += z.spin * d * 0.25; continue; }
      if (!z.fired) { z.fired = true; z.fire?.(); if (!z.dur && z.shape !== 'ring') { this.strike(z); z.on = false; continue; } if (!z.on) continue; }
      if (z.t > z.warn + z.dur) { z.on = false; continue; }
      z.ang += z.spin * d; z.r += z.grow * d;
      if (z.shape === 'ring') this.strike(z); else { z.acc += d; if (z.acc >= z.tick || z.acc === d) { if (z.acc >= z.tick) z.acc = 0.0001; this.strike(z); } }
      this.active(z, L, H);
    }
  }
  private telegraph(z: Zone, g: Phaser.GameObjects.Graphics) {
    const k = z.t / z.warn, blink = 0.22 + 0.16 * Math.sin(z.t * 18);
    const col = z.foe ? 0xff2f4a : z.col;
    if (z.shape === 'line') {
      const c = Math.cos(z.ang), s = Math.sin(z.ang), w = z.w / 2;
      const q = (l0: number, l1: number, hw: number) => [z.x + c * l0 - s * hw, z.y + s * l0 + c * hw, z.x + c * l1 - s * hw, z.y + s * l1 + c * hw, z.x + c * l1 + s * hw, z.y + s * l1 - c * hw, z.x + c * l0 + s * hw, z.y + s * l0 - c * hw].map((v) => v);
      const poly = (a: number[]) => { g.beginPath(); g.moveTo(a[0], a[1]); for (let i = 2; i < 8; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); };
      g.fillStyle(col, blink); poly(q(0, z.len, w)); g.fillPath(); g.fillStyle(col, 0.38); poly(q(0, z.len * k, w)); g.fillPath(); g.lineStyle(3, 0xffffff, 0.75); poly(q(0, z.len, w)); g.strokePath();
    } else { g.fillStyle(col, blink); g.fillCircle(z.x, z.y, z.r); g.fillStyle(col, 0.4); g.fillCircle(z.x, z.y, z.r * k); g.lineStyle(4, 0xffffff, 0.8); g.strokeCircle(z.x, z.y, z.r); }
  }
  private active(z: Zone, L: Phaser.GameObjects.Graphics, H: Phaser.GameObjects.Graphics) {
    const left = z.warn + z.dur - z.t, f = Math.min(1, left * 4), pulse = 1 + Math.sin(z.t * 22) * 0.08;
    if (z.shape === 'line') {
      const x2 = z.x + Math.cos(z.ang) * z.len, y2 = z.y + Math.sin(z.ang) * z.len;
      for (const [w, c, a] of [[1.5, z.col, 0.25], [0.95, z.col, 0.7], [0.4, 0xffffff, 0.95]]) { H.lineStyle(z.w * w * pulse * f, c, a); H.lineBetween(z.x, z.y, x2, y2); H.fillStyle(c, a); H.fillCircle(z.x, z.y, z.w * w * 0.5 * pulse * f); }
      if (Math.random() < 0.5) { const q = Math.random(); this.b.fx.one('dot', z.x + (x2 - z.x) * q, z.y + (y2 - z.y) * q, { tint: z.col, s0: 0.7, life: 0.3, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160 }); }
    } else if (z.shape === 'ring') { for (const [w, c, a] of [[1.3, z.col, 0.3], [0.7, z.col, 0.75], [0.25, 0xffffff, 0.95]]) { H.lineStyle(z.w * w, c, a * f); H.strokeCircle(z.x, z.y, z.r); } }
    else {
      L.fillStyle(z.col, 0.34 * f); L.fillCircle(z.x, z.y, z.r * pulse); L.fillStyle(0xffffff, 0.16 * f); L.fillCircle(z.x, z.y, z.r * 0.6 * pulse); L.lineStyle(4, z.col, 0.85 * f); L.strokeCircle(z.x, z.y, z.r * pulse);
      if (Math.random() < 0.3 && !z.quiet) { const q = Math.random() * 6.28, r = Math.sqrt(Math.random()) * z.r; this.b.fx.one(z.el === 'fire' ? 'flame' : 'dot', z.x + Math.cos(q) * r, z.y + Math.sin(q) * r, { add: z.el !== 'fire', tint: z.col, s0: z.el === 'fire' ? 0.9 : 0.6, life: 0.5, vy: -60 }); }
    }
  }
}
