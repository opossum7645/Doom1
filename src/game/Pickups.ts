import type { BattleScene } from './BattleScene';
import type { Enemy } from './entities';
import { passive } from '../core/state';
import { RES } from '../art/atlas';

type Kind = 'gem1' | 'gem2' | 'gem3' | 'coin' | 'heart' | 'magnet' | 'bomb' | 'chest';
interface Pick { on: boolean; kind: Kind; x: number; y: number; vx: number; vy: number; v: number; t: number; pull: boolean; img: Phaser.GameObjects.Image }
const XP: Partial<Record<Kind, number>> = { gem1: 1, gem2: 5, gem3: 20 };

/** Energy crystals, coins and boosters. */
export class Pickups {
  list: Pick[] = [];
  constructor(private b: BattleScene, private cap: number) {}
  spawn(kind: Kind, x: number, y: number, v = XP[kind] ?? 1) {
    let p = this.list.find((q) => !q.on);
    if (!p) { if (this.list.length >= this.cap) { const g = this.list.find((q) => q.kind.startsWith('gem')); if (!g) return; if (XP[kind]) { g.v += v; return; } p = g; } else { p = { img: this.b.add.image(0, 0, 'fx', 'gem1') } as Pick; this.list.push(p); } }
    const a = Math.random() * 6.283; Object.assign(p, { on: true, kind, x, y, v, t: Math.random() * 6, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, pull: false }); p.img.setFrame(kind).setVisible(true).setAlpha(1);
  }
  gem(x: number, y: number, xp: number) { while (xp >= 20) { this.spawn('gem3', x, y); xp -= 20; } while (xp >= 5) { this.spawn('gem2', x, y); xp -= 5; } if (xp >= 1) this.spawn('gem1', x, y, Math.ceil(xp)); }
  drop(e: Enemy) {
    this.gem(e.x, e.y, e.def.xp * (e.mini ? 6 : 1)); const r = Math.random();
    if (e.mini) { this.spawn('chest', e.x, e.y); this.spawn('heart', e.x + 40, e.y); for (let i = 0; i < 6; i++) this.spawn('coin', e.x, e.y); return; }
    if (r < 0.055) this.spawn('coin', e.x, e.y); else if (r < 0.066) this.spawn('heart', e.x, e.y); else if (r < 0.0705) this.spawn('magnet', e.x, e.y); else if (r < 0.075) this.spawn('bomb', e.x, e.y);
  }
  vacuum() { for (const p of this.list) if (p.on && p.kind !== 'chest') p.pull = true; }
  clear() { for (const p of this.list) { p.on = false; p.img.setVisible(false); } }
  update(dt: number) {
    const b = this.b, P = b.player, R = 78 * (1 + passive(b.run, 'magnetc'));
    for (const p of this.list) {
      if (!p.on) continue; p.t += dt; const dx = P.x - p.x, dy = P.y - 24 - p.y, d = Math.hypot(dx, dy) || 1;
      if (!p.pull && d < (p.kind === 'chest' ? 56 : R)) p.pull = true;
      if (p.pull) { const s = 420 + 900 * Math.max(0, 1 - d / 600); p.vx += ((dx / d) * s - p.vx) * Math.min(1, dt * 9); p.vy += ((dy / d) * s - p.vy) * Math.min(1, dt * 9); } else { const f = Math.exp(-6 * dt); p.vx *= f; p.vy *= f; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (d < 30 && P.hp > 0) { p.on = false; p.img.setVisible(false); this.take(p); continue; }
      const big = p.kind === 'heart' || p.kind === 'magnet' || p.kind === 'bomb'; p.img.setPosition(p.x, p.y - 12 + Math.sin(p.t * 4) * 3).setScale((big ? 1.15 : p.kind === 'chest' ? 1.1 : 0.9) / RES * (1 + Math.sin(p.t * 5) * 0.05)).setDepth(p.y - 20);
      if (p.kind === 'coin') p.img.scaleX *= Math.abs(Math.cos(p.t * 3)) * 0.8 + 0.2;
    }
  }
  private take(p: Pick) {
    const b = this.b, P = b.player; b.fx.one('star', p.x, p.y - 12, { tint: p.kind === 'coin' ? 0xffd36a : p.kind === 'gem2' ? 0x6fd0ff : p.kind === 'gem3' ? 0xff8ae0 : 0x7dffb8, s0: 0.5, life: 0.18 });
    switch (p.kind) {
      case 'coin': b.run.coins += p.v * (1 + passive(b.run, 'greed')) * 2; b.audio.fx('coin', 0.5); break;
      case 'heart': P.heal(P.maxHp * 0.2); break;
      case 'magnet': this.vacuum(); b.audio.fx('card', 0.8); b.fx.ring(P.x, P.y, 500, 0x4db8ff, 0.5); break;
      case 'bomb': b.audio.fx('ult', 0.7); b.ui.flash('#fff', 0.3); b.shake(16, 0.4); b.fx.ring(P.x, P.y, 700, 0xffb02e, 0.5); b.combat.area(P.x, P.y, 620, 160 * (1 + b.run.level * 0.06), { el: 'fire', knock: 300, power: true }); break;
      case 'chest': b.audio.fx('chest'); b.progress.chest(); break;
      default: b.progress.gain(p.v); b.audio.fx('xp', 0.5, 1 + Math.min(0.5, b.progress.streak * 0.02), 0.05);
    }
  }
}
