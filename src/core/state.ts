import type { ModeId, PowerId, Rarity, WeaponId, WorldId } from '../data/types';
import { DAILIES, FusionId, MODES, PASSIVES, PassiveId, SKINS, WORLDS, type DailyKey } from '../data/content';
import { counters, type SaveData, type SaveManager } from './save';

export interface RunSnapshot {
  mode: ModeId; world: WorldId; wave: number; level: number; xp: number; score: number; kills: number; coins: number; time: number; hp: number;
  weapons: { id: WeaponId; lv: number; evo: boolean }[]; powers: { id: PowerId; lv: number }[]; active: PowerId;
  passives: Partial<Record<PassiveId, { n: number; v: number }>>; bossesDown: number; rerolls: number; revived: boolean; ult: number; fusions: FusionId[]; pending?: number;
}
export interface RunResult { win: boolean; snap: RunSnapshot; bestCombo: number; xpGain: number; coinGain: number; levelUps: number; record: boolean; newWorld: boolean }

export const xpForAccount = (lv: number) => 100 + lv * 60;
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/** Permanent progression rules: unlocks, rewards, economy. Pure logic over the save. */
export class GameStateManager {
  constructor(public save: SaveManager) {}
  get d(): SaveData { return this.save.data; }

  modeOpen(m: ModeId) {
    const c = counters(this.d);
    switch (m) {
      case 'survival': return true;
      case 'campaign': return c.bosses >= 1 || c.level >= 2;
      case 'timeattack': return c.level >= 3;
      case 'bossrush': return c.bossKinds >= 3;
      case 'endless': return c.survivalWins >= 1 || c.worlds >= 3;
    }
  }
  worldOpen(i: number) { return i === 0 || !!this.d.worlds[WORLDS[i - 1].id]; }
  nextWorld() { const i = WORLDS.findIndex((w) => !this.d.worlds[w.id]); return WORLDS[i < 0 ? WORLDS.length - 1 : i]; }
  powerSlots() { return this.d.level >= 5 ? 3 : 2; }
  weaponCost(rank: number) { return Math.round(80 * Math.pow(rank, 1.45)); }
  powerCost(rank: number) { return Math.round(120 * Math.pow(rank, 1.5)); }

  newRun(mode: ModeId, world: WorldId): RunSnapshot {
    const d = this.d, skin = SKINS.find((s) => s.id === d.skin) ?? SKINS[0];
    const passives: RunSnapshot['passives'] = {};
    for (const k in skin.bonus) passives[k as PassiveId] = { n: 0, v: skin.bonus[k as PassiveId]! };
    const pw = d.loadPowers.filter((p) => d.powers[p]).slice(0, this.powerSlots());
    if (!pw.length) pw.push('nova');
    return {
      mode, world, wave: 0, level: 1, xp: 0, score: 0, kills: 0, coins: 0, time: 0, hp: 0,
      weapons: [...new Set(d.loadWeapons)].filter((w) => d.weapons[w]).map((id) => ({ id, lv: 1, evo: false })),
      powers: pw.map((id) => ({ id, lv: d.powers[id]! })), active: pw[0], passives, bossesDown: 0, rerolls: 2, revived: false, ult: 0, fusions: [],
    };
  }
  daily() {
    const d = this.d.daily, t = today();
    if (d.day !== t) { d.day = t; d.prog = {}; d.claimed = []; this.save.save(); }
    let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const out: number[] = [];
    for (let k = 0; out.length < 3; k++) { const i = (h + k * 7) % DAILIES.length; if (!out.some((o) => DAILIES[o].key === DAILIES[i].key)) out.push(i); }
    return out.map((i) => ({ i, def: DAILIES[i], n: Math.min(DAILIES[i].goal, Math.floor(d.prog[DAILIES[i].key] ?? 0)), claimed: d.claimed.includes(i) }));
  }
  bump(k: DailyKey, n = 1) { this.daily(); const p = this.d.daily.prog; p[k] = (p[k] ?? 0) + n; }
  claimDaily(i: number) { const m = this.daily().find((x) => x.i === i); if (!m || m.claimed || m.n < m.def.goal) return false; this.d.daily.claimed.push(i); this.d.coins += m.def.coins; this.save.save(); return true; }

  addXp(n: number) { const d = this.d; let ups = 0; d.xp += Math.round(n); while (d.xp >= xpForAccount(d.level)) { d.xp -= xpForAccount(d.level); d.level++; ups++; d.coins += 40 + d.level * 10; } return ups; }

  finish(s: RunSnapshot, win: boolean, bestCombo: number): RunResult {
    const d = this.d, st = d.stats, W = WORLDS.find((w) => w.id === s.world)!;
    st.runs++; st.time += s.time; if (!win) st.deaths++; st.bestCombo = Math.max(st.bestCombo, bestCombo);
    if (win && s.mode === 'survival') st.survivalWins++;
    if (s.mode === 'bossrush') st.rushBest = Math.max(st.rushBest, s.bossesDown);
    const newWorld = win && s.mode === 'campaign' && !d.worlds[s.world];
    if (win && s.mode === 'campaign') d.worlds[s.world] = (d.worlds[s.world] ?? 0) + 1;
    const coinGain = Math.round(s.coins + s.score / 120 + (win ? (s.mode === 'campaign' ? W.coins * (newWorld ? 1.5 : 0.6) : 200) : 0));
    const xpGain = Math.round(s.kills * 0.5 + s.bossesDown * 60 + s.wave * 8 + (win ? 80 : 0));
    d.coins += coinGain; st.coins += coinGain; this.bump('coins', s.coins); this.bump('runs');
    const levelUps = this.addXp(xpGain), r = d.records[s.mode], record = !r || s.score > r.score;
    d.records[s.mode] = { score: Math.max(r?.score ?? 0, s.score), time: Math.max(r?.time ?? 0, s.time), wave: Math.max(r?.wave ?? 0, s.wave), kills: Math.max(r?.kills ?? 0, s.kills) };
    d.run = null; this.save.flush();
    return { win, snap: s, bestCombo, xpGain, coinGain, levelUps, record: record && s.score > 0, newWorld };
  }
}
export const passive = (s: RunSnapshot, id: PassiveId) => s.passives[id]?.v ?? 0;
export const passiveDef = (id: PassiveId) => PASSIVES.find((p) => p.id === id)!;
export const modeDef = (id: ModeId) => MODES.find((m) => m.id === id)!;
export interface Card { kind: 'passive' | 'weapon' | 'evolve' | 'power' | 'heal'; id: string; rarity: Rarity; name: string; text: string; tag: string; v: number }
