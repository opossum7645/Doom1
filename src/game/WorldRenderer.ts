import type { BattleScene } from './BattleScene';
import type { WorldId } from '../data/types';
import { WORLDS, worldIndex, type Weather } from '../data/content';
import { TILE, WORLD_LOOK } from '../art/worlds';
import { RES, buildWorld, trimWorlds } from '../art/atlas';
import { toInt } from '../art/pen';
import { DEPTH } from './ParticleManager';

const CELL = 250;
const hash = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const WX: Record<Weather, { f: string; tint: number[]; vx: number; vy: number; s: number; sway: number; add: boolean }> = {
  spark: { f: 'dot', tint: [0x5dffb0, 0xffe08a], vx: 8, vy: -26, s: 0.32, sway: 20, add: true }, ember: { f: 'dot', tint: [0xff8a2e, 0xffd36a], vx: 14, vy: -60, s: 0.4, sway: 26, add: true },
  rain: { f: 'streak', tint: [0x8fd4ff, 0xff8ae0], vx: -140, vy: 820, s: 0.55, sway: 0, add: true }, ash: { f: 'dot', tint: [0xffc0a0, 0xff7a3a], vx: -30, vy: 46, s: 0.34, sway: 30, add: true },
  dust: { f: 'streak', tint: [0xfff0c0], vx: 380, vy: 40, s: 0.6, sway: 0, add: true }, petal: { f: 'shard', tint: [0xff9ee0, 0xc79bff], vx: 30, vy: 54, s: 0.5, sway: 44, add: false },
  spore: { f: 'dot', tint: [0xff8af0, 0xd6ff4a], vx: 12, vy: -20, s: 0.55, sway: 38, add: true }, star: { f: 'star', tint: [0xffffff, 0x8fe8ff], vx: 0, vy: -12, s: 0.35, sway: 8, add: true },
};
/** Infinite themed floor, scattered props, weather and the boss arena ring. */
export class WorldRenderer {
  id: WorldId = 'citadel'; private tiles: Phaser.GameObjects.Image[] = []; private props = new Map<string, Phaser.GameObjects.Image>(); private pool: Phaser.GameObjects.Image[] = []; private wx: { o: Phaser.GameObjects.Image; x: number; y: number; q: number }[] = []; private ringG: Phaser.GameObjects.Graphics; private lastCell = '';
  constructor(private b: BattleScene, n: number) { for (let i = 0; i < n; i++) this.wx.push({ o: b.add.image(0, 0, 'fx', 'dot').setDepth(DEPTH.high + 2), x: Math.random() * 2000, y: Math.random() * 2000, q: Math.random() * 6 }); this.ringG = b.add.graphics().setDepth(DEPTH.zone - 1); }
  set(id: WorldId) {
    this.id = id; buildWorld(this.b, id); for (const t of this.tiles) t.setTexture('ground_' + id); for (const o of this.props.values()) o.destroy(); for (const o of this.pool) o.destroy(); this.props.clear(); this.pool = []; this.lastCell = '';
    trimWorlds(this.b); const W = WX[WORLDS[worldIndex(id)].weather]; this.wx.forEach((w, i) => w.o.setFrame(W.f).setTint(W.tint[i % W.tint.length]).setBlendMode(W.add ? 'ADD' : 'NORMAL').setScale((W.s * (0.6 + (i % 5) * 0.2)) / RES).setAlpha(W.f === 'streak' ? 0.35 : 0.75));
    return toInt(WORLD_LOOK[id].glow);
  }
  update(dt: number) {
    const v = this.b.view, x0 = Math.floor(v.x / TILE), y0 = Math.floor(v.y / TILE), nx = Math.floor((v.x + v.w) / TILE) - x0 + 1, ny = Math.floor((v.y + v.h) / TILE) - y0 + 1; let k = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { let t = this.tiles[k]; if (!t) { t = this.b.add.image(0, 0, 'ground_' + this.id).setOrigin(0).setDepth(DEPTH.ground).setScale(1.0015); this.tiles.push(t); } t.setPosition((x0 + i) * TILE, (y0 + j) * TILE).setVisible(true); k++; }
    for (; k < this.tiles.length; k++) this.tiles[k].setVisible(false);
    const cx0 = Math.floor((v.x - 90) / CELL), cx1 = Math.floor((v.x + v.w + 90) / CELL), cy0 = Math.floor((v.y - 40) / CELL), cy1 = Math.floor((v.y + v.h + 180) / CELL), key = `${cx0},${cx1},${cy0},${cy1},${this.b.ring ? 1 : 0}`;
    if (key !== this.lastCell) {
      this.lastCell = key; for (const [id, o] of this.props) { const [a, c] = id.split(',').map(Number); if (a < cx0 || a > cx1 || c < cy0 || c > cy1 || this.b.ring) { o.setVisible(false); this.pool.push(o); this.props.delete(id); } }
      const S = this.id.charCodeAt(0) * 7 + this.id.length;
      if (!this.b.ring) for (let i = cx0; i <= cx1; i++) for (let j = cy0; j <= cy1; j++) { const id = i + ',' + j; if (this.props.has(id) || hash(i, j, S) > 0.42) continue; const px = (i + 0.15 + hash(i, j, S + 1) * 0.7) * CELL, py = (j + 0.15 + hash(i, j, S + 2) * 0.7) * CELL; const o = this.pool.pop() ?? this.b.add.image(0, 0, 'props_' + this.id); o.setTexture('props_' + this.id, 'p' + Math.floor(hash(i, j, S + 3) * 4)).setPosition(px, py).setDepth(py).setScale((0.85 + hash(i, j, S + 4) * 0.4) / RES).setVisible(true); o.flipX = hash(i, j, S + 5) > 0.5; this.props.set(id, o); }
    }
    const p = this.b.player; for (const o of this.props.values()) { const dx = o.x - p.x, dy = o.y - p.y; o.alpha = dy > 0 && dy < 140 && Math.abs(dx) < 60 ? 0.45 : 1; }
    const W = WX[WORLDS[worldIndex(this.id)].weather], mw = v.w + 160, mh = v.h + 160;
    for (const w of this.wx) { w.q += dt; w.x += (W.vx + Math.sin(w.q * 1.3) * W.sway) * dt; w.y += W.vy * dt; const X = (((w.x - v.x) % mw) + mw) % mw, Y = (((w.y - v.y) % mh) + mh) % mh; w.o.setPosition(v.x - 80 + X, v.y - 80 + Y); if (W.f === 'streak') w.o.rotation = Math.atan2(W.vy, W.vx); else if (W.f === 'shard') w.o.rotation += dt * 2; }
    const g = this.ringG, R = this.b.ring; g.clear();
    if (R) { const t = this.b.time2; g.fillStyle(R.col, 0.07); g.fillCircle(R.x, R.y, R.r); for (const [w, a] of [[26, 0.16], [11, 0.5]]) { g.lineStyle(w, R.col, a + Math.sin(t * 6) * 0.06); g.strokeCircle(R.x, R.y, R.r + 10); } g.lineStyle(3, 0xffffff, 0.8); g.strokeCircle(R.x, R.y, R.r + 10); for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283 + t * 0.12, r0 = R.r + 26, r1 = R.r + 44 + (i % 2) * 18; g.lineStyle(6, R.col, 0.7); g.lineBetween(R.x + Math.cos(a) * r0, R.y + Math.sin(a) * r0, R.x + Math.cos(a) * r1, R.y + Math.sin(a) * r1); } g.lineStyle(3, R.col, 0.3); g.strokeCircle(R.x, R.y, R.r * 0.5); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; g.lineBetween(R.x + Math.cos(a) * R.r * 0.5, R.y + Math.sin(a) * R.r * 0.5, R.x + Math.cos(a) * R.r, R.y + Math.sin(a) * R.r); } }
  }
}
