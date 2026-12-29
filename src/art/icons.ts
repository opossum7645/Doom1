import { Ctx, INK, TAU, at, blob, canvas, core, ell, eye, form, glow, line, mix, poly, rr, seg, shade, star, svg } from './pen';
import { FX_ART, WEAPON_ART } from './fx';
import type { Element, PowerId, WeaponId } from '../data/types';
const S = Math.sin, C = Math.cos;

export const ELEMENT_COLOR: Record<Element, string> = { arcane: '#3df0a0', thunder: '#ffe14d', fire: '#ff6a24', plasma: '#ff4fc8', shadow: '#8a5cff', gravity: '#6a4dff', time: '#4de0e0', soul: '#8dff8a', force: '#ffb52e', shield: '#4db8ff' };
type D = (c: Ctx) => void;
const fx = (n: string, s: number, x = 50, y = 50, r = 0): D => (c) => at(c, x, y, r, () => FX_ART[n][2](c), s);
const bolt = (c: Ctx, x: number, y: number, s: number, col: string, r = 0) => at(c, x, y, r, () => form(c, poly(6, -34, -18, 6, -3, 6, -10, 34, 19, -8, 4, -8, 14, -34), col, { y: [-34, 34], d: 4 }), s);
const fire: D = (c) => { form(c, svg('M26 78Q8 52 30 30Q32 44 42 42Q36 20 60 8Q58 28 72 40Q90 62 72 80Q50 94 26 78Z'), '#ff5a24', { y: [8, 86], d: 5 }); form(c, svg('M38 78Q28 60 48 46Q50 58 60 58Q70 72 58 82Q46 88 38 78Z'), '#ffe14d', { lw: 2.5, d: 3 }); };

export const POWER_ICON: Record<PowerId, D> = {
  thunder: (c) => { glow(c, 50, 50, 46, '#ffe14d', 0.5); bolt(c, 50, 50, 1.15, '#ffe14d'); bolt(c, 23, 36, 0.5, '#8fd4ff', 0.4); bolt(c, 78, 62, 0.5, '#8fd4ff', 0.4); },
  titanfist: (c) => { fx('fist', 0.4, 50, 46)(c); seg(c, '#fff', 4, 18, 86, 30, 78); seg(c, '#fff', 4, 82, 86, 70, 78); seg(c, '#fff', 4, 50, 92, 50, 84); },
  barrier: (c) => { glow(c, 50, 50, 48, '#4db8ff', 0.6); form(c, svg('M50 10Q66 22 86 22Q88 66 50 92Q12 66 14 22Q34 22 50 10Z'), '#2f8af0', { y: [10, 92], d: 6 }); form(c, svg('M50 24Q62 32 74 32Q74 62 50 78Q26 62 26 32Q38 32 50 24Z'), '#9fe4ff', { d: 4, lw: 2.5 }); form(c, poly(34, 60, 32, 42, 42, 50, 50, 36, 58, 50, 68, 42, 66, 60), '#ffc63a', { d: 2, lw: 2.5 }); },
  inferno: fire,
  warp: (c) => { glow(c, 50, 50, 48, '#a45cff', 0.7); for (const [x, a] of [[24, 0.3], [40, 0.55]]) { c.globalAlpha = a; c.fillStyle = '#b98cff'; c.fill(blob(x - 12, 22, x + 12, 18, x + 18, 50, x + 10, 86, x - 14, 84)); } c.globalAlpha = 1; form(c, blob(48, 20, 74, 14, 82, 46, 76, 88, 44, 86, 50, 52), '#3a2690', { d: 5 }); eye(c, 58, 38, 7, 5, '#ff9cff', 0.3); eye(c, 74, 38, 6, 5, '#ff9cff', -0.3); },
  plasma: (c) => { for (const [x, y, s] of [[28, 38, 0.9], [52, 66, 1.1], [76, 34, 0.8]]) { seg(c, 'rgba(255,79,200,.65)', 9 * s, x + 14, y - 28, x, y); core(c, x, y, 13 * s, '#ff4fc8'); } },
  soul: (c) => { fx('skull', 1.35, 50, 50)(c); line(c, svg('M14 62Q8 90 38 88M86 62Q92 90 62 88'), '#8dff8a', 5); },
  gravity: (c) => { glow(c, 50, 50, 50, '#a45cff', 0.7); for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i < 26; i++) { const q = i * 0.16 + (k * TAU) / 3, d = 42 - i * 1.2; c.lineTo(50 + C(q) * d, 50 + S(q) * d); } c.strokeStyle = k ? '#c79bff' : '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); } form(c, ell(50, 50, 15), '#0b0524', { hi: 0.2, d: 3 }); },
  time: (c) => { form(c, ell(50, 52, 36), '#ffc63a', { y: [16, 88], d: 6 }); form(c, ell(50, 52, 27), '#e8fffb', { hi: 0, d: 4 }); seg(c, INK, 5, 50, 52, 50, 33); seg(c, '#1fa8a0', 5, 50, 52, 64, 58); core(c, 50, 52, 5, '#4de0e0', 2); form(c, rr(44, 8, 12, 9, 2), '#ffc63a', { d: 2 }); },
  nova: (c) => { glow(c, 50, 50, 50, '#3df0a0', 0.8); form(c, star(50, 50, 8, 42, 18, 0.2), '#12c97e', { d: 4 }); form(c, star(50, 50, 8, 26, 12, 0.6), '#c8ffe6', { d: 2, lw: 2.5 }); core(c, 50, 50, 9, '#3df0a0', 2); },
  dragon: fx('dragonhead', 0.56, 48, 52),
  core: (c) => { glow(c, 50, 50, 50, '#ff3d5e', 0.8); for (let i = 0; i < 4; i++) at(c, 50, 50, i * TAU / 4 + Math.PI / 4, () => form(c, poly(-9, -20, 0, -46, 9, -20), '#ffc63a', { d: 2 })); form(c, ell(50, 50, 25), '#2a2160', { d: 4 }); core(c, 50, 50, 16, '#ff3d5e'); },
};
const arrowUp = (c: Ctx, col: string, x = 50, y = 50, s = 1) => at(c, x, y, 0, () => form(c, poly(0, -34, 28, -4, 12, -4, 12, 32, -12, 32, -12, -4, -28, -4), col, { y: [-34, 32], d: 4 }), s);

