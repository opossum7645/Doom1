import type { BattleScene } from './BattleScene';
import type { BossRt, Enemy } from './entities';
import type { FamilyId } from '../data/types';
import { ENEMIES } from '../data/content';
import { AI_TABLE } from './EnemyAI';
import { LOOP, RES } from '../art/atlas';

const CELL = 110;
/** Pool, spatial hash, steering and animation of the horde. */
export class EnemyManager {
  list: Enemy[] = []; alive = 0; private uid = 1; private grid = new Map<number, Enemy[]>(); private cells: Enemy[][] = [];
  constructor(private b: BattleScene, public cap: number) {}

  private get(): Enemy {
    let e = this.list.find((q) => !q.on);
    if (!e) { e = { img: this.b.add.image(0, 0, 'mobs', 'imp0'), mark: this.b.add.image(0, 0, 'fx', 'crownmark').setVisible(false) } as unknown as Enemy; this.list.push(e); }
    return e;
  }
  spawn(fam: FamilyId, x: number, y: number, mini = false, boss: BossRt | null = null): Enemy | null {
    if (this.alive >= this.cap && !mini && !boss) return null;
    const e = this.get(), D = ENEMIES[fam], b = this.b, hm = b.director.hpMul, dm = b.director.dmgMul;
    Object.assign(e, { on: true, uid: this.uid++, fam, def: D, boss, x, y, vx: 0, vy: 0, kx: 0, ky: 0, r: D.r * (mini ? 1.5 : 1), hp: D.hp * hm * (mini ? 9 : 1), dmg: D.dmg * dm * (mini ? 1.25 : 1), spd: D.spd * (0.92 + Math.random() * 0.16) * (mini ? 0.95 : 1), armor: D.armor ?? 0, face: 1, anim: Math.random() * 6, frame: '', state: 0, st: 0, cd: 0.6 + Math.random() * 1.5, p: Math.random() * 6.28, q: 0, atk: 0, flash: 0, burn: 0, burnD: 0, shock: 0, slow: 0, stun: 0, buff: 0, pend: 0, mini, alpha: 1, scale: mini ? 1.55 : 1, born: 0.3, cloneT: 3 });
    e.max = e.hp;
    e.img.setTexture(boss ? 'boss' : 'mobs', boss ? '0_0' : fam + '0').setVisible(true).setAlpha(1).clearTint();
    e.mark.setVisible(mini);
    this.alive++; return e;
  }
  free(e: Enemy) { if (!e.on) return; e.on = false; e.img.setVisible(false); e.mark.setVisible(false); this.alive--; }
  clear() { for (const e of this.list) this.free(e); }
  /** Dissolves the rank and file when a boss takes the stage. */
  rout() { for (const e of this.list) if (e.on && !e.boss) { this.b.fx.one('smoke', e.x, e.y - e.r, { add: false, s0: 0.8, s1: 1.5, life: 0.4 }); if (!e.mini) this.b.pickups.gem(e.x, e.y, e.def.xp); this.free(e); } }

