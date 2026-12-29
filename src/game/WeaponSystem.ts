import type { BattleScene } from './BattleScene';
import type { WeaponId } from '../data/types';
import { WEAPONS } from '../data/content';
import { passive } from '../core/state';
import { ELC } from './CombatSystem';
import { RES } from '../art/atlas';
import { toInt } from '../art/pen';

interface W { id: WeaponId; lv: number; evo: boolean; cd: number; img: Phaser.GameObjects.Image; kick: number; ang: number; ox: number; oy: number }
const SLOT = [[46, -78], [-48, -72], [52, -30], [-54, -26]];

/** Floating relics that aim and fire on their own. Slot one is the main attack, slot two the secondary. */
export class WeaponSystem {
  list: W[] = [];
  constructor(private b: BattleScene) {}
  /** Mirrors run.weapons into live sprites. */
  sync() {
    const r = this.b.run.weapons;
    while (this.list.length > r.length) this.list.pop()!.img.destroy();
    r.forEach((w, i) => { let q = this.list[i]; if (!q) { q = { id: w.id, lv: w.lv, evo: w.evo, cd: 0.3 + i * 0.2, img: this.b.add.image(0, 0, 'fx', 'w_blaster'), kick: 0, ang: 0, ox: SLOT[i][0], oy: SLOT[i][1] }; this.list.push(q); } q.id = w.id; q.lv = w.lv; q.evo = w.evo; q.img.setFrame(`w_${w.id}${w.evo ? '_e' : ''}`); });
  }
  dps(w: W) { const D = WEAPONS[w.id], rank = this.b.save.data.weapons[w.id] ?? 1; return D.dmg * (1 + 0.26 * (w.lv - 1)) * (1 + 0.08 * (rank - 1)) * (w.evo ? 1.45 : 1); }
  update(dt: number) {
    const b = this.b, p = b.player, s = b.run, haste = (1 + passive(s, 'haste')) * (p.apoc > 0 ? 1.8 : 1), areaK = 1 + passive(s, 'area');
    this.list.forEach((w, i) => {
      const D = WEAPONS[w.id], bob = Math.sin(b.time2 * 3 + i * 1.7) * 4; w.cd -= dt; w.kick *= Math.exp(-12 * dt);
      const X = p.x + w.ox, Y = p.y + w.oy + bob, range = D.range * (w.id === 'reactor' || w.id === 'blade' ? areaK : 1 + (areaK - 1) * 0.4), t = b.cine || p.hp <= 0 ? null : b.enemies.target(p.x, p.y, range);
      const want = t && w.id !== 'reactor' ? Math.atan2(t.y - t.r - Y, t.x - X) : p.fx < 0 ? Math.PI : 0; const da = Math.atan2(Math.sin(want - w.ang), Math.cos(want - w.ang)); w.ang += da * Math.min(1, dt * 18);
      const spin = w.id === 'reactor' ? b.time2 * 2 : w.id === 'blade' && w.kick > 0.05 ? w.ang + (w.kick - 0.5) * 4 : w.ang;
      w.img.setPosition(X - Math.cos(w.ang) * w.kick * 16, Y - Math.sin(w.ang) * w.kick * 16).setRotation(spin).setScale((0.72 * (1 + w.kick * 0.25)) / RES).setDepth(p.y + (w.oy < -50 ? -1 : 1)); w.img.flipY = Math.abs(w.ang) > Math.PI / 2;
      if (t && w.cd <= 0) { w.cd = (D.rate * Math.pow(0.95, w.lv - 1)) / haste; w.kick = 1; w.ang = want; this.fire(w, X, Y, t, areaK); }
    });
  }
  private fire(w: W, x: number, y: number, t: NonNullable<ReturnType<BattleScene['enemies']['target']>>, A: number) {
    const b = this.b, p = b.player, dmg = this.dps(w), multi = Math.round(passive(b.run, 'multishot')), D = WEAPONS[w.id], col = toInt(D.color), a = Math.atan2(t.y - t.r - y, t.x - x), mx = x + Math.cos(a) * 34, my = y + Math.sin(a) * 34;
    t.pend += dmg; const extra = (w.lv >= 3 ? 1 : 0) + (w.lv >= 5 ? 1 : 0);
    if (w.id !== 'blade' && w.id !== 'reactor') b.fx.flash(mx, my, 24, col, 0.1);
    switch (w.id) {
      case 'blaster': { const n = 1 + extra + multi + (w.evo ? 2 : 0); for (let i = 0; i < n; i++) b.shots.fire(mx, my, a + (i - (n - 1) / 2) * 0.17, 640, { dmg, tint: w.evo ? 0xfff08a : col, homing: 4, pierce: w.evo ? 3 : 0, trail: 1, el: 'arcane', life: 1, knock: 60, size: w.evo ? 1.2 : 1 }); b.audio.fx('blaster', 0.5, 1, 0.06); break; }
      case 'repeater': { const n = 1 + Math.floor((extra + multi) / 2) + (w.evo ? 1 : 0); for (let i = 0; i < n; i++) b.shots.fire(mx, my, a + (Math.random() - 0.5) * 0.2 + (i - (n - 1) / 2) * 0.14, 760, { frame: 'pellet', dmg: dmg * (1 + extra * 0.12), tint: col, r: 7, life: 0.7, knock: 18, el: 'plasma', bounce: w.evo ? 2 : 0, size: 1.1 }); b.audio.fx('repeater', 0.45, 1, 0.09); break; }
      case 'gauntlets': b.combat.chain(x, y, 3 + extra + multi + (w.evo ? 4 : 0), 170 * A, dmg, { knock: 30 }, t); if (w.evo) { b.fx.ring(p.x, p.y, 130 * A, col); b.combat.area(p.x, p.y, 125 * A, dmg * 0.6, { el: 'thunder', knock: 160 }); } b.audio.fx('gauntlets', 0.55, 1, 0.1); break;
      case 'shotgun': { const n = 6 + extra * 2 + multi * 2; for (const o of w.evo ? [0, Math.PI] : [0]) for (let i = 0; i < n; i++) b.shots.fire(mx, my, a + o + (i / (n - 1) - 0.5) * 0.85 + (Math.random() - 0.5) * 0.06, 700 + Math.random() * 160, { frame: 'pellet', dmg, tint: col, r: 9, life: 0.38 * A, pierce: 1, knock: 190, el: 'force', size: 1.3 }); b.audio.fx('shotgun', 0.6); b.shake(2, 0.08); break; }
      case 'cannon': { const n = (w.evo ? 3 : 1) + multi, len = 640 * A; for (let i = 0; i < n; i++) b.zones.add({ shape: 'line', x: mx, y: my, ang: a + (i - (n - 1) / 2) * 0.24, len, w: (26 + w.lv * 3) * A, warn: 0, dur: 0.2, tick: 9, dmg, foe: false, ally: true, el: 'arcane', col }); b.audio.fx('cannon', 0.6); b.shake(3, 0.1); break; }
      case 'rockets': { const n = 1 + extra + multi + (w.evo ? 3 : 0); for (let i = 0; i < n; i++) b.shots.fire(x, y, -Math.PI / 2 + (i - (n - 1) / 2) * 0.5 + (Math.random() - 0.5) * 0.3, 260, { frame: 'rocket', dmg, tint: 0xffffff, homing: 6, accel: 1.5, boom: 72 * A, el: 'fire', life: 2.4, trail: 2, burn: w.evo ? dmg * 0.4 : 0, knock: 130 }); b.audio.fx('rockets', 0.55); break; }
      case 'blade': { const R = 150 * A, half = 1.1 + extra * 0.22 + (w.evo ? 9 : 0); b.enemies.query(p.x, p.y, R + 60, (e) => { const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy); if (d > R + e.r) return; const q = Math.atan2(dy, dx) - a; if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < half) b.combat.hit(e, dmg, { el: 'shadow', knock: 170, fx: p.x, fy: p.y }); }); for (let k = 0; k <= (w.evo ? 2 : 0); k++) b.fx.one('slash', p.x, p.y - 34, { tint: col, s0: (R / 108) * 0.8, s1: R / 100, life: 0.2, rot: a + k * 2.09 - 0.5, vr: 6 }); if (w.evo || multi) for (let i = 0; i < multi + (w.evo ? 2 : 0); i++) b.shots.fire(p.x, p.y - 34, a + (i - (multi + (w.evo ? 1 : -1)) / 2) * 0.35, 520, { frame: 'slash', size: 0.42, r: 34, dmg: dmg * 0.6, pierce: 99, tint: col, el: 'shadow', life: 0.7 }); b.audio.fx('blade', 0.6); break; }
      case 'reactor': { const R = 150 * A * (1 + extra * 0.12 + multi * 0.1); b.fx.ring(p.x, p.y, R, col, 0.32); b.fx.one('glow', p.x, p.y, { low: true, tint: col, s0: 0.4, s1: R / 50, life: 0.3, a: 0.6 }); b.combat.area(p.x, p.y, R, dmg, { el: 'fire', knock: 140 }); if (w.evo) b.zones.add({ x: p.x, y: p.y, r: R * 0.75, dur: 2.2, tick: 0.45, dmg: dmg * 0.35, foe: false, ally: true, el: 'fire', col: ELC.fire, quiet: true }); b.audio.fx('reactor', 0.5); break; }
    }
  }
}