/** Passive cards and interface glyphs, in a 100x100 box. */
export const MISC_ICON: Record<string, D> = {
  damage: (c) => { at(c, 50, 50, Math.PI / 4, () => { form(c, poly(-8, 12, -9, -30, 0, -46, 9, -30, 8, 12), '#dfe8f8', { y: [-46, 12], metal: true, d: 3 }); form(c, rr(-20, 10, 40, 9, 3), '#ffc63a', { d: 2 }); form(c, rr(-5, 18, 10, 22, 3), '#d8362e', { d: 2 }); }); },
  speed: (c) => { form(c, svg('M30 18L54 18L58 54Q84 58 86 78L26 78Z'), '#12a566', { y: [18, 78], d: 5 }); form(c, rr(24, 74, 64, 11, 4), '#ffc63a', { d: 3 }); form(c, svg('M30 30L4 22L14 36L2 40L18 48L8 54L30 56Z'), '#dfe8f8', { d: 3 }); },
  area: (c) => { for (const [r, col] of [[42, '#1c5fd8'], [28, '#4db8ff'], [14, '#e0f6ff']] as [number, string][]) form(c, ell(50, 50, r), col, { d: 4 }); form(c, star(50, 50, 4, 14, 5), '#ffc63a', { d: 1, lw: 2 }); },
  haste: (c) => { for (const x of [18, 42, 66]) form(c, poly(x - 8, 20, x + 8, 20, x + 26, 50, x + 8, 80, x - 8, 80, x + 10, 50), x > 50 ? '#ffe14d' : x > 30 ? '#ffb52e' : '#ff7a2e', { d: 3 }); },
  cooldown: (c) => { form(c, svg('M24 12L76 12L70 26Q66 42 56 50Q66 58 70 74L76 88L24 88L30 74Q34 58 44 50Q34 42 30 26Z'), '#9fe4ff', { d: 4 }); form(c, poly(36, 32, 64, 32, 50, 48), '#ffc63a', { lw: 0, d: 2 }); form(c, svg('M32 82Q50 58 68 82Z'), '#ffc63a', { lw: 0, d: 2 }); form(c, rr(18, 6, 64, 11, 4), '#7a35d6', { d: 2 }); form(c, rr(18, 83, 64, 11, 4), '#7a35d6', { d: 2 }); },
  armor: (c) => { form(c, svg('M14 24Q32 26 38 14L62 14Q68 26 86 24L80 58Q72 82 50 92Q28 82 20 58Z'), '#aebbd6', { y: [14, 92], metal: true, d: 6 }); core(c, 50, 50, 12, '#5dffb0'); },
  multishot: (c) => { for (const r of [-0.6, 0, 0.6]) at(c, 20, 50, r, () => { form(c, poly(8, -4, 44, -4, 44, -14, 68, 0, 44, 14, 44, 4, 8, 4), r ? '#4dc8ff' : '#ffe14d', { d: 3 }); }); core(c, 18, 50, 11, '#5dffb0'); },
  crit: (c) => { form(c, star(50, 50, 8, 46, 24, 0.2), '#ff3d5e', { d: 4 }); form(c, star(50, 50, 8, 30, 15, 0.5), '#ffe14d', { d: 3 }); form(c, svg('M44 26L56 26L53 56L47 56Z'), '#fff', { d: 1, lw: 2.5 }); form(c, ell(50, 67, 6), '#fff', { d: 1, lw: 2.5 }); },
  critdmg: (c) => { form(c, svg('M22 40Q20 12 50 12Q80 12 78 40Q78 54 68 60L66 78L34 78L32 60Q22 54 22 40Z'), '#fff3e0', { d: 5 }); c.fillStyle = '#d8362e'; c.fill(ell(38, 42, 9, 10)); c.fill(ell(62, 42, 9, 10)); for (const x of [42, 50, 58]) seg(c, INK, 3, x, 66, x, 78); seg(c, '#ff3d5e', 8, 14, 90, 86, 90); },
  power: (c) => { glow(c, 50, 50, 50, '#a45cff', 0.6); form(c, svg('M18 20L46 28L50 24L54 28L82 20L82 78L54 86L50 82L46 86L18 78Z'), '#5a2ab0', { d: 4 }); form(c, svg('M24 28L46 34L46 78L24 72Z'), '#fff3d8', { d: 3, lw: 2.5 }); form(c, svg('M76 28L54 34L54 78L76 72Z'), '#fff3d8', { d: 3, lw: 2.5 }); form(c, star(50, 46, 4, 24, 7), '#ffc63a', { d: 2 }); },
  heal: (c) => { fx('heart', 1.9, 50, 52)(c); form(c, svg('M45 38L55 38L55 47L64 47L64 57L55 57L55 66L45 66L45 57L36 57L36 47L45 47Z'), '#fff', { d: 2, lw: 2.5 }); },
  vitality: (c) => { fx('heart', 1.9, 50, 54)(c); arrowUp(c, '#ffe14d', 50, 48, 0.6); },
  regen: (c) => { form(c, svg('M50 90Q16 74 18 40Q22 14 52 10Q84 24 82 54Q78 80 50 90Z'), '#3dc96a', { y: [10, 90], d: 6 }); seg(c, '#c9ffd8', 4, 50, 84, 50, 34); seg(c, '#c9ffd8', 4, 50, 62, 66, 46); seg(c, '#c9ffd8', 4, 50, 56, 36, 42); },
  elemental: (c) => { at(c, 32, 36, 0, () => fire(c), 0.55); at(c, 0, 0, 0, () => fire(c), 0.62); bolt(c, 72, 34, 0.72, '#ffe14d'); core(c, 44, 78, 11, '#ff4fc8'); core(c, 78, 76, 9, '#4de0e0'); },
  magnetc: fx('magnet', 2, 50, 50), greed: (c) => { fx('coin', 1.5, 36, 62)(c); fx('coin', 1.5, 66, 66)(c); fx('coin', 1.7, 52, 36)(c); },
  wisdom: (c) => { fx('gem2', 1.3, 34, 56)(c); fx('gem1', 1.5, 70, 64)(c); arrowUp(c, '#ffe14d', 58, 34, 0.55); },
  knock: (c) => { form(c, rr(10, 28, 34, 44, 10), '#ffb52e', { d: 5 }); for (const x of [58, 74, 88]) line(c, svg(`M${x - 8} ${50 - (x - 40) * 0.8}Q${x + 6} 50 ${x - 8} ${50 + (x - 40) * 0.8}`), '#fff', 6); },
  revive: (c) => { glow(c, 50, 50, 50, '#ffe14d', 0.7); form(c, svg('M46 56Q14 60 6 22Q26 34 44 40ZM54 56Q86 60 94 22Q74 34 56 40Z'), '#ff7a2e', { d: 4 }); form(c, blob(38, 30, 50, 12, 62, 30, 60, 66, 50, 92, 40, 66), '#ffc63a', { d: 4 }); eye(c, 50, 32, 6, 5, '#ff3d5e', 0); },
  coin: fx('coin', 2.7), dash: (c) => { for (const y of [28, 50, 72]) seg(c, 'rgba(255,255,255,.75)', 6, 6, y, 26 + (y === 50 ? 0 : 8), y); form(c, svg('M30 22L62 22L94 50L62 78L30 78L56 50Z'), '#5dffb0', { d: 4 }); },
  ult: (c) => { glow(c, 50, 50, 50, '#ffe14d', 0.6); form(c, poly(14, 78, 8, 30, 30, 48, 50, 14, 70, 48, 92, 30, 86, 78), '#ffc63a', { y: [14, 78], d: 5 }); core(c, 50, 60, 9, '#5dffb0'); core(c, 26, 64, 5, '#ff4668', 2); core(c, 74, 64, 5, '#4db8ff', 2); },
  reactorgear: (c) => { form(c, star(50, 50, 9, 44, 33), '#aebbd6', { y: [6, 94], metal: true, d: 5 }); form(c, ell(50, 50, 19), '#54628e', { d: 4 }); core(c, 50, 50, 11, '#5dffb0'); },
  lock: (c) => { line(c, svg('M32 48L32 32Q32 14 50 14Q68 14 68 32L68 48'), INK, 16); line(c, svg('M32 48L32 32Q32 14 50 14Q68 14 68 32L68 48'), '#aebbd6', 9); form(c, rr(20, 44, 60, 44, 8), '#ffc63a', { y: [44, 88], d: 5 }); c.fillStyle = INK; c.fill(ell(50, 62, 7)); c.fillRect(47, 64, 6, 13); },
  trophy: (c) => { line(c, svg('M28 26Q8 26 14 44Q18 56 34 56M72 26Q92 26 86 44Q82 56 66 56'), INK, 12); line(c, svg('M28 26Q8 26 14 44Q18 56 34 56M72 26Q92 26 86 44Q82 56 66 56'), '#ffb52e', 6); form(c, svg('M26 14L74 14Q74 58 56 66L56 76L70 88L30 88L44 76L44 66Q26 58 26 14Z'), '#ffc63a', { y: [14, 88], d: 5 }); form(c, star(50, 36, 5, 15, 7, -Math.PI / 2), '#fff', { d: 2, lw: 2.5 }); },
  boss: (c) => { form(c, svg('M22 40Q2 34 6 8Q20 24 38 22ZM78 40Q98 34 94 8Q80 24 62 22Z'), '#f2e6cc', { d: 3 }); form(c, svg('M20 46Q20 18 50 18Q80 18 80 46Q80 62 68 68L66 86L34 86L32 68Q20 62 20 46Z'), '#d8362e', { y: [18, 86], d: 5 }); eye(c, 37, 48, 11, 8, '#ffe14d', 0.35); eye(c, 63, 48, 11, 8, '#ffe14d', -0.35); form(c, poly(36, 70, 64, 70, 60, 84, 55, 76, 50, 84, 45, 76, 40, 84), '#fff', { d: 1, lw: 2.5 }); },
  survival: (c) => MISC_ICON.damage(c), campaign: (c) => { form(c, poly(12, 24, 36, 14, 64, 26, 88, 16, 88, 76, 64, 86, 36, 74, 12, 84), '#e8cf8a', { d: 5 }); seg(c, '#a8713a', 3, 36, 16, 36, 74); seg(c, '#a8713a', 3, 64, 28, 64, 84); c.setLineDash([7, 8]); seg(c, '#d8362e', 5, 22, 68, 40, 50, 56, 56, 76, 34); c.setLineDash([]); fx('crownmark', 0.7, 76, 30)(c); },
  bossrush: (c) => MISC_ICON.boss(c), endless: (c) => { const p = svg('M50 50Q34 26 20 34Q6 50 20 66Q34 74 50 50Q66 26 80 34Q94 50 80 66Q66 74 50 50Z'); line(c, p, INK, 20); line(c, p, '#a45cff', 13); line(c, p, '#e0c8ff', 4); }, timeattack: (c) => POWER_ICON.time(c),
  reroll: (c) => { for (const r of [0, Math.PI]) at(c, 50, 50, r, () => { line(c, svg('M-30 6Q-30 -26 6 -28'), INK, 16); line(c, svg('M-30 6Q-30 -26 6 -28'), '#4db8ff', 9); form(c, poly(4, -44, 30, -28, 4, -12), '#4db8ff', { d: 2 }); }); },
  evolve: (c) => { glow(c, 50, 50, 50, '#ff3d5e', 0.7); form(c, star(50, 50, 6, 44, 24), '#ff3d5e', { d: 4 }); arrowUp(c, '#ffe14d', 50, 50, 0.8); },
  daily: (c) => { form(c, rr(16, 20, 68, 66, 8), '#fff3d8', { d: 5 }); form(c, svg('M16 40L16 28Q16 20 24 20L76 20Q84 20 84 28L84 40Z'), '#d8362e', { d: 3 }); for (const x of [32, 68]) form(c, rr(x - 5, 10, 10, 20, 4), '#aebbd6', { d: 2 }); line(c, svg('M34 62L46 74L68 50'), '#12a566', 9); },
};