  rebuild() {
    for (const c of this.cells) c.length = 0; let n = 0; this.grid.clear();
    for (const e of this.list) { if (!e.on) continue; const k = (Math.floor(e.x / CELL) + 5000) * 10007 + Math.floor(e.y / CELL) + 5000; let c = this.grid.get(k); if (!c) { c = this.cells[n] ?? (this.cells[n] = []); n++; this.grid.set(k, c); } c.push(e); }
  }
  query(x: number, y: number, r: number, cb: (e: Enemy) => void) {
    const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), y0 = Math.floor((y - r) / CELL), y1 = Math.floor((y + r) / CELL);
    if ((x1 - x0) * (y1 - y0) > 120) { for (const e of this.list) if (e.on && Math.abs(e.x - x) < r && Math.abs(e.y - y) < r) cb(e); return; }
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const c = this.grid.get((i + 5000) * 10007 + j + 5000); if (c) for (let k = 0; k < c.length; k++) if (c[k].on) cb(c[k]); }
  }
  nearest(x: number, y: number, r: number, skip?: number[]): Enemy | null {
    let best: Enemy | null = null, bd = r * r;
    for (const e of this.list) { if (!e.on || (skip && skip.includes(e.uid))) continue; const dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy - (e.boss ? 9000 : 0); if (d < bd) { bd = d; best = e; } }
    return best;
  }
  /** Auto-aim: closest reachable threat, preferring dangers and skipping targets already doomed by shots in flight. */
  target(x: number, y: number, range: number): Enemy | null {
    let best: Enemy | null = null, bs = Infinity;
    for (const e of this.list) {
      if (!e.on || (e.boss && e.boss.inv > 0)) continue;
      const d = Math.hypot(e.x - x, e.y - y) - e.r; if (d > range) continue;
      let s = d;
      if (e.fam === 'goblin' && !e.boss) s -= 70; if (e.state === 1) s -= 40; if (e.mini) s -= 50; if (e.boss) s -= 60;
      if (e.fam === 'assassin' && e.alpha < 0.5) s += 90; if (e.pend >= e.hp) s += 400;
      if (s < bs) { bs = s; best = e; }
    }
    return best;
  }
  update(dt: number, edt: number) {
    const b = this.b, P = b.player, v = b.view, far = Math.hypot(v.w, v.h) * 0.5 + 330;
    for (const e of this.list) {
      if (!e.on) continue;
      // damage over time ignores time dilation
      if (e.burn > 0) { const o = e.burn; e.burn -= dt; if (Math.floor(o * 2.5) !== Math.floor(e.burn * 2.5)) { b.combat.hit(e, e.burnD, { el: 'fire', dot: true, raw: true, quiet: this.alive > 60 }); if (!e.on) continue; if (Math.random() < 0.6) b.fx.one('flame', e.x + (Math.random() - 0.5) * e.r, e.y - e.r, { add: false, tint: 0xff8a2e, s0: 0.6, life: 0.35, vy: -90 }); } if (e.burn <= 0) e.burnD = 0; }
      if (e.shock > 0) e.shock -= dt; if (e.flash > -0.3) e.flash -= dt; e.pend *= Math.exp(-3 * dt);
      let d = edt; if (e.stun > 0) { e.stun -= dt; d = 0; } else if (e.slow > 0) { e.slow -= dt; d *= e.boss ? 0.8 : 0.5; } if (e.buff > 0) { e.buff -= edt; d *= 1.3; }
      if (e.born > 0) e.born -= dt; if (e.atk > 0) e.atk -= d;
      if (d > 0) {
        e.anim += d; e.st -= d; e.cd -= d;
        const dx = P.x - e.x, dy = P.y - e.y, q = Math.hypot(dx, dy) || 1;
        if (Math.abs(dx) > 6 && !(e.state === 2)) e.face = dx > 0 ? 1 : -1;
        if (e.boss) b.bosses.think(e, d, dx, dy, q); else {
          AI_TABLE[e.fam](e, d, b, dx, dy, q); if (!e.on) continue;
          if (e.mini && !e.boss) { e.cloneT -= d; if (e.cloneT <= 0) { e.cloneT = 3.6; e.atk = 0.4; const o = Math.random() * 6; for (let i = 0; i < 12; i++) b.shots.foe(e.x, e.y - e.r, o + (i * 6.283) / 12, 165, e.dmg * 0.7, 0xffb02e); } }
          if (q > far && !b.ring) { const a = Math.atan2(P.vy || Math.random() - 0.5, P.vx || Math.random() - 0.5) + (Math.random() - 0.5) * 2; e.x = P.x + Math.cos(a) * (far - 200); e.y = P.y + Math.sin(a) * (far - 200); }
        }
        e.x += e.vx * d; e.y += e.vy * d;
        // contact damage
        if (q < e.r * 0.8 + P.r && e.dmg && (e.fam !== 'goblin' || e.boss) && !(e.fam === 'leech' && !e.boss) && !(e.fam === 'assassin' && !e.boss && e.state === 0)) b.combat.hurt(e.dmg, e.x, e.y);
      }
      if (e.kx || e.ky) { e.x += e.kx * dt; e.y += e.ky * dt; const k = Math.exp(-7 * dt); e.kx *= k; e.ky *= k; }
      if (b.ring) { const rx = e.x - b.ring.x, ry = e.y - b.ring.y, m = Math.hypot(rx, ry), R = b.ring.r - e.r * 0.5; if (m > R) { e.x = b.ring.x + (rx / m) * R; e.y = b.ring.y + (ry / m) * R; } }
    }
    this.rebuild();
    // separation keeps the horde readable
    for (const e of this.list) { if (!e.on || e.boss) continue; this.query(e.x, e.y, e.r + 30, (o) => { if (o.uid <= e.uid || o.boss || !!o.def.fly !== !!e.def.fly) return; const dx = o.x - e.x, dy = o.y - e.y, m = e.r + o.r - 6, q = dx * dx + dy * dy; if (q < m * m && q > 0.01) { const l = Math.sqrt(q), k = Math.min(6, (m - l) * 0.3), w = e.r / (e.r + o.r); e.x -= (dx / l) * k * (1 - w) * 2; e.y -= (dy / l) * k * (1 - w) * 2; o.x += (dx / l) * k * w * 2; o.y += (dy / l) * k * w * 2; } }); }
    for (const e of this.list) if (e.on) this.draw(e);
  }
  private draw(e: Enemy) {
    const f = e.boss ? `${e.boss.phase - 1}_${e.atk > 0 ? (e.atk > 0.18 ? 'a1' : 'a0') : Math.floor(e.anim * 8) % LOOP}` : e.fam + (e.atk > 0 ? LOOP : Math.floor(e.anim * (6 + e.spd / 22)) % LOOP);
    if (f !== e.frame) { e.frame = f; e.img.setFrame(f); }
    const pop = e.born > 0 ? 1 - (e.born / 0.3) ** 2 : 1, br = 1 + Math.sin(e.anim * 6) * 0.025, sq = e.flash > 0 ? 1.07 : 1;
    const res = e.boss ? Math.min(1.25, RES) : RES, s = (e.boss ? e.boss.def.scale : e.scale) * pop;
    e.img.setPosition(e.x, e.y).setScale((s * sq * (2 - br)) / res, (s * br * (2 - sq)) / res).setDepth(e.y + (e.def.fly && !e.boss ? 60 : 0)); e.img.flipX = e.face < 0; e.img.alpha = e.alpha;
    if (e.flash > 0) e.img.setTintFill(0xffffff); else if (e.stun > 0) e.img.setTint(0xffe89a); else if (e.slow > 0 || this.b.etime < 0.9) e.img.setTint(0x9fd4ff); else if (e.burn > 0) e.img.setTint(0xffb898); else if (e.buff > 0) e.img.setTint(0xffa0a0); else e.img.clearTint();
    if (e.mini) e.mark.setPosition(e.x, e.y - e.img.displayHeight * 0.86 + Math.sin(e.anim * 4) * 4).setScale(1.2 / RES).setDepth(e.y + 1);
  }
}
