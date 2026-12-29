import type { BattleScene } from './BattleScene';
import type { BossId, FamilyId } from '../data/types';
import { BOSSES, BOSS_IDS, ENEMIES, WORLDS, worldIndex, type WorldDef } from '../data/content';

/** Pacing for every mode: waves, mini-bosses, bosses, difficulty and victory. */
export class WaveDirector {
  t = 0; hpMul = 1; dmgMul = 1; clock = 0; private spawnT = 0; private hazT = 6; private boss = false; private miniDone = false; private evT = 9; private rest = 0; private order: BossId[] = []; private taStep = 0;
  constructor(private b: BattleScene) {}
  get W(): WorldDef { return WORLDS[worldIndex(this.b.run.world)]; }
  get dur() { return this.b.run.mode === 'campaign' ? 24 : this.b.run.mode === 'timeattack' ? 20 : 25; }
  get waves() { return { survival: 12, campaign: 4, bossrush: 10, endless: 0, timeattack: 9 }[this.b.run.mode]; }
  begin() {
    const s = this.b.run, m = s.mode; this.order = this.pickOrder(); this.clock = m === 'timeattack' ? 180 - s.time : 0; this.taStep = s.time >= 150 ? 3 : s.time >= 85 ? 2 : s.time >= 40 ? 1 : 0;
    if (m === 'bossrush') { s.wave = Math.max(1, s.wave); this.scale(); this.rest = 1.4; }
    else { s.wave = Math.max(1, s.wave); this.startWave(true); const v = this.b.view; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, k = Math.max(230, Math.min(v.w, v.h) * 0.45); this.b.enemies.spawn('imp', this.b.player.x + Math.cos(a) * k, this.b.player.y + Math.sin(a) * k); } }
  }
  private pickOrder(): BossId[] {
    const d = this.b.save.data.bosses, s = this.b.run; if (s.mode === 'campaign') return [this.W.boss]; if (s.mode === 'bossrush') return BOSS_IDS;
    const tier = (a: number, z: number) => { const L = BOSS_IDS.slice(a, z), n = L.filter((q) => !d[q]); return (n.length ? n : L)[n.length ? 0 : Math.floor(Math.random() * L.length)]; };
    return [tier(0, 3), tier(3, 6), tier(6, 10)];
  }
  private scale() {
    const s = this.b.run, w = s.wave, i = s.mode === 'campaign' ? worldIndex(s.world) * (0.22 + 0.26 * (Math.min(4, w) - 1)) : 0; // later worlds ramp up instead of opening at full strength
    const n = s.mode === 'timeattack' ? w * 1.1 : s.mode === 'bossrush' ? w * 1.2 : w;
    this.hpMul = (1 + 0.17 * (n - 1) + 0.02 * (n - 1) ** 2) * (1 + i * 0.24) * (s.mode === 'endless' ? Math.pow(1.035, n) : 1); this.dmgMul = (1 + 0.045 * (n - 1)) * (1 + i * 0.045);
  }
  private startWave(first = false) {
    const b = this.b, s = b.run; this.t = 0; this.miniDone = false; this.scale(); b.snapshot(); const L = this.roster(), top = ENEMIES[L[L.length - 1]].name;
    b.ui.toast(s.mode === 'timeattack' ? (first ? 'Time Attack' : 'Più veloce!') : `Ondata ${s.wave}${this.waves ? '/' + this.waves : ''}`, first ? this.W.name : `In arrivo: ${top}`, '#5dffb0');
    b.audio.intensity(Math.min(1, (s.wave - 1) / 10));
  }
  roster(): FamilyId[] {
    const s = this.b.run, w = s.wave; if (s.mode === 'campaign') { const L = this.W.roster.slice(0, Math.min(this.W.roster.length, 1 + w)); if (L.includes('imp')) return L; return w === 1 ? ['imp', 'imp', L[0]] : ['imp', ...L]; }
    const all: FamilyId[] = ['imp', 'goblin', 'wraith', 'brute', 'sniper', 'leech', 'assassin', 'knight', 'commander', 'beast'], k = Math.min(all.length, 1 + w); return k <= 4 ? all.slice(0, k) : ['imp', ...all.slice(k - 4, k)];
  }
  spawnPoint(): [number, number] {
    const b = this.b, p = b.player, v = b.view; if (b.ring) { const a = Math.random() * 6.283; return [b.ring.x + Math.cos(a) * b.ring.r * 0.92, b.ring.y + Math.sin(a) * b.ring.r * 0.92]; }
    const m = 70, a = Math.random() * 2 * (v.w + v.h); let x: number, y: number; if (a < v.w) { x = a; y = -m; } else if (a < v.w * 2) { x = a - v.w; y = v.h + m * 1.8; } else if (a < v.w * 2 + v.h) { x = -m; y = a - v.w * 2; } else { x = v.w + m; y = a - v.w * 2 - v.h; }
    return [v.x + x + p.vx * 0.3, v.y + y + p.vy * 0.3];
  }
  update(dt: number) {
    const b = this.b, s = b.run; if (b.cine || b.player.hp <= 0) return; s.time += dt;
    if (s.mode === 'timeattack') { this.clock = Math.max(0, 180 - s.time); if (this.clock <= 0) { b.finish(true); return; } const mark = [40, 85, 150][this.taStep]; if (s.time > mark && !this.boss) { this.taStep++; if (this.taStep === 2) this.startBoss(this.order[0]); else this.mini(); } }
    if (s.mode === 'bossrush') { if (!this.boss && (this.rest -= dt) <= 0) this.startBoss(this.order[(s.wave - 1) % 10]); return; }
    this.hazard(dt);
    if (this.boss) { if (s.mode === 'timeattack' && b.enemies.alive < 12) this.trickle(dt, 1.2); else if (b.enemies.alive < 5) this.trickle(dt, 4.5); return; }
    this.t += dt;
    const w = s.wave, goal = Math.min(b.enemies.cap - 6, 18 + w * (s.mode === 'campaign' ? 6 : 7) + this.t * (s.mode === 'campaign' ? 0.6 : 0.9) + (s.mode === 'timeattack' ? 14 : 0)), rate = Math.max(0.1, 0.62 - w * 0.045);
    if (b.enemies.alive < goal) this.trickle(dt, b.enemies.alive < goal * 0.4 ? rate * 0.35 : rate);
    this.evT -= dt; if (this.evT <= 0) { this.evT = 13 + Math.random() * 6; this.event(); }
    const isMini = s.mode === 'campaign' ? w === 2 : s.mode === 'endless' ? w % 3 === 0 : s.mode === 'survival' ? w % 4 === 2 : false;
    if (isMini && !this.miniDone && this.t > 9) { this.miniDone = true; this.mini(); }
    if (this.t >= this.dur) { const bossAt = s.mode === 'campaign' ? w === 4 : s.mode === 'survival' ? w % 4 === 0 : s.mode === 'endless' ? w % 5 === 0 : false; if (bossAt) this.startBoss(this.nextBoss()); else { s.wave++; this.startWave(); } }
  }
  private nextBoss(): BossId { const s = this.b.run; return s.mode === 'campaign' ? this.order[0] : s.mode === 'survival' ? this.order[Math.min(2, s.wave / 4 - 1)] : BOSS_IDS[(s.wave / 5 - 1) % 10]; }
  private trickle(dt: number, rate: number) {
    this.spawnT -= dt; if (this.spawnT > 0) return; this.spawnT = rate; const L = this.roster(); let tot = 0; for (const f of L) tot += 1 / ENEMIES[f].weight; let r = Math.random() * tot, f = L[0]; for (const q of L) { r -= 1 / ENEMIES[q].weight; if (r <= 0) { f = q; break; } }
    const [x, y] = this.spawnPoint(), n = f === 'imp' ? 3 : f === 'goblin' || f === 'wraith' ? 2 : 1; for (let i = 0; i < n; i++) this.b.enemies.spawn(f, x + (Math.random() - 0.5) * 90, y + (Math.random() - 0.5) * 90);
  }
  /** Set pieces that break the rhythm: encirclement or a stampede. */
  private event() {
    const b = this.b, p = b.player, L = this.roster().filter((f) => ENEMIES[f].weight <= 1), f = L[Math.floor(Math.random() * L.length)] ?? 'imp';
    if (Math.random() < 0.5) { const n = 12 + b.run.wave, R = Math.hypot(b.view.w, b.view.h) * 0.42; for (let i = 0; i < n; i++) b.enemies.spawn(f, p.x + Math.cos((i / n) * 6.283) * R, p.y + Math.sin((i / n) * 6.283) * R); b.ui.toast('Accerchiamento', 'Apriti un varco', '#ff7a2e'); }
    else { const [x, y] = this.spawnPoint(); for (let i = 0; i < 10 + b.run.wave; i++) b.enemies.spawn('imp', x + (Math.random() - 0.5) * 200, y + (Math.random() - 0.5) * 200); }
    b.audio.fx('warn', 0.35, 1.3);
  }
  private mini() { const [x, y] = this.spawnPoint(), s = this.b.run, L: FamilyId[] = ['brute', 'knight', 'assassin', 'commander', 'beast'], f = s.mode === 'campaign' ? this.W.mini : L[Math.min(4, Math.floor(s.wave / 3))]; this.b.enemies.spawn(f, x, y, true); this.b.ui.toast(`${ENEMIES[f].name} d’élite`, 'Mini-boss: lascia un forziere', '#ffc63a'); this.b.audio.fx('roar', 0.6, 1.3); }
  startBoss(id: BossId) {
    const s = this.b.run, k = s.bossesDown, D = BOSSES[id]; this.boss = true; this.scale();
    const hp = s.mode === 'campaign' ? D.hp * (1 + worldIndex(s.world) * 0.27) : s.mode === 'bossrush' ? 1500 * Math.pow(1.42, k) : s.mode === 'endless' ? 3000 * Math.pow(1.75, k) : s.mode === 'timeattack' ? 3200 : [2900, 9000, 21000][Math.min(2, k)];
    this.b.bosses.start(id, hp, D.dmg * (s.mode === 'campaign' ? 1 + worldIndex(s.world) * 0.02 : 0.8 + 0.12 * k));
  }
  bossDown(_id: BossId) {
    const b = this.b, s = b.run; this.boss = false; const theme = (['battle1', 'battle2', 'battle3'] as const)[(s.bossesDown + worldIndex(s.world)) % 3];
    if (s.mode === 'campaign') { b.finish(true); return; } if (s.mode === 'survival' && s.wave >= 12) { b.finish(true); return; }
    if (s.mode === 'bossrush') { if (s.wave >= 10) { b.finish(true); return; } s.wave++; b.progress.pending += 3; s.level += 3; this.rest = 4; this.scale(); b.snapshot(); b.audio.play(theme); return; }
    if (s.mode === 'timeattack') { s.time = Math.max(0, s.time - 10); b.ui.toast('+10 secondi', 'Bonus boss', '#ffc63a'); } else { s.wave++; }
    this.startWave(); b.audio.play(theme);
  }
  private hazard(dt: number) {
    this.hazT -= dt; if (this.hazT > 0) return; const b = this.b, p = b.player; this.hazT = 7 + Math.random() * 4; const wv = b.run.wave; if (b.run.mode !== 'campaign' && wv < 3) return;
    const H = WORLDS[worldIndex(b.worldId)].hazard, dmg = 11 * this.dmgMul, rnd = (r: number) => (Math.random() - 0.5) * 2 * r, both = { foe: true, ally: true };
    const circ = (n: number, r: number, warn: number, dur: number, col: number, fx: (x: number, y: number) => void) => { for (let i = 0; i < n; i++) { const x = p.x + (i ? rnd(320) : p.vx * 0.5), y = p.y + (i ? rnd(320) : p.vy * 0.5); b.zones.add({ x, y, r, warn: warn + i * 0.12, dur, tick: 0.5, dmg, col, el: 'fire', ...both, fire: () => fx(x, y) }); } };
    switch (H) {
      case 'surge': circ(3, 74, 1.1, 0, 0x5dffb0, (x, y) => { b.fx.bolt(x, y - 380, x, y, 0x5dffb0, 10); b.fx.ring(x, y, 95, 0x5dffb0); b.audio.fx('gauntlets', 0.5); }); break;
      case 'fire': circ(4, 62, 1, 2, 0xff8a2e, (x, y) => b.fx.boom(x, y, 60, 0xff8a2e)); break;
      case 'neon': { const v = Math.random() < 0.5; for (let i = -1; i <= 1; i++) b.zones.add({ shape: 'line', x: v ? p.x + i * 170 : p.x - 600, y: v ? p.y - 700 : p.y + i * 170, ang: v ? Math.PI / 2 : 0, len: 1400, w: 34, warn: 1.2, dur: 0.5, tick: 0.6, dmg, col: i ? 0xff3fc0 : 0x35e8ff, ...both }); break; }
      case 'lava': circ(3, 92, 1.3, 3, 0xff5a1e, (x, y) => { b.fx.boom(x, y, 90, 0xff6a1e); b.shake(4, 0.2); }); break;
      case 'sand': { const a = Math.random() * 6.283; for (let k = 0; k < 14; k++) b.fx.one('streak', p.x + rnd(400), p.y + rnd(400), { tint: 0xffe0a0, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, life: 0.9, stretch: true, s0: 1.5 }); b.during(2.2, () => { p.kx += Math.cos(a) * 9; p.ky += Math.sin(a) * 9; }); b.ui.toast('Tempesta di sabbia', '', '#ffd36a'); break; }
      case 'light': for (let i = 0; i < 3; i++) b.zones.add({ shape: 'line', x: p.x + rnd(200), y: p.y - 700, ang: Math.PI / 2 + rnd(0.3), len: 1400, w: 70, warn: 1.2 + i * 0.2, dur: 0.7, tick: 0.8, dmg, col: [0xff5ab0, 0xffcf4a, 0x5fd8ff][i], ...both }); break;
      case 'spore': circ(5, 58, 1.2, 2.6, 0xd65af0, (x, y) => b.fx.burst('dot', x, y, 8, 200, { tint: 0xff8af0, s0: 0.9 })); break;
      case 'rift': { const x = p.x + rnd(260), y = p.y + rnd(260); b.zones.add({ x, y, r: 46, warn: 0.9, dur: 3, tick: 0.4, dmg, col: 0x5fd8ff, ...both }); b.during(3.9, (_dt, t) => { if (t < 0.9) return; const dx = x - p.x, dy = y - p.y, m = Math.hypot(dx, dy) || 1; if (m < 330 && p.dashT <= 0) { p.kx += (dx / m) * 9; p.ky += (dy / m) * 9; } if (Math.random() < 0.4) { const q = Math.random() * 6.28; b.fx.one('streak', x + Math.cos(q) * 240, y + Math.sin(q) * 240, { tint: 0x8fe8ff, vx: -Math.cos(q) * 420, vy: -Math.sin(q) * 420, life: 0.5, stretch: true }); } }); break; }
      case 'bombard': for (let i = 0; i < 7; i++) b.after(i * 0.16, () => { const x = p.x + rnd(260), y = p.y + rnd(260); b.zones.add({ x, y, r: 66, warn: 0.95, dmg, col: 0xff4a3a, el: 'fire', ...both, fire: () => { b.fx.boom(x, y, 70, 0xff6a3a); b.audio.fx('boom', 0.4); } }); }); break;
      case 'decree': b.zones.add({ shape: 'ring', x: p.x + rnd(200), y: p.y + rnd(200), r: 520, w: 30, warn: 0.01, dur: 1.9, grow: -260, dmg, col: 0x63ffb4, ...both }); break;
    }
  }
  /** Seconds left in the wave, 0..1, for the HUD. */
  get progress() { return this.boss ? 1 : Math.min(1, this.t / this.dur); }
  get inBoss() { return this.boss; }
}
