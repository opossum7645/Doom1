import type { AudioManager } from '../core/audio';
import { buzz, setVibration } from '../core/audio';
import type { Action, InputManager } from '../core/input';
import { AchievementManager, counters, type Quality, type SaveManager } from '../core/save';
import type { SceneManager } from '../core/scenes';
import { modeDef, xpForAccount, type Card, type GameStateManager, type RunSnapshot } from '../core/state';
import { ACHIEVEMENTS, BOSSES, BOSS_IDS, ENEMIES, ENEMY_IDS, FUSIONS, MODES, PASSIVES, POWERS, POWER_IDS, RARITY, SKINS, WEAPONS, WEAPON_IDS, WORLDS, worldIndex, type PassiveId } from '../data/content';
import type { ModeId, PowerId, WeaponId, WorldId } from '../data/types';
import { canvas } from '../art/pen';
import { drawHero, type HeroAnim } from '../art/hero';
import { ENEMY_ART, ENEMY_BOX } from '../art/enemies';
import { BOSS_ART } from '../art/bosses';
import { passiveIconId } from '../art/icons';
import { fusionIcon, miscIcon, powerIcon, weaponIcon } from '../art/icons';
import type { BattleScene, BattleUI } from '../game/BattleScene';
import { paintBackdrop, worldThumb } from './backdrop';
import { Hud, fmtTime, nf } from './hud';
import { LOGO } from './logo';

type Screen = 'menu' | 'modes' | 'worlds' | 'powers' | 'armory' | 'collection' | 'achievements' | 'settings' | 'sovereign';
const pIcon = (p: PowerId) => powerIcon(p, POWERS[p].el);
const elPower = (el: string) => POWER_IDS.find((p) => POWERS[p].el === el)!;

