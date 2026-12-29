import type { BattleScene } from '../game/BattleScene';
import { POWERS } from '../data/content';
import { miscIcon, powerIcon, weaponIcon } from '../art/icons';
import { xpNeed } from '../game/ProgressionSystem';
import type { InputManager, Action } from '../core/input';

export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const nf = (n: number) => Math.round(n).toLocaleString('it-IT');
/** In-battle overlay. Writes to the DOM only when a value really changed. */
export class Hud {
  el = document.createElement('div'); private c = new Map<string, unknown>(); private q = <T extends HTMLElement>(s: string) => this.el.querySelector<T>(s)!; private sig = '';
  constructor(root: HTMLElement, input: InputManager, act: (a: Action) => void, setActive: (i: number) => void, lefty: boolean, private showFps: boolean, private fps: () => number) {
    this.el.className = 'hud' + (lefty ? ' lefty' : '');
    this.el.innerHTML = `<div class="vig"></div><div class="xp"><i></i></div><div class="hl"><div class="badge"><span id="lv">1</span></div><div class="hp" id="hp"><i class="gh"></i><i class="lf"></i><i class="sh"></i><span></span></div></div>
<div class="wps"></div><div class="hr"><div class="big" id="sc">0</div><small><img src="${miscIcon('coin')}" alt=""><span id="co">0</span></small></div><button class="pz" aria-label="Pausa"><i></i><i></i></button>
<div class="wv"><span></span><div class="bar"><i></i></div></div><div class="bossb" hidden><div class="big"></div><div class="hp"><i class="gh"></i><i class="lf"></i></div></div><div class="combo" style="opacity:0"><b></b>combo</div>
<div class="stick idle"><i></i></div><div class="chips"></div><div class="pad"><button class="ab" id="bu" aria-label="Ultimate"><img src="${miscIcon('ult')}" alt=""><span class="key">Q</span></button><button class="ab" id="bd" aria-label="Schivata"><img src="${miscIcon('dash')}" alt=""><span class="key">Spazio</span></button><button class="ab" id="bs" aria-label="Abilità speciale"><img alt=""><b></b><span class="key">E</span></button></div>${showFps ? '<div class="fps"></div>' : ''}`;
    root.append(this.el);
    for (const [id, a] of [['bu', 'ult'], ['bd', 'dash'], ['bs', 'special']] as [string, Action][]) { const b = this.q('#' + id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('dn'); act(a); }); for (const v of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(v, () => b.classList.remove('dn')); b.addEventListener('click', (e) => { if (e.detail === 0) act(a); }); }
    this.q('.pz').onclick = () => act('pause');
    this.q('.chips').addEventListener('pointerdown', (e) => { const c = (e.target as HTMLElement).closest<HTMLElement>('.chip'); if (c) { e.preventDefault(); setActive(+c.dataset.i!); } });
    const st = this.q('.stick'), nub = this.q('.stick i'), home = () => { const w = innerWidth, x = lefty ? w - 100 : 100; st.style.left = x + 'px'; st.style.top = innerHeight - 124 + 'px'; };
    home(); addEventListener('resize', home); input.onStick = (x, y, dx, dy, on) => { st.classList.toggle('idle', !on); if (on) { st.style.left = x + 'px'; st.style.top = y + 'px'; } else home(); nub.style.transform = `translate(${dx}px,${dy}px)`; };
  }
  private set(k: string, v: unknown, fn: () => void) { if (this.c.get(k) !== v) { this.c.set(k, v); fn(); } }
  private bar(k: string, el: string, v: number) { const r = Math.round(Math.max(0, Math.min(1, v)) * 200) / 200; this.set(k, r, () => { this.q(el).style.transform = `scaleX(${r})`; }); }
  update(b: BattleScene) {
    const p = b.player, s = b.run, m = p.maxHp, D = b.director;
    this.bar('hp', '#hp .lf', p.hp / m); this.bar('hg', '#hp .gh', p.hp / m); this.bar('sh', '#hp .sh', p.shield > 0 ? p.shield / p.shieldMax : 0); this.bar('xp', '.xp i', s.xp / xpNeed(s.level));
    const hp = Math.max(0, Math.ceil(p.hp)) + ' / ' + Math.round(m); this.set('ht', hp, () => { this.q('#hp span').textContent = hp; }); this.set('lv', s.level, () => { this.q('#lv').textContent = String(s.level); }); this.set('sc', s.score, () => { this.q('#sc').textContent = nf(s.score); }); const co = Math.floor(s.coins); this.set('co', co, () => { this.q('#co').textContent = nf(co); });
    this.set('low', p.hp / m < 0.28 && p.hp > 0, () => this.q('.vig').classList.toggle('low', p.hp / m < 0.28 && p.hp > 0));
    const e = b.bosses.cur, on = !!e && !b.cine; this.set('bo', on, () => { this.q('.bossb').hidden = !on; this.q('.wv').style.display = on && s.mode !== 'timeattack' ? 'none' : ''; this.q('.wv').style.top = on ? 'calc(118px + var(--sat))' : ''; }); if (e && on) { this.set('bn', e.boss!.def.name, () => { this.q('.bossb .big').textContent = e.boss!.def.name; }); this.bar('bh', '.bossb .lf', e.hp / e.max); this.bar('bg', '.bossb .gh', e.hp / e.max); }
    const ta = s.mode === 'timeattack', wt = ta ? fmtTime(D.clock) : D.waves ? `Ondata ${s.wave}/${D.waves}` : `Ondata ${s.wave}`; this.set('wt', wt, () => { this.q('.wv span').textContent = wt; }); this.set('wh', ta && D.clock < 20, () => this.q('.wv').classList.toggle('hot', ta && D.clock < 20)); this.bar('wp', '.wv .bar i', ta ? D.clock / 180 : D.progress);
    const cb = b.combat.combo >= 5 ? b.combat.combo : 0; this.set('cb', cb, () => { const q = this.q('.combo'); q.style.opacity = cb ? '1' : '0'; if (cb) q.firstElementChild!.textContent = 'x' + cb; });
    const cd = b.abilities.cd.get(s.active) ?? 0, k = Math.max(0, Math.round((cd / b.abilities.maxCd(s.active)) * 60) / 60); this.set('sk', k, () => { this.q('#bs').style.setProperty('--k', String(k)); }); const ct = cd > 0 ? String(Math.ceil(cd)) : ''; this.set('st', ct, () => { this.q('#bs b').textContent = ct; this.q('#bs').classList.toggle('rdy', !ct); });
    const dk = Math.round((Math.max(0, p.dashCd) / p.dashMax) * 30) / 30; this.set('dk', dk, () => { this.q('#bd').style.setProperty('--k', String(dk)); this.q('#bd').classList.toggle('rdy', !dk); }); const u = Math.floor(p.ult) / 100; this.set('uk', u, () => { this.q('#bu').style.setProperty('--k', String(u)); this.q('#bu').classList.toggle('rdy', u >= 1); });
    const sig = s.active + s.powers.map((q) => q.id + q.lv).join() + s.weapons.map((w) => w.id + w.lv + w.evo).join(); if (sig !== this.sig) { this.sig = sig; this.q<HTMLImageElement>('#bs img').src = powerIcon(s.active, POWERS[s.active].el); this.q('.chips').innerHTML = s.powers.length > 1 ? s.powers.slice(-9).map((q) => { const i = s.powers.indexOf(q); return `<button class="chip${q.id === s.active ? ' on' : ''}" data-i="${i}" aria-label="${POWERS[q.id].name}"><img src="${powerIcon(q.id, POWERS[q.id].el)}" alt=""></button>`; }).join('') : ''; this.q('.wps').innerHTML = s.weapons.map((w) => `<div><img src="${weaponIcon(w.id, w.evo)}" alt=""><small>${w.evo ? 'EVO' : w.lv}</small></div>`).join(''); }
    if (this.showFps) { const f = this.fps(); this.set('fps', f, () => { this.q('.fps').textContent = f + ' FPS, ' + b.enemies.alive + ' nemici'; }); }
  }
  hurt() { const v = this.q('.vig'); v.classList.remove('on'); void v.offsetWidth; v.classList.add('on'); }
  comboPop() { const c = this.q('.combo b'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
}
