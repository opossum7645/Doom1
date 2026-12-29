import type { BattleScene } from './BattleScene';
import type { Element, PowerId } from '../data/types';
import { POWERS } from '../data/content';
import { passive } from '../core/state';
import { ELC } from './CombatSystem';
import { RES } from '../art/atlas';
import { buzz } from '../core/audio';
import { DEPTH } from './ParticleManager';

/** The twelve absorbed powers, their cooldowns, and the ultimate. */
export class AbilitySystem {
  cd = new Map<PowerId, number>();
  constructor(private b: BattleScene) {}
  lv(id: PowerId) { return this.b.run.powers.find((p) => p.id === id)?.lv ?? 0; }
  maxCd(id: PowerId) { return POWERS[id].cd * (1 - Math.min(0.6, passive(this.b.run, 'cooldown'))) * Math.pow(0.96, this.lv(id) - 1); }
  dmg(id: PowerId) { return POWERS[id].dmg * (1 + 0.3 * (this.lv(id) - 1)) * (1 + this.b.run.level * 0.05); }
  elements(): Set<Element> { return new Set(this.b.run.powers.map((p) => POWERS[p.id].el)); }
  /** SPECIAL button: the active power, plus its fusion when a partner element is owned. */
  special() {
    const b = this.b, id = b.run.active; if (b.cine || b.player.hp <= 0) return false; if ((this.cd.get(id) ?? 0) > 0) { b.audio.fx('error', 0.4); return false; }
    this.cd.set(id, this.maxCd(id)); this.cast(id, 1); b.player.castT = 0.42; buzz(25); b.state.bump('powersCast');
    b.combos.onCast(POWERS[id].el); return true;
  }
  setActive(id: PowerId) { if (this.b.run.powers.some((p) => p.id === id)) { this.b.run.active = id; this.b.audio.fx('ui'); } }
  /** Powers that are not on the button strike by themselves at a slower pace. */
  update(dt: number) {
    const b = this.b; for (const p of b.run.powers) {
      const c = this.cd.get(p.id) ?? 0; if (c > 0) { this.cd.set(p.id, c - dt); continue; }
      if (p.id !== b.run.active && !b.cine && b.player.hp > 0 && b.enemies.nearest(b.player.x, b.player.y, 380)) { this.cd.set(p.id, this.maxCd(p.id) * 1.7); this.cast(p.id, 0.8); }
    }
  }
  ultimate() {
    const b = this.b, p = b.player; if (p.ult < 100 || b.cine || p.hp <= 0) { if (p.ult < 100) b.audio.fx('error', 0.4); return false; }
    p.ult = 0; p.castT = 0.8; buzz([40, 30, 80]); b.state.bump('powersCast');
    if (this.elements().size >= 6 || Object.keys(b.save.data.powers).length >= 12) { b.combos.apocalypse(); return true; }
    // Sovereign's Decree
    b.audio.fx('ult'); b.ui.flash('#eafff4', 0.35); b.hitstop = 0.12; b.shake(18, 0.6); p.iframe = Math.max(p.iframe, 1.4); b.shots.clearFoes();
    const base = 190 * (1 + b.run.level * 0.08); b.fx.one('rune', p.x, p.y, { low: true, tint: b.glowCol, s0: 0.5, s1: 3.2, life: 1, vr: 2 });
    for (let k = 0; k < 3; k++) b.after(k * 0.16, () => { b.zones.add({ shape: 'ring', x: p.x, y: p.y, r: 30, w: 70, dur: 0.6, grow: 1050, dmg: base * (k ? 0.45 : 1), foe: false, ally: true, el: 'arcane', col: k % 2 ? 0xffd36a : b.glowCol }); b.fx.burst('star', p.x, p.y - 40, 14, 560, { tint: k % 2 ? 0xffd36a : b.glowCol, s0: 1.1, life: 0.6 }); });
    return true;
  }
  private cluster(range: number): [number, number] {
    const b = this.b, p = b.player; let best: [number, number] = [p.x + p.fx * 160, p.y + p.fy * 160], n = -1, i = 0;
    for (const e of b.enemies.list) { if (!e.on || (i++ % 3 && !e.boss && !e.mini)) continue; if (Math.hypot(e.x - p.x, e.y - p.y) > range) continue; let c = e.boss ? 12 : e.mini ? 6 : 0; b.enemies.query(e.x, e.y, 130, () => { c++; }); if (c > n) { n = c; best = [e.x, e.y]; } }
    return best;
  }
  cast(id: PowerId, k: number) {
    const b = this.b, p = b.player, F = b.fx, d = this.dmg(id) * k, A = 1 + passive(b.run, 'area'), col = ELC[POWERS[id].el], lv = this.lv(id);
    b.audio.fx(`p_${id}`, 0.55 + 0.35 * k, 1, 0.1);
    switch (id) {
      case 'nova': { const R = 230 * A; F.one('rune', p.x, p.y, { low: true, tint: col, s0: 0.2, s1: R / 150, life: 0.5, vr: 4 }); F.ring(p.x, p.y, R, col, 0.4); F.flash(p.x, p.y - 40, R * 0.8, col, 0.3); F.burst('star', p.x, p.y - 30, 16, 520, { tint: col, s0: 0.9, life: 0.5 }); b.combat.area(p.x, p.y, R, d, { el: 'arcane', knock: 340, power: true }); b.shake(7, 0.2); break; }
      case 'barrier': { p.giveShield((35 + 14 * lv) * (0.6 + 0.4 * k), 6 + lv * 0.4); F.ring(p.x, p.y - 40, 130, col); b.during(6, (dt, t) => { if (p.shield > 0 && Math.floor(t * 2.5) !== Math.floor((t - dt) * 2.5)) b.combat.area(p.x, p.y, 95 * A, d, { el: 'shield', knock: 200, power: true, quiet: true }); }); break; }
      case 'titanfist': { const [x, y] = this.cluster(430), R = 150 * A; b.zones.add({ x, y, r: R, warn: 0.42, dmg: 0, foe: false, col }); const f = b.add.image(x, y - 700, 'fx', 'fist').setDepth(DEPTH.high + 5).setScale((1.15 * A) / RES); b.during(0.42, (_dt, t) => f.setPosition(x, y - 700 * (1 - (t / 0.42) ** 3) - 40), () => { b.combat.area(x, y, R, d, { el: 'force', knock: 420, stun: 1.3, power: true }); F.boom(x, y, R * 0.8, 0xffd36a); F.ring(x, y, R * 1.3, 0xffb52e, 0.4); F.burst('shard', x, y, 14, 520, { add: false, tint: 0xd9c9a0, s0: 1.5, g: 900, life: 0.7 }); b.shake(15, 0.35); b.hitstop = 0.05; b.during(0.35, (_d, t) => f.setAlpha(1 - t / 0.35), () => f.destroy()); }); break; }
      case 'inferno': { const R = 200 * A; F.boom(p.x, p.y - 20, R * 0.6, 0xff7a2e); F.burst('flame', p.x, p.y - 20, 18, 460, { add: false, tint: 0xff8a2e, s0: 1.4, life: 0.6 }); b.combat.area(p.x, p.y, R, d, { el: 'fire', knock: 260, burn: d * 0.3, power: true }); b.zones.add({ x: p.x, y: p.y, r: R * 0.8, dur: 3.5, tick: 0.5, dmg: d * 0.22, foe: false, ally: true, el: 'fire', col }); b.shake(8, 0.25); break; }
      case 'thunder': { const n = b.combat.chain(p.x, p.y - 80, 10 + lv * 2, 260 * A, d, { power: true, stun: 0.5 }); if (!n) F.bolt(p.x, p.y - 80, p.x + p.fx * 200, p.y - 60 + p.fy * 200, col, 7); const t = b.enemies.nearest(p.x, p.y, 420); if (t) { F.bolt(t.x + 40, t.y - 520, t.x, t.y, col, 13, 0.25); F.ring(t.x, t.y, 90, col); b.combat.area(t.x, t.y, 90 * A, d * 0.7, { el: 'thunder', power: true }); } b.shake(7, 0.2); b.ui.flash('#dff0ff', 0.12); break; }
      case 'gravity': { const [x, y] = this.cluster(380); this.well(x, y, 230 * A, 3.2, d, 'gravity'); break; }
      case 'time': { b.timeWarp = Math.max(b.timeWarp, 4.2 + lv * 0.4); F.one('clock', p.x, p.y, { low: true, tint: col, s0: 0.4, s1: 4.4, life: 0.9, vr: -2 }); F.one('clock', p.x, p.y - 40, { tint: col, s0: 0.2, s1: 1.4, life: 0.6, vr: 3 }); b.combat.area(p.x, p.y, 420 * A, d, { el: 'time', slow: 4, power: true }); break; }
      case 'dragon': { const t = b.enemies.nearest(p.x, p.y, 600), a0 = t ? Math.atan2(t.y - p.y, t.x - p.x) : Math.atan2(p.fy, p.fx), L = 780, sx = p.x - Math.cos(a0) * 260, sy = p.y - Math.sin(a0) * 260, N = 11, parts = Array.from({ length: N }, (_, i) => b.add.image(-9999, 0, 'fx', i ? 'dragonbody' : 'dragonhead').setDepth(DEPTH.fx - i).setScale((i ? 1.15 * (1 - i / (N * 1.35)) : 1.25) / RES)), hits = new Map<number, number>(); const pos = (q: number): [number, number] => { const w = Math.sin(q * 9) * 95; return [sx + Math.cos(a0) * (L + 260) * q - Math.sin(a0) * w, sy + Math.sin(a0) * (L + 260) * q + Math.cos(a0) * w]; }; b.during(1.5, (_dt, t2) => { parts.forEach((o, i) => { const q = (t2 / 1.5) * 1.35 - i * 0.034; const [x, y] = pos(q), [x2, y2] = pos(q + 0.01); o.setPosition(x, y - 40).setVisible(q > 0).setAlpha(Math.min(1, (1.35 - q) * 6)); o.rotation = Math.atan2(y2 - y, x2 - x); if (!i) o.flipY = Math.abs(o.rotation) > Math.PI / 2; if (i % 3 === 0 && q > 0) b.enemies.query(x, y, 130, (e) => { if (Math.hypot(e.x - x, e.y - y) < 85 + e.r && t2 - (hits.get(e.uid) ?? -9) > 0.35) { hits.set(e.uid, t2); b.combat.hit(e, d, { el: 'fire', knock: 200, fx: x, fy: y, power: true, burn: d * 0.2 }); } }); if (Math.random() < 0.25) F.one('dot', x, y - 40, { tint: 0x5dffb0, s0: 1.2, life: 0.4 }); }); }, () => parts.forEach((o) => o.destroy())); b.shake(6, 0.8); break; }
      case 'warp': this.warp(d, 135 * A); break;
      case 'soul': { let n = 0; b.enemies.query(p.x, p.y, 330 * A, (e) => { if (n >= 14 || Math.hypot(e.x - p.x, e.y - p.y) > 330 * A) return; n++; const x = e.x, y = e.y - e.r; b.combat.hit(e, d, { el: 'soul', power: true }); const o = b.add.image(x, y, 'fx', 'skull').setDepth(DEPTH.fx).setScale(0.75 / RES); b.during(0.55 + n * 0.03, (_dt, t) => { const q = Math.min(1, t / 0.55) ** 2; o.setPosition(x + (p.x - x) * q + Math.sin(t * 9) * 14 * (1 - q), y + (p.y - 50 - y) * q); }, () => { o.destroy(); p.heal(2.2 + lv * 0.5, true); F.one('star', p.x, p.y - 50, { tint: col, s0: 0.8, life: 0.2 }); }); }); F.ring(p.x, p.y, 330 * A, col, 0.5); break; }
      case 'plasma': { const T = b.enemies.list.filter((e) => e.on && b.inView(e.x, e.y)); for (let i = 0; i < 12 + lv * 2; i++) b.after(i * 0.09, () => { const e = T[Math.floor(Math.random() * T.length)], x = e?.on ? e.x + (Math.random() - 0.5) * 30 : p.x + (Math.random() - 0.5) * 520, y = e?.on ? e.y : p.y + (Math.random() - 0.5) * 420; F.one('lance', x + 90, y - 330, { tint: col, vx: -500, vy: 1830, life: 0.18, s0: 1.4, s1: 1.4, stretch: true }); b.after(0.17, () => { F.boom(x, y, 52 * A, col); b.combat.area(x, y, 62 * A, d, { el: 'plasma', knock: 120, power: true }); b.audio.fx('boom', 0.3, 1.5, 0.08); }); }); break; }
      case 'core': { p.iframe = Math.max(p.iframe, 2); b.ui.flash('#ffd0d8', 0.2); F.one('rune', p.x, p.y, { low: true, tint: 0xff3d5e, s0: 3, s1: 0.2, life: 0.8, vr: 6 }); for (let i = 0; i < 18; i++) { const q = Math.random() * 6.28; F.one('streak', p.x + Math.cos(q) * 420, p.y - 40 + Math.sin(q) * 420, { tint: 0xff5a7a, vx: -Math.cos(q) * 520, vy: -Math.sin(q) * 520, life: 0.75, stretch: true }); } b.after(0.8, () => { b.shots.clearFoes(); b.ui.flash('#fff', 0.5); b.shake(24, 0.8); b.hitstop = 0.14; F.boom(p.x, p.y - 40, 280, 0xff5a5a); F.ring(p.x, p.y, 900, 0xffcf4a, 0.7); b.combat.area(p.x, p.y, 900, d, { el: 'arcane', knock: 600, stun: 1, power: true }); }); break; }
    }
  }
  /** Shared by Shadow Warp and several fusions. */
  warp(d: number, R: number) {
    const b = this.b, p = b.player, F = b.fx, blast = () => { F.one('smoke', p.x, p.y - 40, { add: false, tint: 0x8a5cff, s0: 1.4, s1: 3, life: 0.45 }); F.ring(p.x, p.y, R * 1.1, 0xa45cff); F.burst('streak', p.x, p.y - 40, 12, 460, { tint: 0xb98cff, stretch: true, life: 0.35 }); b.combat.area(p.x, p.y, R, d, { el: 'shadow', knock: 240, power: true }); };
    blast(); const [ix, iy] = b.input2.vector(), t = Math.hypot(ix, iy) > 0.1 ? null : b.enemies.nearest(p.x, p.y, 420); let dx = ix, dy = iy; if (!dx && !dy) { dx = t ? t.x - p.x : p.fx; dy = t ? t.y - p.y : p.fy; }
    const m = Math.hypot(dx, dy) || 1; p.x += (dx / m) * 250; p.y += (dy / m) * 250; p.iframe = Math.max(p.iframe, 0.8); p.shield <= 0 && F.flash(p.x, p.y - 40, 120, 0xa45cff); blast();
  }
  well(x: number, y: number, R: number, dur: number, d: number, el: Element, end?: (x: number, y: number) => void, move?: (o: { x: number; y: number }, dt: number) => void) {
    const b = this.b, o = { x, y }, img = b.add.image(x, y, 'fx', 'hole').setDepth(DEPTH.low + 3).setTint(ELC[el]); let acc = 0;
    b.during(dur, (dt, t) => { move?.(o, dt); const k = Math.min(1, t * 4) * Math.min(1, (dur - t) * 5); img.setPosition(o.x, o.y).setScale((k * (R / 100)) / RES, (k * (R / 100) * 0.72) / RES); img.rotation -= dt * 6; acc += dt; const tick = acc > 0.33; if (tick) acc = 0; b.enemies.query(o.x, o.y, R + 60, (e) => { const dx = o.x - e.x, dy = o.y - e.y, m = Math.hypot(dx, dy) || 1; if (m > R + e.r) return; if (!e.boss) { const f = Math.min(m, (e.mini ? 70 : 270) * dt); e.x += (dx / m) * f; e.y += (dy / m) * f; } if (tick) b.combat.hit(e, d, { el, power: true, quiet: true }); }); if (Math.random() < 0.5) { const q = Math.random() * 6.28; b.fx.one('dot', o.x + Math.cos(q) * R, o.y + Math.sin(q) * R * 0.75, { tint: ELC[el], vx: -Math.cos(q) * R * 2, vy: -Math.sin(q) * R * 1.5, life: 0.45, s0: 0.8 }); } }, () => { img.destroy(); end?.(o.x, o.y); });
  }
}