/** All menus, dialogs and overlays. Every control maps to a real state change. */
export class UIManager {
  private layer: HTMLElement; private hud: Hud | null = null; private raf = 0; private tab: Record<string, string> = {}; private pick: Record<string, string> = {}; private ach: AchievementManager; private screen: Screen = 'menu'; private fxl!: HTMLElement;
  battleUI: BattleUI;
  constructor(private root: HTMLElement, private save: SaveManager, private state: GameStateManager, private audio: AudioManager, private input: InputManager, private scenes: SceneManager) {
    this.layer = document.createElement('div'); root.append(this.layer); this.ach = new AchievementManager(save);
    root.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest('button'); if (b && !b.closest('.hud') && !b.dataset.quiet) audio.fx(b.classList.contains('back') ? 'back' : 'ui'); });
    input.onAction = (a) => this.act(a); this.battleUI = this.makeBattleUI();
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.autoPause(); }); addEventListener('blur', () => this.autoPause());
    addEventListener('resize', () => { if (!scenes.running) { clearTimeout(this.rs); this.rs = window.setTimeout(() => this.show(this.screen), 180); } });
  }
  private rs = 0;
  private get d() { return this.save.data; }
  private act(a: Action) { const b = this.scenes.battle; if (!b || !this.scenes.running) return; if (a === 'pause') { if (this.layer.querySelector('.pause')) this.resume(); else this.pause(); } else b.action(a); }
  private autoPause() { const b = this.scenes.battle; if (b && this.scenes.running && !b.over && !b.halted && !b.paused && !(window as unknown as { __DF_QA?: boolean }).__DF_QA) this.pause(); }

  // ── shell ───────────────────────────────────────────────
  private mount(html: string, cls: string) { cancelAnimationFrame(this.raf); this.layer.innerHTML = `<section class="scr ${cls}">${html}</section>`; return this.layer.firstElementChild as HTMLElement; }
  private on(el: HTMLElement, sel: string, fn: (b: HTMLElement) => void) { el.querySelectorAll<HTMLElement>(sel).forEach((b) => (b.onclick = () => fn(b))); }
  private head(t: string) { return `<div class="head"><button class="plate steel sm back" data-go="menu">Menu</button><h2>${t}</h2>${this.coins()}</div>`; }
  private coins() { return `<div class="coins"><img src="${miscIcon('coin')}" alt="Monete"><span>${nf(this.d.coins)}</span></div>`; }
  private sheet(t: string, body: string, after: (el: HTMLElement) => void) { const y = this.layer.querySelector('.scroll')?.scrollTop ?? 0, same = this.layer.querySelector('.head h2')?.textContent === t; const el = this.mount(`${this.head(t)}<div class="scroll"><div class="wrap">${body}</div></div>`, 'sheet'); if (same) { el.style.animation = 'none'; el.querySelector('.scroll')!.scrollTop = y; } this.on(el, '[data-go]', (b) => this.show(b.dataset.go as Screen)); after(el); }
  note(t: string) { const n = document.createElement('div'); n.className = 'note'; n.setAttribute('role', 'status'); n.textContent = t; this.root.append(n); setTimeout(() => n.remove(), 3000); }
  private celebrate() { const r = this.ach.check(); for (const a of r.ach) this.note(`Obiettivo: ${a.name}, +${a.coins} monete`); for (const s of r.skins) this.note(`Nuova armatura: ${s.name}`); return r; }

  show(s: Screen) {
    this.screen = s; this.input.enabled = false; this.audio.play('menu'); this.audio.muffle(false);
    ({ menu: () => this.menu(), modes: () => this.modes(), worlds: () => this.worlds(), powers: () => this.powers(), armory: () => this.armory(), collection: () => this.collection(), achievements: () => this.achievements(), settings: () => this.settings(), sovereign: () => this.sovereign() })[s]();
  }
  private bg(el: HTMLElement, id: WorldId) { const dpr = Math.min(1.5, devicePixelRatio || 1), [cv, c] = canvas(innerWidth * dpr, innerHeight * dpr); cv.className = 'bg'; paintBackdrop(c, cv.width, cv.height, id); el.prepend(cv); }

  private menu() {
    const d = this.d, run = d.run, badge = this.state.daily().filter((m) => !m.claimed && m.n >= m.def.goal).length, next = this.state.modeOpen('campaign') ? this.state.nextWorld() : null;
    const T = (s: Screen, i: string, t: string, c = 'steel', n = 0) => `<button class="plate tile ${c}" data-go="${s}"><img src="${i}" alt="">${t}${n ? `<span class="dot">${n}</span>` : ''}</button>`;
    const cont = run ? `${modeDef(run.mode).name}, ondata ${run.wave}` : next ? `Campaign, ${next.name}` : '';
    const el = this.mount(`<div class="top"><div class="lvl"><div class="badge"><span>${d.level}</span></div><div class="bar" title="Esperienza account"><i style="transform:scaleX(${Math.min(1, d.xp / xpForAccount(d.level))})"></i></div></div><span style="flex:1"></span>${this.coins()}</div>
<div class="left" style="flex:1;display:flex;flex-direction:column;min-height:0">${LOGO}<div class="stage"><canvas id="hero" width="10" height="10"></canvas><button class="skinlink" data-go="sovereign">Cambia armatura: ${SKINS.find((s) => s.id === d.skin)!.name}</button></div></div>
<div class="dock right"><button class="plate play" id="play">PLAY</button>${cont ? `<button class="plate gold" id="cont">CONTINUE <span style="font:600 15px 'Saira Semi Condensed'">${cont}</span></button>` : ''}
<div class="grid3">${T('modes', miscIcon('campaign'), 'GAME MODES')}${T('powers', pIcon('nova'), 'POWERS')}${T('armory', weaponIcon('blaster'), 'ARMORY')}${T('collection', miscIcon('boss'), 'COLLECTION')}${T('achievements', miscIcon('trophy'), 'ACHIEVEMENTS', 'steel', badge)}${T('settings', miscIcon('reactorgear'), 'SETTINGS')}</div></div>`, 'menu');
    this.bg(el, 'citadel'); this.on(el, '[data-go]', (b) => this.show(b.dataset.go as Screen));
    el.querySelector<HTMLElement>('#play')!.onclick = () => this.play('survival', this.arena());
    const c = el.querySelector<HTMLElement>('#cont'); if (c) c.onclick = () => (run ? this.launch(run) : this.play('campaign', next!.id));
    this.heroLoop(el.querySelector('#hero')!, () => SKINS.find((s) => s.id === this.d.skin)!.look, true);
  }
  /** Survival arena rotates among the worlds already reached. */
  private arena(): WorldId { const n = Object.keys(this.d.worlds).length; return WORLDS[this.d.stats.runs % Math.max(1, Math.min(10, n + (this.d.stats.runs > 0 ? 2 : 1)))].id; }
  private heroLoop(cv: HTMLCanvasElement, look: () => (typeof SKINS)[number]['look'], fancy: boolean) {
    const dpr = Math.min(2, devicePixelRatio || 1), box = cv.getBoundingClientRect(), S = Math.max(120, Math.round(Math.min(box.width || 300, box.height || 300) * dpr)); cv.width = cv.height = S; const c = cv.getContext('2d')!, k = S / 225; let mode: HeroAnim = 'idle', mt = 0, last = 0, skip = 0;
    cv.style.pointerEvents = 'auto'; cv.onclick = () => { mode = 'cast'; mt = 1.5; this.audio.fx('p_nova', 0.6); buzz(20); };
    const P = Array.from({ length: fancy ? 26 : 10 }, (_, i) => ({ a: i * 2.4, r: 40 + (i * 37) % 70, s: 0.4 + (i % 5) * 0.18, y: (i * 53) % 200 }));
    const f = (t: number) => { this.raf = requestAnimationFrame(f); if (document.hidden || (this.scenes.level === 0 && skip++ % 2)) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; mt -= dt; if (mt <= 0) { if (mode === 'cast') { mode = 'idle'; mt = 5; } else if (mt < -1) { mode = 'cast'; mt = 1.5; } } const L = look(), T = t / 1000;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S); c.setTransform(k, 0, 0, k, S / 2, S * 0.93);
      if (fancy) { c.save(); c.scale(1, 0.32); c.rotate(T * 0.35); c.globalAlpha = 0.75; c.strokeStyle = L.glow; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 92, 0, 6.3); c.stroke(); c.beginPath(); c.arc(0, 0, 78, 0, 6.3); c.stroke(); for (const o of [0, Math.PI]) { c.beginPath(); for (let i = 0; i < 3; i++) c.lineTo(Math.cos(o + i * 2.094) * 90, Math.sin(o + i * 2.094) * 90); c.closePath(); c.stroke(); } c.restore(); }
      const pt = (front: boolean) => { for (const q of P) { const a = q.a + T * q.s, z = Math.sin(a); if (z > 0 !== front) continue; const y = -((q.y + T * 26 * q.s) % 200); c.globalAlpha = Math.min(1, -y / 40, (200 + y) / 50) * 0.9; c.fillStyle = L.glow; const r = (1.6 + z) * (mode === 'cast' ? 1.8 : 1); c.beginPath(); c.arc(Math.cos(a) * q.r, y + z * 14, Math.max(0.6, r), 0, 7); c.fill(); } c.globalAlpha = 1; };
      pt(false); drawHero(c, L, mode, mode === 'cast' ? (T * 1.4) % 1 : (T * 0.42) % 1); pt(true); };
    this.raf = requestAnimationFrame(f);
  }

  // ── play flow ───────────────────────────────────────────
  private play(m: ModeId, w: WorldId) { this.launch(this.state.newRun(m, w)); }
  private launch(run: RunSnapshot) {
    this.audio.unlock(); cancelAnimationFrame(this.raf); this.layer.innerHTML = ''; this.input.reset(); this.input.enabled = true; const s = this.d.settings; run = JSON.parse(JSON.stringify(run)) as RunSnapshot;
    this.hud = new Hud(this.layer, this.input, (a) => this.act(a), (i) => { const b = this.scenes.battle!, p = b.run.powers[i]; if (p) b.abilities.setActive(p.id); }, s.lefty, s.fps, () => this.scenes.fps);
    this.fxl = document.createElement('div'); this.fxl.className = 'hud'; this.layer.append(this.fxl);
    this.scenes.start({ ui: this.battleUI, audio: this.audio, input: this.input, save: this.save, state: this.state }, run);
  }
  private overlay(html: string, cls = '') { const o = document.createElement('div'); o.className = 'ov ' + cls; o.innerHTML = html; this.layer.append(o); return o; }
  private pause() {
    const b = this.scenes.battle; if (!b || b.over || b.halted || this.layer.querySelector('.pause')) return; b.paused = true; this.input.release(); this.audio.muffle(true); const s = b.run;
    const o = this.overlay(`<h2>Pausa</h2><div class="card box"><div class="stat"><span>${modeDef(s.mode).name}</span><span>${b.worldName()}</span><span>Tempo <b>${fmtTime(s.time)}</b></span><span>Eliminati <b>${nf(s.kills)}</b></span></div><div class="pg" style="margin-top:10px;grid-template-columns:repeat(auto-fill,minmax(54px,1fr))">${s.weapons.map((w) => `<img src="${weaponIcon(w.id, w.evo)}" width="50" alt="${WEAPONS[w.id].name}">`).join('')}${s.powers.map((p) => `<img src="${pIcon(p.id)}" width="50" alt="${POWERS[p.id].name}">`).join('')}${Object.keys(s.passives).filter((k) => s.passives[k as PassiveId]!.n).map((k) => `<img src="${miscIcon(passiveIconId(k as PassiveId), '#4a68b8')}" width="50" alt="${k}">`).join('')}</div>
<div class="row"><span>Musica</span><input id="pm" type="range" min="0" max="1" step=".05" value="${this.d.settings.music}" aria-label="Volume musica"></div><div class="row"><span>Effetti</span><input id="ps" type="range" min="0" max="1" step=".05" value="${this.d.settings.sfx}" aria-label="Volume effetti"></div></div><div class="btns"><button class="plate" id="r">Riprendi</button><button class="plate steel" id="q">Esci al menu</button></div>`, 'pause scroll');
    o.querySelector<HTMLElement>('#r')!.onclick = () => this.resume(); o.querySelector<HTMLElement>('#q')!.onclick = () => { this.scenes.stop(); this.save.flush(); this.show('menu'); if (this.d.run) this.note('Partita salvata: riprendila con CONTINUE'); };
    const v = () => { const q = this.d.settings; q.music = +o.querySelector<HTMLInputElement>('#pm')!.value; q.sfx = +o.querySelector<HTMLInputElement>('#ps')!.value; this.audio.volumes(q.music, q.sfx); this.save.save(); }; o.querySelectorAll('input').forEach((i) => (i.oninput = v));
  }
  private resume() { this.layer.querySelector('.pause')?.remove(); const b = this.scenes.battle; if (b) b.paused = false; this.audio.muffle(false); }

  private temp(html: string, cls: string, ms: number, single = true) { if (single) this.fxl.querySelectorAll('.' + cls.split(' ')[0]).forEach((e) => e.remove()); const e = document.createElement('div'); e.className = cls; e.innerHTML = html; this.fxl.append(e); setTimeout(() => e.remove(), ms); return e; }
  private makeBattleUI(): BattleUI {
    return {
      hud: (b) => this.hud?.update(b), hurt: () => this.hud?.hurt(), combo: () => this.hud?.comboPop(), ultReady: () => this.temp('<div class="big">Ultimate pronta</div>', 'toast', 1600),
      toast: (t, s, c) => { this.temp(`<div class="big" style="color:${c}">${t}</div><p>${s}</p>`, 'toast', 2000); },
      flash: (c, a) => { const e = this.temp('', 'flash', 400, false); e.style.background = c; e.animate([{ opacity: a }, { opacity: 0 }], { duration: 380, easing: 'ease-out' }); },
      fusion: (n, isNew) => { this.temp(`<div class="big">${n}</div><p>${isNew ? 'Nuova fusione scoperta' : 'Fusione'}</p>`, 'fsn', 1500); },
      bossIntro: (D) => { this.temp(`<div style="--c:${D.color}"><h2>${D.name}</h2><p>${D.title}</p></div>`, 'cinb', 2500); },
      absorbed: (P, D, isNew, done) => { const b = this.scenes.battle!; b.halted = true; const o = this.overlay(`<div class="absb" style="--c:${D.color}"><p>${isNew ? 'Potere conquistato' : 'Potere rafforzato'}</p><img src="${pIcon(P.id)}" alt=""><h2>${P.name}</h2><p>${P.desc}</p><p class="mut">${isNew ? 'È già sul pulsante speciale.' : `Ora è di livello ${b.run.powers.find((p) => p.id === P.id)!.lv}.`}</p><button class="plate gold">Continua</button></div>`); buzz([30, 30, 60]); o.querySelector('button')!.onclick = () => { o.remove(); b.halted = false; done(); }; },
      cards: (cards, rr, pick, reroll) => this.cards(cards, rr, pick, reroll), ended: (win, b) => this.result(win, b),
    };
  }
  private cards(cards: Card[], rr: number, pick: (c: Card) => void, reroll: () => Card[]) {
    const icon = (c: Card) => (c.kind === 'weapon' ? weaponIcon(c.id as WeaponId) : c.kind === 'evolve' ? weaponIcon(c.id as WeaponId, true) : c.kind === 'power' ? pIcon(c.id as PowerId) : miscIcon(c.kind === 'heal' ? 'heal' : passiveIconId(c.id as PassiveId), RARITY[c.rarity].color));
    const o = this.overlay(`<h2>Livello ${this.scenes.battle!.run.level}</h2><div class="deck">${cards.map((c, i) => `<button class="uc ${c.rarity}" data-quiet="1" data-i="${i}" style="--c:${RARITY[c.rarity].color}"><img src="${icon(c)}" alt=""><span class="rar">${RARITY[c.rarity].name}</span><h3>${c.name}</h3><p>${c.text}</p><small>${c.tag}</small></button>`).join('')}</div>${rr > 0 ? `<button class="plate steel sm" id="rr"><img src="${miscIcon('reroll')}" alt="">Cambia carte (${rr})</button>` : ''}`);
    let used = false; const t0 = performance.now(); o.querySelectorAll<HTMLElement>('.uc').forEach((b) => (b.onclick = () => { if (used || performance.now() - t0 < 220) return; used = true; o.remove(); pick(cards[+b.dataset.i!]); }));
    const r = o.querySelector<HTMLElement>('#rr'); if (r) r.onclick = () => { if (used) return; used = true; o.remove(); this.cards(reroll(), rr - 1, pick, reroll); };
    const key = (e: KeyboardEvent) => { if (!o.isConnected) { removeEventListener('keydown', key); return; } const n = '123'.indexOf(e.key); if (n >= 0) o.querySelectorAll<HTMLElement>('.uc')[n]?.click(); }; addEventListener('keydown', key);
  }
  private result(win: boolean, b: BattleScene) {
    const s = b.run, dealt = b.dealt; this.d.stats.damage += Math.round(dealt); const r = this.state.finish(s, win, b.combat.best), got = this.ach.check(); this.audio.play('menu'); this.audio.intensity(0); this.audio.fx(win ? 'victory' : 'defeat'); this.input.enabled = false; this.input.release();
    const i = worldIndex(s.world), nx = win && s.mode === 'campaign' && i < 9 ? WORLDS[i + 1] : null, ta = s.mode === 'timeattack';
    const o = this.overlay(`<h2>${ta ? 'Tempo!' : win ? 'Vittoria' : 'Sconfitta'}</h2><canvas class="stage2" width="440" height="440"></canvas><p style="font-size:18px">${ta ? 'Tre minuti di puro caos' : win ? (s.mode === 'campaign' ? `${WORLDS[i].name} è tua` : `${modeDef(s.mode).name} completata`) : `Caduto all’ondata ${s.wave}, ${b.worldName()}`}</p>
<div class="card box"><div class="nums"><div><b>${nf(s.score)}</b>${r.record ? 'Nuovo record' : 'Punteggio'}</div><div><b>${fmtTime(s.time)}</b>Tempo</div><div><b>${nf(s.kills)}</b>Nemici</div><div><b>x${r.bestCombo}</b>Combo massima</div><div><b>${s.bossesDown}</b>Boss</div><div><b>${nf(dealt)}</b>Danni</div></div></div>
<div class="rw"><span><img src="${miscIcon('coin')}" alt="">+${nf(r.coinGain)} monete</span><span><img src="${miscIcon('wisdom')}" alt="">+${nf(r.xpGain)} esperienza</span>${r.levelUps ? `<span style="color:var(--gold)">Livello account ${this.d.level}</span>` : ''}</div>
<div class="un">${got.ach.map((a) => `<span><img src="${miscIcon('trophy')}" alt="">${a.name} +${a.coins}</span>`).join('')}${got.skins.map((k) => `<span><img src="${miscIcon('ult')}" alt="">Armatura: ${k.name}</span>`).join('')}</div>
<div class="btns">${nx ? `<button class="plate gold" id="n">Prossimo mondo</button>` : ''}<button class="plate" id="a">${win ? 'Gioca ancora' : 'Riprova'}</button><button class="plate steel" id="m">Menu</button></div>`, 'res scroll');
    o.style.setProperty('--g', win ? '#12a566' : '#8c1030'); o.style.setProperty('--c', win ? '#ffd35a' : '#ff6a7a'); this.heroLoop(o.querySelector('.stage2')!, () => SKINS.find((k) => k.id === this.d.skin)!.look, false);
    const go = (f: () => void) => { this.scenes.stop(); f(); }; o.querySelector<HTMLElement>('#a')!.onclick = () => go(() => this.play(s.mode, s.mode === 'survival' ? this.arena() : s.mode === 'campaign' ? WORLDS[i].id : 'citadel')); o.querySelector<HTMLElement>('#m')!.onclick = () => go(() => this.show('menu')); const n = o.querySelector<HTMLElement>('#n'); if (n) n.onclick = () => go(() => this.play('campaign', nx!.id));
  }

  // ── sheets ──────────────────────────────────────────────
  private modes() {
    this.sheet('Game modes', `<div class="cols">${MODES.map((m) => { const ok = this.state.modeOpen(m.id), r = this.d.records[m.id]; return `<button class="card mode ${ok ? '' : 'lock'}" style="--c:${m.color}" data-m="${m.id}"><img src="${miscIcon(ok ? m.id : 'lock')}" alt=""><div><h3>${m.name}</h3><p>${ok ? m.desc : m.unlock}</p>${r ? `<p class="mut">Record ${nf(r.score)}, ondata ${r.wave}</p>` : ''}</div></button>`; }).join('')}</div>`, (el) => this.on(el, '[data-m]', (b) => { const m = b.dataset.m as ModeId; if (!this.state.modeOpen(m)) { this.audio.fx('error'); this.note(modeDef(m).unlock); return; } if (m === 'campaign') this.show('worlds'); else this.play(m, m === 'survival' ? this.arena() : m === 'timeattack' ? 'neon' : 'citadel'); }));
  }
  private worlds() {
    this.sheet('Campaign', `<div class="cols">${WORLDS.map((w, i) => { const ok = this.state.worldOpen(i), n = this.d.worlds[w.id]; return `<button class="card world ${ok ? '' : 'lock'}" data-w="${i}"><div class="in"><div><h3>${i + 1}. ${w.name}</h3><p class="mut">${ok ? w.desc : `Completa ${WORLDS[i - 1].name}`}</p><p>Boss: ${ok ? BOSSES[w.boss].name : '???'}, potere: ${ok ? POWERS[BOSSES[w.boss].power].name : '???'}</p></div><img src="${ok ? pIcon(BOSSES[w.boss].power) : miscIcon('lock')}" width="54" alt=""></div>${n ? '<span class="st">Conquistato</span>' : ''}</button>`; }).join('')}</div>`, (el) => { el.querySelectorAll<HTMLElement>('.world').forEach((b) => b.prepend(worldThumb(WORLDS[+b.dataset.w!].id))); this.on(el, '[data-w]', (b) => { const i = +b.dataset.w!; if (this.state.worldOpen(i)) this.play('campaign', WORLDS[i].id); else { this.audio.fx('error'); this.note(`Completa prima ${WORLDS[i - 1].name}`); } }); });
  }
  private tabs(k: string, L: [string, string][]) { const c = this.tab[k] ?? L[0][0]; return `<div class="tabs">${L.map(([i, t]) => `<button data-tab="${i}" class="${i === c ? 'on' : ''}">${t}</button>`).join('')}</div>`; }
  private bindTabs(el: HTMLElement, k: string, s: Screen) { this.on(el, '[data-tab]', (b) => { this.tab[k] = b.dataset.tab!; this.show(s); }); }
  private powers() {
    const d = this.d, sel = (this.pick.p as PowerId) ?? d.loadPowers[0] ?? 'nova', own = d.powers[sel], P = POWERS[sel], fus = this.tab.pw === 'f', cost = this.state.powerCost(own ?? 1), eq = d.loadPowers.includes(sel), slots = this.state.powerSlots();
    const A = `<div class="card det"><img src="${pIcon(sel)}" class="${own ? '' : 'lock'}" alt=""><div><h3>${P.name}${own ? `, livello ${own}` : ''}</h3><p>${P.desc}</p>${own ? `<div class="stat"><span>Danni <b>${Math.round(P.dmg * (1 + 0.3 * (own - 1)))}</b></span><span>Ricarica <b>${(P.cd * Math.pow(0.96, own - 1)).toFixed(1)}s</b></span></div>` : `<p class="mut">Sconfiggi ${BOSSES[P.boss!].name} per conquistarlo</p>`}</div>${own ? `<div class="act"><button class="plate ${eq ? 'steel' : ''} sm" id="eq">${eq ? 'Rimuovi' : 'Equipaggia'}</button><button class="plate gold sm" id="up" ${own >= 10 ? 'disabled' : ''}>${own >= 10 ? 'Massimo' : `<img src="${miscIcon('coin')}" alt="">Potenzia ${cost}`}</button></div>` : ''}</div>
<p class="mut">Inizi ogni partita con ${slots} poteri${slots < 3 ? ' (il terzo slot si apre al livello account 5)' : ''}. Il primo è sul pulsante speciale, gli altri colpiscono da soli.</p><div class="pg">${POWER_IDS.map((p) => `<button class="cell ${p === sel ? 'sel' : ''} ${d.powers[p] ? '' : 'lock'}" data-p="${p}">${d.loadPowers.includes(p) ? `<span class="eq">${d.loadPowers.indexOf(p) + 1}</span>` : ''}<img src="${pIcon(p)}" alt="">${POWERS[p].name}</button>`).join('')}</div>`;
    const Fz = `<p class="mut">Usa un potere mentre possiedi l’elemento compagno: la fusione parte da sola. Scoperte ${d.fusions.length} su ${FUSIONS.length}.</p><div class="cols">${FUSIONS.map((f) => { const k = d.fusions.includes(f.id), a = elPower(f.a), b = elPower(f.b); return `<div class="card fus ${k ? '' : 'lock'}"><img src="${f.id === 'apocalypse' ? miscIcon('ult', '#d8362e') : fusionIcon(f.id, f.a, f.b, a, b)}" alt=""><div><h3>${f.name}</h3><p>${f.desc}</p>${f.id !== 'apocalypse' ? `<p class="mut">${this.elName(f.a)} + ${this.elName(f.b)}</p>` : ''}</div></div>`; }).join('')}</div>`;
    this.sheet('Powers', this.tabs('pw', [['p', 'Poteri'], ['f', 'Fusioni']]) + (fus ? Fz : A), (el) => {
      this.bindTabs(el, 'pw', 'powers'); this.on(el, '[data-p]', (b) => { this.pick.p = b.dataset.p!; this.powers(); });
      this.on(el, '#eq', () => { if (eq) { if (d.loadPowers.length <= 1) { this.audio.fx('error'); this.note('Serve almeno un potere'); return; } d.loadPowers = d.loadPowers.filter((p) => p !== sel); } else { d.loadPowers.push(sel); while (d.loadPowers.length > slots) d.loadPowers.shift(); } this.save.save(); this.powers(); });
      this.on(el, '#up', () => this.buy(cost, () => { d.powers[sel] = own! + 1; }, () => this.powers()));
    });
  }
  private elName(e: string) { return ({ arcane: 'Energia', thunder: 'Fulmine', fire: 'Fuoco', plasma: 'Plasma', shadow: 'Ombra', gravity: 'Gravità', time: 'Tempo', soul: 'Anima', force: 'Forza', shield: 'Scudo' } as Record<string, string>)[e]; }
  private buy(cost: number, fn: () => void, re: () => void) { if (this.d.coins < cost) { this.audio.fx('error'); this.note(`Servono altre ${nf(cost - this.d.coins)} monete`); return; } this.d.coins -= cost; fn(); this.audio.fx('buy'); buzz(20); this.save.save(); this.celebrate(); re(); }
  private armory() {
    const d = this.d, sel = (this.pick.w as WeaponId) ?? d.loadWeapons[0], W = WEAPONS[sel], own = d.weapons[sel], cost = own ? this.state.weaponCost(own) : W.cost, k = 1 + 0.08 * ((own ?? 1) - 1), slot = d.loadWeapons.indexOf(sel), lvOk = d.level >= W.level;
    this.sheet('Armory', `<div class="card det"><img src="${weaponIcon(sel)}" class="${own ? '' : 'lock'}" alt=""><div><h3>${W.name}${own ? `, rango ${own}` : ''}</h3><p>${W.desc}</p><div class="stat"><span>Danni <b>${(W.dmg * k).toFixed(0)}</b></span><span>Cadenza <b>${(1 / W.rate).toFixed(1)}/s</b></span><span>Portata <b>${W.range}</b></span></div></div>
<div class="act">${own ? `<button class="plate ${slot === 0 ? 'steel' : ''} sm" data-s="0" ${slot === 0 ? 'disabled' : ''}>${slot === 0 ? 'Principale' : 'Usa come principale'}</button><button class="plate ${slot === 1 ? 'steel' : 'violet'} sm" data-s="1" ${slot === 1 ? 'disabled' : ''}>${slot === 1 ? 'Secondaria' : 'Usa come secondaria'}</button><button class="plate gold sm" id="up" ${own >= 15 ? 'disabled' : ''}>${own >= 15 ? 'Massimo' : `<img src="${miscIcon('coin')}" alt="">Potenzia ${cost}`}</button>` : `<button class="plate gold sm" id="un" ${lvOk ? '' : 'disabled'}>${lvOk ? `<img src="${miscIcon('coin')}" alt="">Sblocca ${cost}` : `Dal livello account ${W.level}`}</button>`}</div></div>
<div class="card fus"><img src="${weaponIcon(sel, true)}" alt=""><div><h3>${W.evo}</h3><p>${W.evoDesc}</p><p class="mut">In partita: arma al livello 5 e la carta ${this.passName(W.pair)}</p></div><img src="${miscIcon(passiveIconId(W.pair), '#4a68b8')}" alt=""></div>
<div class="pg">${WEAPON_IDS.map((w) => `<button class="cell ${w === sel ? 'sel' : ''} ${d.weapons[w] ? '' : 'lock'}" data-w="${w}">${d.loadWeapons.includes(w) ? `<span class="eq">${d.loadWeapons.indexOf(w) + 1}</span>` : ''}<img src="${weaponIcon(w)}" alt="">${WEAPONS[w].name}</button>`).join('')}</div>`, (el) => {
      this.on(el, '[data-w]', (b) => { this.pick.w = b.dataset.w!; this.armory(); });
      this.on(el, '[data-s]', (b) => { const i = +b.dataset.s!, L = d.loadWeapons, o = 1 - i; if (L[o] === sel) L[o] = L[i]; L[i] = sel; this.audio.fx(sel as 'blaster', 0.8); this.save.save(); this.armory(); });
      this.on(el, '#up', () => this.buy(cost, () => { d.weapons[sel] = own! + 1; }, () => this.armory())); this.on(el, '#un', () => this.buy(cost, () => { d.weapons[sel] = 1; }, () => this.armory()));
    });
  }
  private passName(p: PassiveId) { return PASSIVES.find((q) => q.id === p)!.name; }
  private sovereign() {
    const d = this.d; this.sheet('Sovereign', `<p class="mut">Varkan cambia armatura, non carattere. Ogni armatura dà un vantaggio in partita.</p><div class="cols" style="grid-template-columns:repeat(auto-fill,minmax(158px,1fr))">${SKINS.map((s) => { const ok = d.skins.includes(s.id), on = d.skin === s.id; return `<div class="card sk ${ok ? '' : 'lock'}"><canvas width="380" height="380" data-c="${s.id}"></canvas><h3>${s.name}</h3><p>${s.perk}</p>${ok ? `<button class="plate ${on ? 'steel' : ''} sm" data-k="${s.id}" ${on ? 'disabled' : ''}>${on ? 'In uso' : 'Indossa'}</button>` : `<p class="mut">${s.how}</p>`}</div>`; }).join('')}</div>`, (el) => {
      el.querySelectorAll<HTMLCanvasElement>('[data-c]').forEach((cv) => { const c = cv.getContext('2d')!, s = SKINS.find((q) => q.id === cv.dataset.c)!; c.translate(190, 352); c.scale(1.75, 1.75); drawHero(c, s.look, d.skin === s.id ? 'cast' : 'idle', 0.2); });
      this.on(el, '[data-k]', (b) => { d.skin = b.dataset.k as typeof d.skin; this.audio.fx('evolve', 0.6); this.save.save(); this.sovereign(); });
    });
  }
  private collection() {
    const d = this.d, t = this.tab.co ?? 'b';
    const B = BOSS_IDS.map((id) => { const n = d.bosses[id], q = BOSSES[id]; return `<div class="card beast ${n ? '' : 'un'}"><canvas width="312" height="300" data-b="${id}"></canvas><div><h3>${n ? q.name : 'Boss sconosciuto'}</h3><p>${n ? q.title : `Si trova in ${WORLDS[worldIndex(q.world)].name}`}</p>${n ? `<p class="mut">Sconfitto ${n} ${n === 1 ? 'volta' : 'volte'}, dona ${POWERS[q.power].name}</p>` : ''}</div></div>`; }).join('');
    const E = ENEMY_IDS.map((id) => { const q = ENEMIES[id]; return `<div class="card beast"><canvas width="312" height="288" data-e="${id}"></canvas><div><h3>${q.name}</h3><p>${q.desc}</p><p class="mut">Vita ${q.hp}, danni ${q.dmg}, velocità ${q.spd}</p></div></div>`; }).join('');
    this.sheet('Collection', this.tabs('co', [['b', 'Boss'], ['e', 'Nemici']]) + `<div class="cols">${t === 'b' ? B : E}</div>`, (el) => {
      this.bindTabs(el, 'co', 'collection'); el.querySelectorAll<HTMLCanvasElement>('[data-b]').forEach((cv) => { const c = cv.getContext('2d')!; c.translate(156, 278); c.scale(0.92, 0.92); BOSS_ART[cv.dataset.b as keyof typeof BOSS_ART](c, 1, 0, false); });
      el.querySelectorAll<HTMLCanvasElement>('[data-e]').forEach((cv) => { const c = cv.getContext('2d')!, id = cv.dataset.e as keyof typeof ENEMY_ART, [hw, up, dn] = ENEMY_BOX[id], k = Math.min(300 / (hw * 2), 280 / (up + dn)); c.translate(156, 280 - dn * k); c.scale(k, k); ENEMY_ART[id](c, 1, 0); });
    });
  }
  private achievements() {
    const d = this.d, c = counters(d), t = this.tab.ac ?? 'd', s = d.stats;
    const row = (icon: string, n: string, p: string, v: number, g: number, off: boolean, right: string) => `<div class="card ach ${off ? 'off' : ''}"><img src="${icon}" alt=""><div><h3>${n}</h3><p class="mut">${p}</p><div class="bar" style="margin-top:5px"><i style="transform:scaleX(${Math.min(1, v / g)})"></i></div></div>${right}</div>`;
    const body = t === 'd' ? `<p class="mut">Tre missioni nuove ogni giorno, anche offline.</p>` + this.state.daily().map((m) => row(miscIcon('daily'), m.def.text(m.def.goal), `${m.n} / ${m.def.goal}`, m.n, m.def.goal, false, m.claimed ? '<span>Riscossa</span>' : `<button class="plate gold sm" data-d="${m.i}" ${m.n < m.def.goal ? 'disabled' : ''}>+${m.def.coins}</button>`)).join('')
      : t === 'a' ? `<div class="cols">${ACHIEVEMENTS.map((a) => { const v = Math.min(a.goal, a.val(c)), ok = d.ach.includes(a.id); return row(miscIcon('trophy'), a.name, `${a.desc} (${nf(v)}/${nf(a.goal)})`, v, a.goal, !ok, `<span>${ok ? 'Ottenuto' : '+' + a.coins}</span>`); }).join('')}</div>`
        : `<div class="nums">${([['Partite', nf(s.runs)], ['Tempo di gioco', fmtTime(s.time)], ['Nemici eliminati', nf(s.kills)], ['Boss sconfitti', nf(s.bosses)], ['Danni inflitti', nf(s.damage)], ['Critici', nf(s.crits)], ['Schivate', nf(s.dodges)], ['Combo migliore', 'x' + s.bestCombo], ['Armi evolute', nf(s.evolved)], ['Monete raccolte', nf(s.coins)], ['Cadute', nf(s.deaths)], ['Livello account', String(d.level)]] as [string, string][]).map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join('')}</div><h3>Record</h3><div class="nums">${MODES.map((m) => { const r = d.records[m.id]; return `<div><b>${r ? nf(r.score) : '0'}</b>${m.name}${r ? `<br><span class="mut">ondata ${r.wave}, ${fmtTime(r.time)}</span>` : ''}</div>`; }).join('')}</div>`;
    this.sheet('Achievements', this.tabs('ac', [['d', 'Missioni'], ['a', 'Obiettivi'], ['s', 'Statistiche']]) + body, (el) => { this.bindTabs(el, 'ac', 'achievements'); this.on(el, '[data-d]', (b) => { if (this.state.claimDaily(+b.dataset.d!)) { this.audio.fx('chest'); this.achievements(); } }); });
  }
  private settings() {
    const s = this.d.settings, sw = (k: 'vibration' | 'shake' | 'numbers' | 'lefty' | 'fps', t: string) => `<div class="row"><span>${t}</span><button class="sw" role="switch" aria-checked="${s[k]}" aria-label="${t}" data-k="${k}"></button></div>`;
    this.sheet('Settings', `<div class="card"><h3>Audio</h3><div class="row"><span>Musica</span><input id="sm" type="range" min="0" max="1" step=".05" value="${s.music}" aria-label="Volume musica"></div><div class="row"><span>Effetti</span><input id="ss" type="range" min="0" max="1" step=".05" value="${s.sfx}" aria-label="Volume effetti"></div>${sw('vibration', 'Vibrazione')}</div>
<div class="card"><h3>Grafica</h3><div class="row"><span>Qualità</span><div class="seg">${(['auto', 'low', 'medium', 'high'] as Quality[]).map((q) => `<button data-q="${q}" class="${s.quality === q ? 'on' : ''}">${q.toUpperCase()}</button>`).join('')}</div></div>${sw('shake', 'Scossa dello schermo')}${sw('numbers', 'Numeri dei danni')}${sw('fps', 'Mostra FPS')}</div>
<div class="card"><h3>Controlli</h3>${sw('lefty', 'Pulsanti a sinistra')}<p class="mut">Touch: trascina ovunque per muoverti. Tastiera: WASD, Spazio schivata, E speciale, Q ultimate, Esc pausa. Il gamepad è supportato.</p></div>
<div class="card" id="inst" hidden><h3>Installa il gioco</h3><p class="mut" id="ih"></p><button class="plate sm" id="ib" hidden>Installa</button></div>
<div class="card"><h3>Dati</h3><p class="mut">I progressi si salvano da soli su questo dispositivo.</p><button class="plate red sm" id="rs" style="margin-top:8px">Cancella i progressi</button></div>`, (el) => {
      const v = () => { s.music = +el.querySelector<HTMLInputElement>('#sm')!.value; s.sfx = +el.querySelector<HTMLInputElement>('#ss')!.value; this.audio.volumes(s.music, s.sfx); this.save.save(); }; el.querySelectorAll('input').forEach((i) => { i.oninput = v; }); el.querySelector<HTMLInputElement>('#ss')!.onchange = () => this.audio.fx('crit');
      this.on(el, '[data-k]', (b) => { const k = b.dataset.k as 'vibration'; s[k] = !s[k]; b.setAttribute('aria-checked', String(s[k])); setVibration(s.vibration); if (k === 'vibration') buzz(40); this.save.save(); });
      this.on(el, '[data-q]', (b) => { s.quality = b.dataset.q as Quality; this.scenes.setQuality(s.quality); this.save.save(); this.settings(); });
      let arm = false; this.on(el, '#rs', (b) => { if (!arm) { arm = true; b.textContent = 'Tocca di nuovo per cancellare tutto'; return; } this.save.reset(); this.note('Progressi cancellati'); this.show('menu'); });
      const I = install, box = el.querySelector<HTMLElement>('#inst')!, h = el.querySelector<HTMLElement>('#ih')!; if (!matchMedia('(display-mode: standalone)').matches && window === window.top) { box.hidden = false; const ib = el.querySelector<HTMLElement>('#ib')!; if (I.prompt) { h.textContent = 'Schermo intero, icona sulla Home e gioco offline.'; ib.hidden = false; ib.onclick = () => { void I.prompt!.prompt(); I.prompt = null; ib.hidden = true; }; } else h.textContent = /iP(hone|ad|od)/.test(navigator.userAgent) ? 'Su iPhone e iPad: tocca Condividi, poi Aggiungi alla schermata Home.' : 'Apri il menu del browser e scegli Installa app.'; }
    });
  }
}
interface InstallEvent extends Event { prompt(): Promise<void> }
export const install: { prompt: InstallEvent | null } = { prompt: null };
