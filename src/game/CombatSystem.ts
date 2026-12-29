import type { BattleScene } from './BattleScene';
import type { Enemy } from './entities';
import type { Element } from '../data/types';
import { ELEMENT_COLOR } from '../art/icons';
import { toInt } from '../art/pen';
import { passive } from '../core/state';
import { buzz } from '../core/audio';

export const ELC = Object.fromEntries(Object.entries(ELEMENT_COLOR).map(([k, v]) => [k, toInt(v)])) as Record<Element, number>;
export interface HitOpt { el?: Element; knock?: number; fx?: number; fy?: number; burn?: number; power?: boolean; shot?: boolean; quiet?: boolean; dot?: boolean; stun?: number; slow?: number; crit?: number; raw?: boolean }

/** All damage passes through here: crits, combo, elements, knockback, shields, death. */
export class CombatSystem {
  combo = 0; comboT = 0; best = 0; private leech = 0; vitalT = 0;
  constructor(private b: BattleScene) {}

  hit(e: Enemy, base: number, o: HitOpt = {}) {
    const b = this.b, s = b.run; if (!e.on || e.hp <= 0) return;
    if (e.boss && e.boss.inv > 0) { if (!o.dot && Math.random() < 0.2) b.fx.one('ring', e.x, e.y - e.r, { s0: 0.2, s1: 0.8, tint: 0xffffff, life: 0.2 }); return; }
    const el = o.el ?? 'arcane', elem = 1 + passive(s, 'elemental');
    let d = base;
    if (!o.raw) d *= (1 + passive(s, 'damage') + passive(s, 'knock') * 0.12) * (o.power ? 1 + passive(s, 'power') : 1) * (b.player.apoc > 0 ? 2.2 : 1) * (1 + Math.min(this.combo, 200) * 0.001);
    if (e.shock > 0 && !o.dot) d *= 1 + 0.18 * elem;
    // knights parry frontal shots
    if (o.shot && e.fam === 'knight' && !e.boss && e.state === 0 && e.stun <= 0 && o.fx !== undefined && Math.sign(o.fx - e.x) === e.face) { d *= 0.35; b.fx.one('star', e.x + e.face * 26, e.y - 46, { tint: 0xffffff, s0: 0.7, life: 0.12 }); }
    d *= 1 - e.armor;
    const crit = !o.dot && Math.random() < 0.06 + passive(s, 'crit') + (o.crit ?? 0);
    if (crit) { d *= 1.8 + passive(s, 'critdmg'); b.save.data.stats.crits++; }
    d = Math.min(d, e.hp + 1);
    e.hp -= d; if (!e.boss) e.flash = Math.max(e.flash, 0.07); else if (e.flash < -0.2) e.flash = 0.06; /* rapid fire must not bleach the boss */ b.dealt += d;
    if (this.vitalT > 0 && Math.hypot(e.x - b.player.x, e.y - b.player.y) < 240) { this.leech += d * 0.05; if (this.leech >= 1) { b.player.heal(this.leech, true); this.leech = 0; } }
    if (!o.quiet || crit) b.fx.num(e.x, e.y - e.r * 2.1, d, crit, crit ? 0xffe14d : o.dot ? 0xff9a4a : o.power ? 0xbfe8ff : 0xffffff);
    if (!o.dot) {
      b.audio.fx(crit ? 'crit' : 'hit', crit ? 0.7 : 0.45, 1, crit ? 0.06 : 0.05);
      if (crit) b.fx.burst('shard', e.x, e.y - e.r, 3, 240, { add: false, tint: 0xffe14d, s0: 0.7, g: 500, life: 0.4 });
      if (el === 'fire') { e.burn = Math.max(e.burn, 3); e.burnD = Math.max(e.burnD, (o.burn || base * 0.16) * elem); }
      else if (o.burn) { e.burn = 3; e.burnD = Math.max(e.burnD, o.burn * elem); }
      if (el === 'thunder') e.shock = 2.5; if (el === 'gravity' || el === 'time') e.slow = Math.max(e.slow, 1.2 * elem);
      if (o.slow) e.slow = Math.max(e.slow, o.slow); if (o.stun) e.stun = Math.max(e.stun, e.boss ? o.stun * 0.15 : e.mini ? o.stun * 0.5 : o.stun);
      if (o.knock && o.fx !== undefined) { const dx = e.x - o.fx, dy = e.y - (o.fy ?? e.y), m = Math.hypot(dx, dy) || 1, k = (o.knock * (1 + passive(s, 'knock'))) / (e.boss ? 14 : e.mini ? 5 : 0.5 + e.r / 34); e.kx += (dx / m) * k; e.ky += (dy / m) * k; }
    }
    if (e.hp <= 0) this.kill(e, el);
  }
  area(x: number, y: number, r: number, dmg: number, o: HitOpt = {}) { let n = 0; this.b.enemies.query(x, y, r + 60, (e) => { if (Math.hypot(e.x - x, e.y - e.r * 0.5 - y) < r + e.r) { n++; this.hit(e, dmg, { fx: x, fy: y, ...o }); } }); return n; }
  chain(x: number, y: number, n: number, range: number, dmg: number, o: HitOpt = {}, first?: Enemy | null) {
    const seen: number[] = []; let cx = x, cy = y, e = first ?? this.b.enemies.nearest(x, y, range * 1.3, seen);
    for (let i = 0; i < n && e; i++) { const ey = e.y - e.r; this.b.fx.bolt(cx, cy, e.x, ey, ELC.thunder, Math.max(3, 7 - i * 0.4), 0.2); this.b.fx.flash(e.x, ey, 34, ELC.thunder, 0.15, 0.8); seen.push(e.uid); cx = e.x; cy = ey; this.hit(e, dmg * Math.pow(0.93, i), { el: 'thunder', ...o }); e = this.b.enemies.nearest(cx, cy, range, seen); }
    return seen.length;
  }
  kill(e: Enemy, el: Element) {
    const b = this.b; if (!e.on) return; e.hp = 0;
    if (e.boss) { b.bosses.defeated(e); return; }
    const col = toInt(e.def.color), y = e.y - e.r;
    this.combo++; this.comboT = 2.6; this.best = Math.max(this.best, this.combo);
    if (this.combo % 25 === 0) { b.audio.fx('combo', 0.8, 1 + Math.min(0.6, this.combo / 400)); b.ui.combo(this.combo); }
    b.run.kills++; b.save.data.stats.kills++; b.state.bump('kills'); if (e.mini) b.state.bump('elites');
    b.run.score += Math.round(e.def.score * (e.mini ? 12 : 1) * (1 + b.run.wave * 0.08) * (1 + Math.min(this.combo, 150) * (b.run.mode === 'timeattack' ? 0.02 : 0.01)));
    b.player.charge(e.mini ? 20 : 1.1);
    // each family bursts with its own signature
    const F = b.fx;
    switch (e.fam) {
      case 'goblin': F.boom(e.x, y, 60, 0xffb02e); this.area(e.x, e.y, 80, 20, { el: 'fire', raw: true, quiet: true }); break;
      case 'wraith': F.one('smoke', e.x, y, { tint: 0x9fe4ff, s0: 0.8, s1: 1.8, life: 0.4, vy: -90, a: 0.8 }); F.burst('dot', e.x, y, 6, 160, { tint: col, vy: -80 }); break;
      case 'brute': case 'knight': F.burst('shard', e.x, y, 9, 330, { add: false, tint: col, s0: 1.2, g: 700, life: 0.55 }); F.flash(e.x, y, 70, 0xffc23d); break;
      case 'sniper': case 'assassin': F.one('rune', e.x, e.y, { tint: col, s0: 0.1, s1: 0.42, life: 0.35, vr: 5 }); F.one('smoke', e.x, y, { add: false, tint: col, s0: 0.7, s1: 1.4, life: 0.35 }); break;
      case 'beast': F.boom(e.x, y, 110, 0x35e0c8); F.burst('shard', e.x, y, 14, 420, { add: false, tint: 0x35e0c8, s0: 1.6, g: 600, life: 0.7 }); break;
      case 'leech': F.burst('dot', e.x, y, 10, 220, { add: false, tint: 0xff6ad8, s0: 0.9, g: 500 }); break;
      case 'commander': F.boom(e.x, y, 80, 0xff7a1e); F.burst('flame', e.x, y, 7, 220, { add: false, tint: 0xffb02e, vy: -80, s0: 0.8 }); break;
      default: F.one('boom0', e.x, y, { add: false, s0: 0.5, s1: 0.5, life: 0.3, tint: col }).boom = true; F.burst('dot', e.x, y, 4, 190, { tint: col });
    }
    if (el === 'fire') F.one('flame', e.x, y, { add: false, tint: 0xff8a2e, s0: 1.1, life: 0.4, vy: -120 });
    b.audio.fx(e.r > 30 || e.mini ? 'bigdie' : 'die', e.r > 30 || e.mini ? 0.7 : 0.6, 1, 0.045);
    if (e.r > 30 || e.mini) b.shake(e.mini ? 10 : 4, 0.18);
    b.pickups.drop(e); b.enemies.free(e);
  }
  /** Returns true when health was actually lost. */
  hurt(dmg: number, x: number, y: number): boolean {
    const b = this.b, p = b.player; if (p.dashT > 0 || p.iframe > 0 || p.hp <= 0 || b.cine || p.apoc > 0) return false;
    if (p.shield > 0) { p.shield -= dmg; p.iframe = 0.22; b.fx.ring(p.x, p.y - 40, 90, ELC.shield, 0.25); b.audio.fx('p_barrier', 0.4, 1.7, 0.1); p.onShieldHit?.(); if (p.shield <= 0) { p.breakShield(); } return false; }
    const d = dmg * (1 - Math.min(0.6, passive(b.run, 'armor'))) * b.dmgMul;
    p.hp -= d; p.iframe = 0.6; p.hitT = 0.25; this.combo = Math.floor(this.combo * 0.5);
    const a = Math.atan2(p.y - y, p.x - x); p.kx += Math.cos(a) * 180; p.ky += Math.sin(a) * 180;
    b.fx.burst('shard', p.x, p.y - 50, 6, 260, { add: false, tint: 0xff4a5e, s0: 0.9, g: 500 }); b.shake(9, 0.2); b.audio.fx('hurt', 0.9); buzz(40); b.ui.hurt(); b.hitstop = Math.max(b.hitstop, 0.05);
    if (p.hp <= 0) b.playerDown();
    return true;
  }
  update(dt: number) {
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0;
    if (this.vitalT > 0) this.vitalT -= dt;
  }
}
