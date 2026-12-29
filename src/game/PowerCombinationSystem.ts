import type { BattleScene } from './BattleScene';
import type { Element } from '../data/types';
import { FUSIONS, type FusionDef, type FusionId } from '../data/content';
import { passive } from '../core/state';
import { ELC } from './CombatSystem';
import { RES } from '../art/atlas';
import { DEPTH } from './ParticleManager';

const CD = 13;
/** Fifteen fusions. Casting a power while owning its partner element unleashes the combined effect. */
export class PowerCombinationSystem {
  cd = 0; private turn = 0;
  constructor(private b: BattleScene) {}
  /** Fusions reachable from the active element with what the sovereign owns now. */
  options(el: Element): FusionDef[] { const own = this.b.abilities.elements(); return FUSIONS.filter((f) => f.id !== 'apocalypse' && ((f.a === el && own.has(f.b)) || (f.b === el && own.has(f.a)))); }
  onCast(el: Element) { if (this.cd > 0) return; const L = this.options(el); if (!L.length) return; const f = L.find((q) => !this.b.save.data.fusions.includes(q.id)) ?? L[this.turn++ % L.length]; this.cd = CD * (1 - passive(this.b.run, 'cooldown') * 0.7); this.b.after(0.28, () => this.fuse(f.id)); }
  update(dt: number) { if (this.cd > 0) this.cd -= dt; }
  private announce(id: FusionId) {
    const b = this.b, f = FUSIONS.find((q) => q.id === id)!, d = b.save.data, isNew = !d.fusions.includes(id); if (isNew) d.fusions.push(id); if (!b.run.fusions.includes(id)) b.run.fusions.push(id);
    b.state.bump('fusionsCast'); b.ui.fusion(f.name, isNew);
  }
  fuse(id: FusionId) {
    const b = this.b, p = b.player, F = b.fx; if (p.hp <= 0) return; const A = 1 + passive(b.run, 'area'), d = 60 * (1 + b.run.level * 0.07), D = (o: object) => ({ power: true, ...o });
    this.announce(id); b.audio.fx('fusion', 0.8); const f = FUSIONS.find((q) => q.id === id)!; F.one('rune', p.x, p.y, { low: true, tint: ELC[f.a], s0: 0.3, s1: 1.5, life: 0.6, vr: 5 }); F.one('rune', p.x, p.y, { low: true, tint: ELC[f.b], s0: 1.5, s1: 0.4, life: 0.6, vr: -5 });
    const rnd = (r = 330) => { const e = b.enemies.list.filter((q) => q.on && Math.hypot(q.x - p.x, q.y - p.y) < 460); return e.length ? e[Math.floor(Math.random() * e.length)] : { x: p.x + (Math.random() - 0.5) * r * 2, y: p.y + (Math.random() - 0.5) * r * 2 }; };
    const every = (dur: number, step: number, fn: (i: number) => void, end?: () => void) => { let a = step, i = 0; b.during(dur, (dt) => { a += dt; if (a >= step) { a -= step; fn(i++); } }, end); };
    switch (id) {
      case 'magmastorm': every(5, 0.3, () => { const { x, y } = rnd(); F.bolt(x + 30, y - 560, x, y, 0xffb02e, 11, 0.22); F.boom(x, y, 56, 0xff7a2e); b.combat.area(x, y, 78 * A, d, D({ el: 'thunder', stun: 0.3 })); b.zones.add({ x, y, r: 62 * A, dur: 2.6, tick: 0.5, dmg: d * 0.25, foe: false, ally: true, el: 'fire', col: ELC.fire, quiet: true }); b.audio.fx('p_thunder', 0.25, 1.4, 0.2); }); break;
      case 'singularity': { const t = rnd(200); b.abilities.well(t.x, t.y, 250 * A, 2.6, d * 0.3, 'gravity', (x, y) => { F.boom(x, y, 190 * A, 0xff4fc8); F.ring(x, y, 280 * A, 0xff4fc8, 0.5); b.combat.area(x, y, 250 * A, d * 3, D({ el: 'plasma', knock: 420 })); for (let i = 0; i < 14; i++) b.shots.fire(x, y, (i * 6.283) / 14, 480, { frame: 'lance', dmg: d * 0.5, tint: 0xff7ad8, el: 'plasma', pierce: 3, life: 0.8 }); b.shake(14, 0.4); b.audio.fx('boom', 0.9, 0.7); }); break; }
      case 'dimkill': { b.timeWarp = Math.max(b.timeWarp, 2.4); b.freeze = Math.max(b.freeze, 1.7); p.iframe = Math.max(p.iframe, 2.2); const seen: number[] = [], x0 = p.x, y0 = p.y; every(1.44, 0.12, () => { const e = b.enemies.nearest(x0, y0, 520, seen) ?? b.enemies.nearest(x0, y0, 520); if (!e) return; seen.push(e.uid); const q = Math.random() * 6.28; p.x = e.x + Math.cos(q) * 40; p.y = e.y + Math.sin(q) * 40; F.one('slash', e.x, e.y - e.r, { tint: 0xc77dff, s0: 0.9, s1: 1.2, life: 0.22, rot: Math.random() * 6 }); b.combat.hit(e, d * 2.4, D({ el: 'shadow', crit: 0.6 })); b.audio.fx('blade', 0.7, 1.2); }, () => { p.x = x0; p.y = y0; F.ring(p.x, p.y, 200, 0xc77dff); }); break; }
      case 'titanimpact': p.giveShield(50 + b.run.level * 2, 5); for (let k = 0; k < 3; k++) b.after(k * 0.42, () => { b.zones.add({ shape: 'ring', x: p.x, y: p.y, r: 20, w: 56, dur: 0.5, grow: 760 * A, dmg: d * 1.3, foe: false, ally: true, el: 'force', col: k % 2 ? ELC.shield : ELC.force }); b.enemies.query(p.x, p.y, 260 * A, (e) => { e.stun = Math.max(e.stun, e.boss ? 0.1 : 0.9); }); F.burst('shard', p.x, p.y, 9, 420, { add: false, tint: 0xffd36a, g: 700 }); b.shake(12, 0.25); b.audio.fx('slam', 0.9, 0.9); }); break;
      case 'supernova': { const o = b.add.image(p.x, p.y - 170, 'fx', 'powerorb').setTint(0xffb02e).setDepth(DEPTH.high); b.during(1.3, (dt, t) => { o.setPosition(p.x, p.y - 170 - t * 20).setScale((0.4 + t * 1.6) / RES); o.rotation += dt * 5; F.one('dot', o.x + (Math.random() - 0.5) * 240, o.y + (Math.random() - 0.5) * 240, { tint: 0xffe08a, life: 0.3, s0: 0.7 }); }, () => { o.destroy(); b.ui.flash('#fff2c0', 0.35); F.boom(p.x, p.y, 240 * A, 0xffa02e); F.ring(p.x, p.y, 440 * A, 0xffe14d, 0.6); b.combat.area(p.x, p.y, 390 * A, d * 3.2, D({ el: 'fire', burn: d * 0.5, knock: 460 })); b.shake(18, 0.5); b.audio.fx('ult', 0.7, 1.1); }); break; }
      case 'quantumstorm': { let q = Math.random() * 6; b.abilities.well(p.x, p.y, 175 * A, 5, d * 0.35, 'gravity', undefined, (o, dt) => { q += dt * 1.3; o.x = p.x + Math.cos(q) * 210; o.y = p.y + Math.sin(q) * 170; if (Math.random() < dt * 5) b.combat.chain(o.x, o.y, 4, 210 * A, d * 0.7, D({})); }); break; }
      case 'reactive': { p.giveShield(60 + b.run.level * 3, 8); const burst = (n: number) => { for (let i = 0; i < n; i++) b.shots.fire(p.x, p.y - 40, (i * 6.283) / n + Math.random() * 0.3, 540, { dmg: d * 0.55, tint: 0xff7ad8, el: 'plasma', pierce: 2, life: 0.8, homing: 2 }); }; p.onShieldHit = () => { burst(14); b.audio.fx('p_plasma', 0.5, 1.3); }; p.onShieldEnd = () => burst(24); every(8, 0.8, () => { if (p.shield > 0) burst(7); }); break; }
      case 'devour': for (let i = 0; i < 12; i++) b.after(i * 0.12, () => { b.shots.fire(p.x, p.y - 60, Math.random() * 6.28, 300, { frame: 'skull', dmg: d * 0.9, tint: 0xffb080, el: 'fire', homing: 7, accel: 0.8, boom: 62 * A, life: 3, trail: 1, heal: 2.5, burn: d * 0.3 }); }); break;
      case 'chrono': b.freeze = Math.max(b.freeze, 2.6); F.one('clock', p.x, p.y, { low: true, tint: 0x4de0e0, s0: 0.5, s1: 4, life: 0.8, vr: 3 }); every(2.6, 0.3, () => { let n = 0; b.enemies.query(p.x, p.y, 440, (e) => { if (n++ > 16) return; F.bolt(e.x + 14, e.y - 130, e.x, e.y - e.r * 0.5, 0x7df5ff, 4, 0.14); b.combat.hit(e, d * 0.6, D({ el: 'thunder', quiet: n > 6 })); }); b.audio.fx('gauntlets', 0.5, 1.4); }); break;
      case 'spectral': for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.6, o = b.add.image(p.x, p.y, 'hero', 'run2').setTint(0xa45cff).setBlendMode('ADD').setScale(0.95 / Math.max(1, RES * 0.85)); let hx = p.x, hy = p.y; b.during(1.7, (dt, t) => { const e = t > 0.35 ? b.enemies.nearest(hx, hy, 460) : null, q = e ? Math.atan2(e.y - hy, e.x - hx) : a; hx += Math.cos(q) * 330 * dt; hy += Math.sin(q) * 330 * dt; o.setPosition(hx, hy).setFrame('run' + (Math.floor(t * 16) % 10)).setDepth(hy); o.flipX = Math.cos(q) < 0; if (Math.random() < 0.6) F.one('flame', hx, hy - 20, { tint: 0xa45cff, s0: 1, life: 0.4, vy: -60 }); }, () => { o.destroy(); F.boom(hx, hy - 20, 110 * A, 0xb05cff); b.combat.area(hx, hy, 130 * A, d * 1.7, D({ el: 'fire', knock: 260 })); b.audio.fx('boom', 0.6, 1.1); }); } break;
      case 'collapse': { const t = rnd(160); b.abilities.well(t.x, t.y, 310 * A, 1.3, d * 0.2, 'gravity', (x, y) => { const o = b.add.image(x, y - 700, 'fx', 'fist').setDepth(DEPTH.high).setScale((1.9 * A) / RES).setTint(0xd0b0ff); b.during(0.28, (_dt, q) => o.setPosition(x, y - 700 * (1 - q / 0.28) - 50), () => { b.combat.area(x, y, 230 * A, d * 4, D({ el: 'force', stun: 2, knock: 200 })); F.boom(x, y, 210 * A, 0xc09aff); F.ring(x, y, 330 * A, 0xffb52e, 0.5); b.shake(24, 0.5); b.hitstop = 0.1; b.audio.fx('p_titanfist', 0.9, 0.8); b.during(0.4, (_d, q) => o.setAlpha(1 - q / 0.4), () => o.destroy()); }); }); break; }
      case 'galvanic': for (let i = 0; i < 4; i++) b.zones.add({ shape: 'line', follow: p, ang: (i * Math.PI) / 2, len: 400 * A, w: 24, dur: 4.5, tick: 0.22, spin: 1.7, dmg: d * 0.42, foe: false, ally: true, el: 'thunder', col: i % 2 ? 0xff5ad8 : 0x7fd8ff, quiet: true }); b.audio.fx('laser', 0.8); break;
      case 'vital': p.giveShield(70 + b.run.level * 3, 7); b.combat.vitalT = 7; every(7, 0.45, () => { b.combat.area(p.x, p.y, 180 * A, d * 0.4, D({ el: 'soul', quiet: true })); F.ring(p.x, p.y, 180 * A, 0x8dff8a, 0.4, 0.7); }); break;
      case 'timeinferno': b.timeWarp = Math.max(b.timeWarp, 3); b.combat.area(p.x, p.y, 440 * A, d * 0.6, D({ el: 'fire', burn: d * 0.5 })); b.after(0.9, () => { b.enemies.query(p.x, p.y, 520, (e) => { if (e.burn > 0) { const x = e.burnD * 9; e.burn = 0; F.boom(e.x, e.y - e.r, 46, 0x5fe8d8); b.combat.hit(e, x, D({ el: 'fire' })); } }); b.shake(12, 0.3); b.audio.fx('p_inferno', 0.9, 1.4); }); break;
      case 'apocalypse': this.apocalypse(); break;
    }
  }
  apocalypse() {
    const b = this.b, p = b.player, F = b.fx; this.announce('apocalypse'); b.audio.fx('apoc'); b.ui.flash('#ffd0c0', 0.5); b.shake(20, 0.8); b.shots.clearFoes(); p.apoc = 12; p.heal(40);
    F.one('rune', p.x, p.y, { low: true, tint: 0xff3d5e, s0: 0.3, s1: 3.6, life: 1.1, vr: 3 }); F.boom(p.x, p.y - 40, 200, 0xff5a3a); b.combat.area(p.x, p.y, 420, 260 * (1 + b.run.level * 0.08), { el: 'arcane', knock: 500, power: true });
    const E: Element[] = ['fire', 'thunder', 'plasma', 'shadow', 'gravity', 'soul']; let a = 0, i = 0;
    b.during(12, (dt) => { a += dt; if (a < 0.55) return; a = 0; const el = E[i++ % 6], T = b.enemies.list.filter((e) => e.on && b.inView(e.x, e.y)); for (let k = 0; k < 4 && T.length; k++) { const e = T[Math.floor(Math.random() * T.length)]; F.bolt(p.x, p.y - 80, e.x, e.y - e.r, ELC[el], 8, 0.2); F.boom(e.x, e.y - e.r, 60, ELC[el]); b.combat.area(e.x, e.y, 90, 70 * (1 + b.run.level * 0.06), { el, power: true, quiet: k > 1 }); } b.audio.fx('p_thunder', 0.3, 1.2, 0.2); });
  }
}
