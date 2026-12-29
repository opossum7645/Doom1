import type { BattleScene } from './BattleScene';
import type { PowerId, Rarity, WeaponId } from '../data/types';
import { MAX_WEAPON_LEVEL, PASSIVES, POWERS, RARITIES, WEAPONS, WEAPON_IDS, worldIndex, type PassiveId } from '../data/content';
import { passive, passiveDef, type Card } from '../core/state';
import { buzz } from '../core/audio';

export const xpNeed = (lv: number) => Math.round(5 + lv * 4 + Math.pow(lv, 1.75) * 0.75);
/** In-run experience, level-up cards, weapon levels and evolutions. */
export class ProgressionSystem {
  pending = 0; streak = 0; private st = 0;
  constructor(private b: BattleScene) {}
  gain(n: number) {
    if (this.b.run.mode === 'campaign') n *= 1 + worldIndex(this.b.run.world) * 0.08; // harder worlds pay more experience
    const s = this.b.run; this.streak++; this.st = 0.6; s.xp += n * (1 + passive(s, 'wisdom'));
    while (s.xp >= xpNeed(s.level)) { s.xp -= xpNeed(s.level); s.level++; this.pending++; this.b.state.bump('levels'); }
  }
  update(dt: number) {
    if (this.st > 0 && (this.st -= dt) <= 0) this.streak = 0;
    const b = this.b; if (this.pending > 0 && !b.cine && b.player.hp > 0 && !b.halted) this.offer();
  }
  private rarity(): Rarity { const l = Math.min(1, this.b.run.level / 35), r = Math.random() * 100; return r < 4 + l * 9 ? 'legendary' : r < 17 + l * 19 ? 'epic' : r < 46 + l * 18 ? 'rare' : 'common'; }
  canEvolve(id: WeaponId) { const w = this.b.run.weapons.find((q) => q.id === id); return !!w && !w.evo && w.lv >= MAX_WEAPON_LEVEL && (this.b.run.passives[WEAPONS[id].pair]?.n ?? 0) > 0; }
  roll(): Card[] {
    const s = this.b.run, own = this.b.save.data.weapons, out: Card[] = [], used = new Set<string>();
    const push = (c: Card) => { const k = c.kind + c.id; if (used.has(k)) return false; used.add(k); out.push(c); return true; };
    for (const w of s.weapons) if (out.length < 1 && this.canEvolve(w.id)) { const D = WEAPONS[w.id]; push({ kind: 'evolve', id: w.id, rarity: 'mythic', name: D.evo, text: D.evoDesc, tag: 'Evoluzione', v: 0 }); }
    for (let g = 0; out.length < 3 && g < 60; g++) {
      const r = Math.random();
      if (r < 0.34) {
        const up = s.weapons.filter((w) => w.lv < MAX_WEAPON_LEVEL), fresh = s.weapons.length < 4 ? WEAPON_IDS.filter((w) => own[w] && !s.weapons.some((q) => q.id === w)) : [], L: [WeaponId, number][] = [...up.map((w) => [w.id, w.lv] as [WeaponId, number]), ...fresh.map((w) => [w, 0] as [WeaponId, number])]; if (!L.length) continue;
        const [id, lv] = L[Math.floor(Math.random() * L.length)], D = WEAPONS[id]; push({ kind: 'weapon', id, rarity: lv ? (lv >= 3 ? 'epic' : 'rare') : 'epic', name: D.name, text: lv ? (lv === 2 || lv === 4 ? '+26% danni e un colpo in più' : '+26% danni e cadenza') : D.desc, tag: lv ? `Livello ${lv + 1}` : 'Nuova arma', v: 0 });
      } else if (r < 0.46) { const p = s.powers[Math.floor(Math.random() * s.powers.length)]; if (p && p.lv < 10) push({ kind: 'power', id: p.id, rarity: 'epic', name: POWERS[p.id].name, text: '+30% danni e ricarica più rapida', tag: `Potere livello ${p.lv + 1}`, v: 0 }); }
      else if (r < 0.52 && this.b.player.hp < this.b.player.maxHp * 0.6) push({ kind: 'heal', id: 'heal', rarity: 'common', name: 'Riparazione', text: 'Recupera il 40% della vita', tag: 'Salute', v: 0.4 });
      else { const L = PASSIVES.filter((p) => (s.passives[p.id]?.n ?? 0) < p.max); const D = L[Math.floor(Math.random() * L.length)]; if (!D) continue; let ra = this.rarity(); if (D.min && RARITIES.indexOf(ra) < D.min) { if (Math.random() < 0.6) continue; ra = RARITIES[D.min]; } const v = D.v[RARITIES.indexOf(ra)]; const pairs = s.weapons.some((w) => !w.evo && WEAPONS[w.id].pair === D.id) && !s.passives[D.id]?.n; push({ kind: 'passive', id: D.id, rarity: ra, name: D.name, text: D.text(v), tag: pairs ? 'Serve per evolvere' : 'Potenziamento', v }); }
    }
    while (out.length < 3) out.push({ kind: 'heal', id: 'heal', rarity: 'common', name: 'Riparazione', text: 'Recupera il 40% della vita', tag: 'Salute', v: 0.4 });
    return out;
  }
  private offer() {
    const b = this.b; this.pending--; b.halted = true; b.input2.release(); b.audio.fx('levelup'); b.audio.muffle(true); buzz([15, 30, 15]);
    b.fx.ring(b.player.x, b.player.y, 200, b.glowCol, 0.5);
    b.ui.cards(this.roll(), b.run.rerolls, (c) => { this.apply(c); b.halted = false; b.audio.muffle(false); b.player.iframe = Math.max(b.player.iframe, 0.8); }, () => { b.run.rerolls--; return this.roll(); });
  }
  apply(c: Card) {
    const b = this.b, s = b.run; b.audio.fx(c.kind === 'evolve' ? 'evolve' : 'card');
    if (c.kind === 'passive') { const id = c.id as PassiveId, q = s.passives[id] ?? { n: 0, v: 0 }; q.n++; q.v += c.v; s.passives[id] = q; if (id === 'vitality') b.player.heal(c.v, true); }
    else if (c.kind === 'weapon') { const w = s.weapons.find((q) => q.id === c.id); if (w) w.lv++; else s.weapons.push({ id: c.id as WeaponId, lv: 1, evo: false }); b.weapons.sync(); }
    else if (c.kind === 'evolve') { const w = s.weapons.find((q) => q.id === c.id); if (w) { w.evo = true; b.save.data.stats.evolved++; b.weapons.sync(); b.ui.toast(WEAPONS[w.id].evo, 'Arma evoluta', '#ff3d5e'); b.fx.boom(b.player.x, b.player.y - 60, 120, 0xffd36a); } }
    else if (c.kind === 'power') { const p = s.powers.find((q) => q.id === (c.id as PowerId)); if (p) p.lv++; }
    else b.player.heal(b.player.maxHp * c.v);
  }
  /** Mini-boss chests: evolve if ready, else a weapon (even one not owned yet), else a legendary passive. */
  chest() {
    const b = this.b, s = b.run, evo = s.weapons.find((w) => this.canEvolve(w.id)); let c: Card;
    if (evo) c = { kind: 'evolve', id: evo.id, rarity: 'mythic', name: WEAPONS[evo.id].evo, text: '', tag: '', v: 0 };
    else { const miss = WEAPON_IDS.filter((w) => !s.weapons.some((q) => q.id === w)), up = s.weapons.filter((w) => w.lv < MAX_WEAPON_LEVEL); if (s.weapons.length < 4 && miss.length && Math.random() < 0.7) c = { kind: 'weapon', id: miss[Math.floor(Math.random() * miss.length)], rarity: 'epic', name: '', text: '', tag: '', v: 0 }; else if (up.length && Math.random() < 0.6) c = { kind: 'weapon', id: up[Math.floor(Math.random() * up.length)].id, rarity: 'epic', name: '', text: '', tag: '', v: 0 }; else { const L = PASSIVES.filter((p) => p.id !== 'revive' && (s.passives[p.id]?.n ?? 0) < p.max), D = L[Math.floor(Math.random() * L.length)] ?? passiveDef('damage'); c = { kind: 'passive', id: D.id, rarity: 'legendary', name: D.name, text: D.text(D.v[3]), tag: '', v: D.v[3] }; } }
    this.apply(c); if (c.kind === 'weapon') { const w = s.weapons.find((q) => q.id === c.id)!; b.ui.toast(WEAPONS[w.id].name, w.lv > 1 ? `Dal forziere: livello ${w.lv}` : 'Dal forziere: nuova arma', '#ffc63a'); } else if (c.kind === 'passive') b.ui.toast(c.name, c.text, '#f0a020');
    b.fx.burst('star', b.player.x, b.player.y - 50, 16, 380, { tint: 0xffd36a, s0: 0.9, life: 0.6 });
  }
}