/** Icon on a forged octagonal plate. */
const urls = new Map<string, string>();
function render(key: string, size: number, draw: (c: Ctx) => void) {
  let u = urls.get(key);
  if (!u) { const [cv, c] = canvas(size, size); c.scale(size / 100, size / 100); draw(c); u = cv.toDataURL(); urls.set(key, u); }
  return u;
}
export function plate(c: Ctx, a: string, b: string) {
  const p = poly(28, 4, 72, 4, 96, 28, 96, 72, 72, 96, 28, 96, 4, 72, 4, 28);
  form(c, p, INK, { hi: 0, lo: 0, lw: 0 });
  const q = poly(30, 9, 70, 9, 91, 30, 91, 70, 70, 91, 30, 91, 9, 70, 9, 30), g = c.createLinearGradient(0, 8, 0, 92);
  g.addColorStop(0, shade(a, -0.1)); g.addColorStop(1, shade(b, -0.55)); c.fillStyle = g; c.fill(q); line(c, q, shade(a, 0.25), 3.5);
}
const mini = (c: Ctx, d: D, s = 0.74) => at(c, 50 - 50 * s, 50 - 50 * s, 0, () => d(c), s);
export const powerIcon = (id: PowerId, el: Element) => render('p' + id, 144, (c) => { plate(c, ELEMENT_COLOR[el], ELEMENT_COLOR[el]); mini(c, POWER_ICON[id]); });
export const fusionIcon = (id: string, a: Element, b: Element, A: PowerId, B: PowerId) => render('f' + id, 144, (c) => { plate(c, mix(ELEMENT_COLOR[a], '#ffffff', 0.1), ELEMENT_COLOR[b]); at(c, 8, 8, 0, () => POWER_ICON[A](c), 0.52); at(c, 40, 40, 0, () => POWER_ICON[B](c), 0.52); });
export const weaponIcon = (id: WeaponId, evo = false) => render('w' + id + evo, 144, (c) => { plate(c, evo ? '#ff3d5e' : '#4a68b8', evo ? '#ffb52e' : '#2a3a8a'); at(c, 48, 52, -0.35, () => WEAPON_ART[id](c, evo), 0.86); });
export const miscIcon = (id: string, col?: string) => render('m' + id + (col ?? ''), 144, (c) => { if (col) { plate(c, col, col); mini(c, MISC_ICON[id]); } else MISC_ICON[id](c); });
export const fxIcon = (id: string) => render('x' + id, 96, (c) => { const [w, h, d] = FX_ART[id]; const s = 92 / Math.max(w, h); at(c, 50, 50, 0, () => d(c), s); });
/** Passive ids double as glyph names. */
export const passiveIconId = (id: string) => id;
