import type { BattleScene } from './BattleScene';
import type { Enemy, Shot } from './entities';
import type { Element } from '../data/types';
import { DEPTH } from './ParticleManager';
import { RES } from '../art/atlas';

export type ShotOpt = Partial<Omit<Shot, 'on' | 'img' | 'hits'>> & { frame?: string };
/** Object-pooled projectiles for the sovereign and the horde. */
export class Projectiles {
  list: Shot[] = []; private i = 0;
  constructor(private b: BattleScene, private cap: number) {}
  fire(x: number, y: number, ang: number, spd: number, o: ShotOpt): Shot | null {
    let s: Shot | undefined;
    for (let k = 0; k < this.list.length; k++) { this.i = (this.i + 1) % this.list.length; if (!this.list[this.i].on) { s = this.list[this.i]; break; } }
    if (!s) { if (this.list.length >= this.cap) return null; s = { img: this.b.add.image(0, 0, 'fx', 'bolt').setDepth(DEPTH.shot), hits: [] as number[] } as Shot; this.list.push(s); }
    Object.assign(s, { on: true, x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 10, dmg: 10, life: 1.4, pierce: 0, el: 'arcane' as Element, foe: false, homing: 0, target: null, boom: 0, knock: 40, bounce: 0, spin: 0, tint: 0xffffff, trail: 0, tt: 0, burn: 0, heal: 0, size: 1, accel: 0 }, o);
    s.hits.length = 0;
    s.img.setFrame(o.frame ?? 'bolt').setTint(s.tint).setVisible(true).setScale(s.size / RES).setPosition(x, y).setRotation(ang).setAlpha(1);
    return s;
  }
  /** Enemy bullet with a consistent, readable look. */
  foe(x: number, y: number, ang: number, spd: number, dmg: number, tint = 0xff5a7a, size = 1, o: ShotOpt = {}) { return this.fire(x, y, ang, spd, { foe: true, frame: 'orb', dmg, tint, r: 10 * size, life: 5, size, ...o }); }
  kill(s: Shot) { s.on = false; s.img.setVisible(false); }
  clearFoes(fx = true) { for (const s of this.list) if (s.on && s.foe) { if (fx) this.b.fx.one('star', s.x, s.y, { tint: s.tint, s0: 0.8, life: 0.25 }); this.kill(s); } }
  clear() { for (const s of this.list) this.kill(s); }
  update(dt: number, edt: number) {
    const b = this.b, p = b.player, v = b.view;
    for (const s of this.list) {
      if (!s.on) continue;
      const d = s.foe ? edt : dt; s.life -= d;
      if (s.life <= 0) { if (s.boom) this.explode(s); this.kill(s); continue; }
      if (s.accel) { const k = 1 + s.accel * d; s.vx *= k; s.vy *= k; }
      if (s.homing) {
        let tx = 0, ty = 0, ok = false;
        if (s.foe) { tx = p.x; ty = p.y - 30; ok = true; }
        else { if (!s.target?.on) s.target = b.enemies.nearest(s.x, s.y, 420, s.hits); if (s.target) { tx = s.target.x; ty = s.target.y - s.target.r; ok = true; } }
        if (ok) { const sp = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx); let da = Math.atan2(ty - s.y, tx - s.x) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); const na = a + Math.max(-s.homing * d, Math.min(s.homing * d, da)); s.vx = Math.cos(na) * sp; s.vy = Math.sin(na) * sp; }
      }
      s.x += s.vx * d; s.y += s.vy * d;
      s.img.x = s.x; s.img.y = s.y; s.img.rotation = s.spin ? s.img.rotation + s.spin * d : Math.atan2(s.vy, s.vx);
      if (s.trail) { s.tt -= d; if (s.tt <= 0) { s.tt = 0.035 / b.fx.density; b.fx.one(s.trail > 1 ? 'smoke' : 'dot', s.x, s.y, { add: s.trail < 2, tint: s.trail > 1 ? 0xffffff : s.tint, s0: (s.trail > 1 ? 0.35 : 0.6) * s.size, life: 0.28, a: 0.7 }); } }
      if (s.foe) {
        if (b.ring && Math.hypot(s.x - b.ring.x, s.y - b.ring.y) > b.ring.r + 40) { this.kill(s); continue; }
        const dx = s.x - p.x, dy = s.y - (p.y - 34);
        if (dx * dx + dy * dy < (s.r + p.r * 0.8) ** 2 && p.dashT <= 0) { if (b.combat.hurt(s.dmg, s.x, s.y)) { if (s.boom) this.explode(s); this.kill(s); } else if (p.shield > 0 || p.iframe > 0) this.kill(s); }
        continue;
      }
      if (s.x < v.x - 160 || s.x > v.x + v.w + 160 || s.y < v.y - 160 || s.y > v.y + v.h + 160) { this.kill(s); continue; }
      b.enemies.query(s.x, s.y, s.r + 60, (e) => {
        if (!s.on || s.hits.includes(e.uid)) return;
        const dx = e.x - s.x, dy = e.y - e.r * 0.9 - s.y;
        if (dx * dx + dy * dy > (e.r * 1.05 + s.r) ** 2) return;
        s.hits.push(e.uid); this.impact(s, e);
      });
    }
  }
  private impact(s: Shot, e: Enemy) {
    const b = this.b;
    if (s.boom) { this.explode(s); this.kill(s); return; }
    b.combat.hit(e, s.dmg, { el: s.el, knock: s.knock, fx: s.x - s.vx * 0.05, fy: s.y - s.vy * 0.05, burn: s.burn, shot: true });
    b.fx.one('star', s.x, s.y, { tint: s.tint, s0: 0.65, s1: 0.1, life: 0.14, rot: Math.random() * 3 });
    if (s.heal) b.player.heal(s.heal, true);
    if (s.bounce > 0) { const n = b.enemies.nearest(s.x, s.y, 260, s.hits); if (n) { s.bounce--; const a = Math.atan2(n.y - n.r - s.y, n.x - s.x), sp = Math.hypot(s.vx, s.vy); s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp; s.life = Math.max(s.life, 0.5); return; } }
    if (s.pierce-- <= 0) this.kill(s);
  }
  private explode(s: Shot) {
    const b = this.b; b.fx.boom(s.x, s.y, s.boom, s.tint); b.audio.fx('boom', 0.5, 1.1, 0.07);
    if (s.foe) { if (Math.hypot(b.player.x - s.x, b.player.y - 30 - s.y) < s.boom + 16) b.combat.hurt(s.dmg, s.x, s.y); }
    else { b.combat.area(s.x, s.y + 16, s.boom, s.dmg, { el: s.el, knock: s.knock, burn: s.burn }); if (s.heal) b.player.heal(s.heal, true); }
  }
}
