import type { BattleScene } from './BattleScene';
import type { Enemy } from './entities';
import type { FamilyId } from '../data/types';
import { toInt } from '../art/pen';

type AI = (e: Enemy, dt: number, b: BattleScene, dx: number, dy: number, d: number) => void;
const go = (e: Enemy, x: number, y: number, k = 1) => { const m = Math.hypot(x, y) || 1; e.vx = (x / m) * e.spd * k; e.vy = (y / m) * e.spd * k; };
const halt = (e: Enemy) => { e.vx = e.vy = 0; };
const next = (e: Enemy, s: number, t = 0) => { e.state = s; e.st = t; };

/** One behaviour per family. state 0 is always the default approach; e.cd counts down to the next trick. */
export const AI_TABLE: Record<FamilyId, AI> = {
  imp(e, dt, b, dx, dy, d) {
    if (e.state === 0) { const w = Math.sin(e.anim * 5 + e.uid) * 0.55; go(e, dx - dy * w, dy + dx * w); if (d < 150 && e.cd <= 0) { next(e, 1, 0.28); e.p = Math.atan2(dy, dx); } }
    else if (e.state === 1) { halt(e); e.atk = 0.1; if (e.st <= 0) next(e, 2, 0.32); }
    else { e.vx = Math.cos(e.p) * e.spd * 3.2; e.vy = Math.sin(e.p) * e.spd * 3.2; e.atk = 0.1; if (e.st <= 0) { next(e, 0); e.cd = 2 + Math.random() * 2; } }
  },
  brute(e, dt, b, dx, dy, d) {
    if (e.state === 0) { go(e, dx, dy); if (d < 135 && e.cd <= 0) { next(e, 1, 0.85); b.zones.add({ x: e.x, y: e.y, r: 105 * e.scale, warn: 0.85, dmg: e.dmg * 1.3, fire: () => { b.fx.ring(e.x, e.y, 130 * e.scale, 0xffb02e); b.fx.burst('smoke', e.x, e.y, 6, 240, { add: false, s0: 0.7, life: 0.4 }); b.audio.fx('slam', 0.6); b.shake(5, 0.15); } }); } }
    else { halt(e); if (e.state === 1) { e.atk = 0.1; if (e.st <= 0) next(e, 2, 0.5); } else if (e.st <= 0) { next(e, 0); e.cd = 2.6; } }
  },
  goblin(e, dt, b, dx, dy, d) {
    if (e.state === 0) { go(e, dx, dy, d < 260 ? 1.35 : 1); if (d < 72) { next(e, 1, 0.75); b.zones.add({ x: 0, y: 0, follow: e, r: 105, warn: 0.75, dmg: 0, foe: true }); b.audio.fx('warn', 0.2, 1.8, 0.3); } }
    else { go(e, dx, dy, 0.25); e.atk = 0.1; e.flash = Math.sin(e.st * 40) > 0 ? 0.04 : 0; if (e.st <= 0) { b.fx.boom(e.x, e.y - 20, 105, 0xffa02e); b.audio.fx('boom', 0.7); b.shake(6, 0.18); if (Math.hypot(b.player.x - e.x, b.player.y - e.y) < 112) b.combat.hurt(e.dmg, e.x, e.y); const x = e.x, y = e.y; b.enemies.free(e); b.combat.area(x, y, 115, 60, { el: 'fire', raw: true, knock: 260 }); } }
  },
  wraith(e, dt, b, dx, dy, d) {
    if (e.state === 0) { e.p += dt * 1.1 * (e.uid % 2 ? 1 : -1); const R = 215; go(e, dx + Math.cos(e.p) * R, dy + Math.sin(e.p) * R, 1.15); if (e.cd <= 0 && d < 330) { next(e, 1, 0.4); e.q = Math.atan2(dy, dx); } }
    else if (e.state === 1) { e.vx = -Math.cos(e.q) * 50; e.vy = -Math.sin(e.q) * 50; e.atk = 0.1; if (e.st <= 0) { next(e, 2, 0.75); e.q = Math.atan2(dy, dx); } }
    else { e.vx = Math.cos(e.q) * 440; e.vy = Math.sin(e.q) * 440; e.atk = 0.1; if (e.st <= 0) { next(e, 0); e.cd = 2.4 + Math.random() * 1.6; } }
  },
  sniper(e, dt, b, dx, dy, d) {
    if (e.state === 0) { if (d > 370) go(e, dx, dy); else if (d < 250) go(e, -dx, -dy, 1.1); else go(e, -dy, dx, e.uid % 2 ? 0.5 : -0.5); if (e.cd <= 0 && d < 440) { next(e, 1, 0.95); e.p = Math.atan2(dy - 30 + 40, dx); b.zones.add({ shape: 'line', x: e.x, y: e.y - 40, ang: e.p, len: 620, w: 12, warn: 0.95, dmg: 0 }); } }
    else { halt(e); e.atk = 0.1; if (e.st <= 0) { b.shots.foe(e.x + Math.cos(e.p) * 40, e.y - 40 + Math.sin(e.p) * 40, e.p, 680, e.dmg, 0xff4fd8, 0.9, { frame: 'lance', r: 11, life: 1.2 }); b.audio.fx('laser', 0.35, 1.8); next(e, 0); e.cd = 2.8 + Math.random() * 1.4; } }
  },
  leech(e, dt, b, dx, dy, d) {
    if (e.state === 0) { const w = Math.sin(e.anim * 3) * 0.3; go(e, dx - dy * w, dy + dx * w); if (d < 105) next(e, 1, 4); }
    else { go(e, dx, dy, d > 70 ? 0.9 : 0); e.atk = 0.1; const p = b.player; if (d > 165 || p.dashT > 0 || e.st <= 0) { next(e, 0); e.cd = 1; return; } p.slowT = 0.15; p.ult = Math.max(0, p.ult - 5 * dt); e.p -= dt; if (e.p <= 0) { e.p = 0.12; b.fx.bolt(e.x + e.face * 30, e.y - 24, p.x, p.y - 40, 0xff4fd0, 3.5, 0.13); } e.q -= dt; if (e.q <= 0) { e.q = 0.8; b.combat.hurt(e.dmg, e.x, e.y); e.hp = Math.min(e.max, e.hp + e.max * 0.08); } }
  },
  assassin(e, dt, b, dx, dy, d) {
    if (e.state === 0) { e.alpha += (0.28 - e.alpha) * Math.min(1, dt * 5); go(e, dx - dy * 0.6, dy + dx * 0.6, 0.8); if (e.cd <= 0 && d < 420) { b.fx.one('smoke', e.x, e.y - 40, { add: false, tint: 0x8a5cff, s1: 1.5, life: 0.35 }); const p = b.player, a = Math.atan2(p.fy, p.fx) + Math.PI + (Math.random() - 0.5); e.x = p.x + Math.cos(a) * 78; e.y = p.y + Math.sin(a) * 78; b.fx.one('smoke', e.x, e.y - 40, { add: false, tint: 0x8a5cff, s1: 1.5, life: 0.35 }); b.audio.fx('teleport', 0.6); next(e, 1, 0.5); b.zones.add({ x: e.x, y: e.y, r: 92, warn: 0.5, dmg: e.dmg, fire: () => { if (e.on && e.state === 1) b.fx.one('slash', e.x, e.y - 30, { tint: 0xd06bff, s0: 0.8, s1: 0.95, life: 0.2, rot: Math.atan2(b.player.y - e.y, b.player.x - e.x) }); } }); } }
    else { e.alpha = 1; halt(e); if (e.st < 0.2) e.atk = 0.2; if (e.st <= -0.5) { next(e, 0); e.cd = 2.6 + Math.random(); } }
  },
  knight(e, dt, b, dx, dy, d) {
    if (e.state === 0) { go(e, dx, dy); if (d < 250 && e.cd <= 0) { next(e, 1, 0.62); e.p = Math.atan2(dy, dx); b.zones.add({ shape: 'line', x: e.x, y: e.y, ang: e.p, len: 300, w: 62, warn: 0.62, dmg: 0 }); } }
    else if (e.state === 1) { halt(e); if (e.st <= 0) { next(e, 2, 0.45); b.audio.fx('blade', 0.7, 0.8); } }
    else if (e.state === 2) { e.vx = Math.cos(e.p) * 640; e.vy = Math.sin(e.p) * 640; e.atk = 0.1; if (Math.random() < 0.5) b.fx.one('streak', e.x, e.y - 40, { tint: 0xff4668, s0: 1, life: 0.2, rot: e.p }); if (e.st <= 0) next(e, 3, 0.7); }
    else { halt(e); if (e.st <= 0) { next(e, 0); e.cd = 3; } }
  },
  beast(e, dt, b, dx, dy, d) {
    if (e.state === 0) { go(e, dx, dy); if (d < 400 && e.cd <= 0) { next(e, 1, 0.95); e.p = Math.atan2(dy, dx); b.zones.add({ shape: 'line', x: e.x, y: e.y, ang: e.p, len: 520, w: 100 * e.scale, warn: 0.95, dmg: 0 }); b.audio.fx('roar', 0.35, 1.5, 0.5); } }
    else if (e.state === 1) { e.vx = -Math.cos(e.p) * 26; e.vy = -Math.sin(e.p) * 26; e.atk = 0.1; if (e.st <= 0) next(e, 2, 0.72); }
    else if (e.state === 2) { e.vx = Math.cos(e.p) * 700; e.vy = Math.sin(e.p) * 700; e.atk = 0.1; if (Math.random() < 0.5) b.fx.one('smoke', e.x, e.y, { add: false, s0: 0.8, s1: 1.4, life: 0.4, vy: -40 }); if (e.st <= 0) { next(e, 3, 0.9); b.shake(6, 0.2); } }
    else { halt(e); if (e.st <= 0) { next(e, 0); e.cd = 3.4; } }
  },
  commander(e, dt, b, dx, dy, d) {
    if (d > 300) go(e, dx, dy); else if (d < 200) go(e, -dx, -dy); else go(e, -dy, dx, 0.6);
    e.p -= dt; if (e.p <= 0) { e.p = 0.5; b.enemies.query(e.x, e.y, 240, (o) => { if (o !== e && !o.boss) o.buff = 0.7; }); b.fx.one('ring', e.x, e.y, { low: true, s0: 1, s1: 3, tint: toInt(e.def.color), life: 0.6, a: 0.5 }); }
    if (e.cd <= 0) { e.q++; e.atk = 0.5; if (e.q % 2) { const a = Math.atan2(dy, dx); for (const k of [-0.3, 0, 0.3]) b.shots.foe(e.x + 30 * e.face, e.y - 90, a + k, 250, e.dmg, 0xff8a2e); e.cd = 2.2; } else { for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; b.fx.one('rune', e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 60, { low: true, tint: 0xff5a3a, s0: 0.1, s1: 0.35, life: 0.5, vr: 4 }); b.enemies.spawn('imp', e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 60); } e.cd = 3.2; } }
  },
};
