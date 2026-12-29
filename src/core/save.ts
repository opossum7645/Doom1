import type { BossId, ModeId, PowerId, SkinId, WeaponId, WorldId } from '../data/types';
import type { Counters, DailyKey, FusionId } from '../data/content';
import { ACHIEVEMENTS, SKINS, STARTER_POWERS } from '../data/content';
import type { RunSnapshot } from './state';

export type Quality = 'auto' | 'low' | 'medium' | 'high';
export interface Settings { music: number; sfx: number; vibration: boolean; quality: Quality; shake: boolean; numbers: boolean; lefty: boolean; fps: boolean }
export interface Records { score: number; time: number; wave: number; kills: number }
export interface SaveData {
  v: number; ts: number; xp: number; level: number; coins: number;
  weapons: Partial<Record<WeaponId, number>>; loadWeapons: [WeaponId, WeaponId];
  powers: Partial<Record<PowerId, number>>; loadPowers: PowerId[];
  bosses: Partial<Record<BossId, number>>; worlds: Partial<Record<WorldId, number>>; fusions: FusionId[];
  skins: SkinId[]; skin: SkinId; seen: string[];
  ach: string[]; records: Partial<Record<ModeId, Records>>;
  stats: { kills: number; bosses: number; runs: number; time: number; dodges: number; crits: number; evolved: number; bestCombo: number; coins: number; damage: number; deaths: number; survivalWins: number; rushBest: number };
  daily: { day: string; prog: Partial<Record<DailyKey, number>>; claimed: number[] };
  settings: Settings; run: RunSnapshot | null; lastMode: ModeId; lastWorld: WorldId;
}
export const fresh = (): SaveData => ({
  v: 1, ts: 0, xp: 0, level: 1, coins: 0,
  weapons: { blaster: 1, gauntlets: 1 }, loadWeapons: ['blaster', 'gauntlets'],
  powers: { nova: 1, barrier: 1 }, loadPowers: [...STARTER_POWERS],
  bosses: {}, worlds: {}, fusions: [], skins: ['emerald'], skin: 'emerald', seen: [], ach: [], records: {},
  stats: { kills: 0, bosses: 0, runs: 0, time: 0, dodges: 0, crits: 0, evolved: 0, bestCombo: 0, coins: 0, damage: 0, deaths: 0, survivalWins: 0, rushBest: 0 },
  daily: { day: '', prog: {}, claimed: [] },
  settings: { music: 0.6, sfx: 0.8, vibration: true, quality: 'auto', shake: true, numbers: true, lefty: false, fps: false },
  run: null, lastMode: 'survival', lastWorld: 'citadel',
});

const DB = 'doomforge', STORE = 'save', LS = 'doomforge.save';
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const pack = (d: SaveData) => { const body = JSON.stringify(d); return hash(body) + '|' + body; };
const plain = (o: unknown): o is Record<string, unknown> => !!o && typeof o === 'object' && !Array.isArray(o);
/** Fills missing or wrongly typed fields from a fresh save, so an old or damaged file never breaks the game. */
function heal<T>(base: T, got: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(got) ? got : base) as T;
  if (plain(base)) {
    const out: Record<string, unknown> = { ...(plain(got) ? got : {}) };
    for (const k of Object.keys(base)) out[k] = heal((base as Record<string, unknown>)[k], out[k]);
    return out as T;
  }
  if (base === null) return (got ?? null) as T;
  if (typeof base === 'number') return (typeof got === 'number' && isFinite(got) ? got : base) as T;
  return (typeof got === typeof base ? got : base) as T;
}
export function unpack(s: unknown): SaveData | null {
  if (typeof s !== 'string') return null;
  const i = s.indexOf('|');
  if (i < 0) return null;
  const body = s.slice(i + 1);
  if (hash(body) !== s.slice(0, i)) return null;
  try { return heal(fresh(), JSON.parse(body)); } catch { return null; }
}

/** IndexedDB first, localStorage mirror, plus a previous-good backup slot. */
export class SaveManager {
  data: SaveData = fresh();
  recovered = false;
  private db: IDBDatabase | null = null;
  private timer = 0;

  async load() {
    this.db = await new Promise<IDBDatabase | null>((res) => {
      const quit = setTimeout(() => res(null), 1500);
      const done = (d: IDBDatabase | null) => { clearTimeout(quit); res(d); };
      try {
        const rq = indexedDB.open(DB, 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore(STORE);
        rq.onsuccess = () => done(rq.result); rq.onerror = () => done(null); rq.onblocked = () => done(null);
      } catch { done(null); }
    });
    const raw = [await this.get('main'), this.ls(LS), await this.get('backup'), this.ls(LS + '.bak')];
    const found = raw.map(unpack);
    const best = [found[0], found[1]].filter(Boolean).sort((a, b) => b!.ts - a!.ts)[0] ?? found[2] ?? found[3];
    this.recovered = raw.some((r, i) => i < 2 && !!r && !found[i]) && !!best;
    if (best) this.data = best;
    if (best) { const p = pack(best); void this.put('backup', p); this.setLs(LS + '.bak', p); }
    addEventListener('pagehide', () => this.flush());
    document.addEventListener('visibilitychange', () => document.hidden && this.flush());
  }
  /** Debounced autosave. */
  save() { clearTimeout(this.timer); this.timer = window.setTimeout(() => this.flush(), 250); }
  flush() {
    clearTimeout(this.timer);
    this.data.ts = Date.now();
    const p = pack(this.data);
    this.setLs(LS, p); void this.put('main', p);
  }
  reset() { const s = this.data.settings; this.data = fresh(); this.data.settings = s; this.flush(); const p = pack(this.data); void this.put('backup', p); this.setLs(LS + '.bak', p); }

  private ls(k: string) { try { return localStorage.getItem(k); } catch { return null; } }
  private setLs(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* storage full or blocked: IndexedDB still holds the save */ } }
  private get(k: string) { return new Promise<unknown>((res) => { if (!this.db) return res(null); try { const r = this.db.transaction(STORE).objectStore(STORE).get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } }); }
  private put(k: string, v: string) { return new Promise<void>((res) => { if (!this.db) return res(); try { const t = this.db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, k); t.oncomplete = () => res(); t.onerror = () => res(); } catch { res(); } }); }
}

export function counters(d: SaveData): Counters {
  return {
    ...d.stats, bossKinds: Object.keys(d.bosses).length, worlds: Object.keys(d.worlds).length, level: d.level,
    powers: Object.keys(d.powers).length, fusions: d.fusions.length, weapons: Object.keys(d.weapons).length, skins: d.skins.length,
    wave: d.records.survival?.wave ?? 0, endlessWave: d.records.endless?.wave ?? 0, throneDown: !!d.bosses.overlord,
  };
}
/** Returns newly earned skins and achievements, applying their rewards. */
export class AchievementManager {
  constructor(private save: SaveManager) {}
  check() {
    const d = this.save.data, c = counters(d);
    const ach = ACHIEVEMENTS.filter((a) => !d.ach.includes(a.id) && a.val(c) >= a.goal);
    for (const a of ach) { d.ach.push(a.id); d.coins += a.coins; }
    const skins = SKINS.filter((s) => !d.skins.includes(s.id) && s.ok(c));
    for (const s of skins) d.skins.push(s.id);
    if (ach.length || skins.length) this.save.save();
    return { ach, skins };
  }
}
