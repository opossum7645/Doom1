import { Ctx, INK, TAU, at, blob, core, ell, eye, form, glow, line, poly, rr, seg, star, svg } from './pen';
import type { WeaponId } from '../data/types';
const S = Math.sin, C = Math.cos;
const W = '#ffffff';
const rad = (c: Ctx, r: number, stops: [number, number][]) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); for (const [p, a] of stops) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); };

/** name -> [width, height, draw]. Origin in the centre. Mostly white so they can be tinted. */
export const FX_ART: Record<string, [number, number, (c: Ctx) => void]> = {
  glow: [128, 128, (c) => rad(c, 64, [[0, 1], [0.25, 0.55], [0.6, 0.14], [1, 0]])],
  dot: [32, 32, (c) => rad(c, 16, [[0, 1], [0.5, 1], [0.7, 0.35], [1, 0]])],
  streak: [96, 20, (c) => { const g = c.createLinearGradient(-48, 0, 48, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.8, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,.2)'); c.fillStyle = g; c.fill(poly(-48, 0, 30, -7, 47, 0, 30, 7)); }],
  ring: [160, 160, (c) => { rad(c, 80, [[0, 0], [0.68, 0], [0.86, 0.55], [0.93, 1], [0.97, 0.5], [1, 0]]); }],
  star: [80, 80, (c) => { rad(c, 30, [[0, 0.9], [0.4, 0.3], [1, 0]]); c.fillStyle = W; c.fill(star(0, 0, 4, 39, 5)); }],
  smoke: [72, 72, (c) => { c.fillStyle = 'rgba(190,180,225,.9)'; for (const [x, y, r] of [[-12, 6, 17], [13, 7, 16], [0, -11, 19]]) c.fill(ell(x, y, r)); c.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y, r] of [[-14, 2, 13], [10, 3, 12], [-3, -14, 15]]) c.fill(ell(x, y, r)); }],
  shard: [28, 28, (c) => form(c, poly(-9, 8, -4, -11, 10, -3, 5, 10), W, { d: 3, lw: 2.5 })],
  flame: [48, 60, (c) => form(c, svg('M-15 26Q-26 4 -8 -12Q-6 -2 0 -2Q-4 -18 8 -28Q8 -12 16 -4Q24 14 13 26Z'), W, { y: [-28, 26], lw: 2.5, lo: 0.22 })],
  slash: [220, 220, (c) => { c.save(); c.beginPath(); c.arc(0, 0, 104, -1.15, 1.15); c.arc(-34, 0, 96, 0.98, -0.98, true); c.closePath(); const g = c.createRadialGradient(-10, 0, 50, 0, 0, 106); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(255,255,255,.75)'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fill(); c.restore(); }],
  bolt: [56, 26, (c) => { glow(c, 6, 0, 13, W, 0.5); form(c, svg('M-26 0Q0 -10 12 -9Q24 -7 24 0Q24 7 12 9Q0 10 -26 0Z'), W, { lw: 2.5, hi: 0, lo: 0.18 }); }],
  orb: [44, 44, (c) => { glow(c, 0, 0, 22, W, 0.55); c.fillStyle = INK; c.fill(ell(0, 0, 15)); c.fillStyle = '#d8d8d8'; c.fill(ell(0, 0, 12)); c.fillStyle = W; c.fill(ell(-1, -1, 7)); }],
  lance: [84, 26, (c) => { form(c, poly(-40, 0, -14, -7, 20, -10, 40, 0, 20, 10, -14, 7), W, { lw: 2.5, hi: 0, lo: 0.25 }); }],
  pellet: [30, 18, (c) => form(c, poly(-13, 0, 0, -6, 13, 0, 0, 6), W, { lw: 2.5, hi: 0, lo: 0.2 })],
  rocket: [64, 32, (c) => { form(c, poly(-20, -6, -30, -14, -24, 0, -30, 14, -20, 6), '#8a3cf0', { d: 2 }); form(c, svg('M-22 -8L8 -8Q26 -5 28 0Q26 5 8 8L-22 8Z'), '#e8ecff', { y: [-8, 8], metal: true, d: 2 }); form(c, svg('M8 -8Q26 -5 28 0Q26 5 8 8Z'), '#ff4f7a', { d: 2 }); core(c, -4, 0, 4, '#c77dff', 1.8); }],
  rune: [320, 320, (c) => { line(c, ell(0, 0, 152), W, 5); line(c, ell(0, 0, 136), 'rgba(255,255,255,.7)', 2.5); line(c, ell(0, 0, 84), 'rgba(255,255,255,.85)', 3); for (const r of [0, Math.PI / 6]) at(c, 0, 0, r, () => { line(c, poly(0, -134, 116, 67, -116, 67), 'rgba(255,255,255,.8)', 3); line(c, poly(0, 134, 116, -67, -116, -67), 'rgba(255,255,255,.8)', 3); }); for (let i = 0; i < 12; i++) at(c, 0, 0, (i * TAU) / 12, () => { line(c, poly(-6, -112, 0, -102, 6, -112, 0, -120), W, 2.5); seg(c, W, 3, -4, -146, 0, -140, 4, -146); }); }],
  rocketfire: [48, 60, (c) => form(c, svg('M-13 26Q-18 4 0 -28Q18 4 13 26Z'), W, { y: [-28, 26], lw: 0, lo: 0.2 })],
  bubble: [200, 200, (c) => { rad(c, 100, [[0, 0.04], [0.7, 0.1], [0.9, 0.5], [0.95, 0.95], [1, 0]]); for (let i = 0; i < 6; i++) at(c, 0, 0, (i * TAU) / 6, () => line(c, poly(0, -86, 26, -70, 26, -42, 0, -28, -26, -42, -26, -70), 'rgba(255,255,255,.35)', 2.5)); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(ell(-42, -56, 20, 9, -0.7)); }],
  hole: [220, 220, (c) => { rad(c, 110, [[0, 0], [0.3, 0], [0.4, 0.9], [0.55, 0.35], [1, 0]]); for (let k = 0; k < 4; k++) { c.save(); c.rotate((k * TAU) / 4); c.beginPath(); for (let i = 0; i < 22; i++) { const q = i * 0.13, d = 104 - i * 3; c.lineTo(C(q) * d, S(q) * d); } c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); c.restore(); } c.fillStyle = '#07031a'; c.fill(ell(0, 0, 40)); }],
  clock: [260, 260, (c) => { line(c, ell(0, 0, 122), W, 7); line(c, ell(0, 0, 108), 'rgba(255,255,255,.6)', 2.5); for (let i = 0; i < 12; i++) at(c, 0, 0, (i * TAU) / 12, () => seg(c, W, i % 3 ? 4 : 9, 0, -104, 0, i % 3 ? -92 : -82)); }],
  hand: [24, 200, (c) => { c.fillStyle = W; c.fill(poly(-6, 10, 0, -92, 6, 10)); }],
  fist: [190, 220, (c) => { for (const x of [-52, -18, 16, 50]) form(c, rr(x - 20, 10, 38, 66, 14), '#ffc63a', { y: [10, 76], d: 6, lw: 5 }); form(c, blob(-78, -60, -50, -100, 50, -100, 78, -60, 72, 40, -72, 40), '#ffb52e', { y: [-100, 40], d: 10, lw: 5 }); form(c, rr(-52, -108, 104, 50, 10), '#c9d6e6', { y: [-108, -58], metal: true, d: 6, lw: 5 }); form(c, rr(30, -30, 48, 64, 18), '#ffd564', { d: 6, lw: 5 }); core(c, -10, -14, 17, '#ffef8a', 4); }],
  dragonhead: [170, 120, (c) => { form(c, svg('M-60 24Q0 52 66 34L60 16L-10 6Z'), '#2a9e6a', { d: 5 }); form(c, blob(-74, -14, -40, -44, 10, -40, 60, -14, 74, 6, 56, 20, -10, 18, -60, 26), '#4dffae', { y: [-44, 24], d: 7, lw: 4 }); for (const k of [10, 28, 46]) form(c, poly(k - 6, 14, k, 32, k + 6, 14), W, { d: 1, lw: 2.5 }); form(c, svg('M-30 -34Q-64 -46 -80 -34Q-60 -58 -8 -40Z'), '#fff6c0', { d: 3 }); eye(c, 14, -12, 13, 9, '#fff06a', 0.3); glow(c, 0, 0, 60, '#4dffae', 0.25); }],
  dragonbody: [84, 84, (c) => { form(c, poly(-12, -26, 4, -41, 12, -22), '#fff6c0', { d: 2 }); form(c, ell(0, 0, 30), '#3fe89a', { y: [-30, 30], d: 7, lw: 4 }); form(c, ell(3, 8, 16, 13), '#c9ffe0', { d: 3, lw: 2.5 }); }],
  skull: [56, 60, (c) => { glow(c, 0, 0, 28, '#8dff8a', 0.5); form(c, svg('M-19 -6Q-20 -26 0 -26Q20 -26 19 -6Q18 4 11 8L10 18L-10 18L-11 8Q-18 4 -19 -6Z'), '#e8ffd8', { d: 4 }); c.fillStyle = '#1d6a4a'; c.fill(ell(-8, -6, 5, 6)); c.fill(ell(8, -6, 5, 6)); for (const x of [-4, 0, 4]) seg(c, INK, 1.8, x, 11, x, 17); }],
  meteor: [80, 80, (c) => { glow(c, 0, 0, 40, '#ff7a1e', 0.7); form(c, blob(-26, -8, -10, -28, 16, -24, 28, 2, 14, 26, -14, 24), '#8a3a4a', { d: 6, lw: 4 }); for (const [x, y, r] of [[-8, -6, 6], [8, 8, 7], [10, -10, 4]]) { c.fillStyle = '#ffb02e'; c.fill(ell(x, y, r)); } }],
  gem1: [28, 32, (c) => gem(c, 9, 12, '#3df0a0')], gem2: [34, 40, (c) => gem(c, 12, 16, '#4db8ff')], gem3: [44, 52, (c) => gem(c, 16, 21, '#ff5ad8')],
  coin: [36, 36, (c) => { form(c, ell(0, 0, 14), '#ffc63a', { y: [-14, 14], d: 3 }); line(c, ell(0, 0, 9), '#b87a1a', 2); form(c, poly(-6, 5, -7, -4, -2, 0, 1, -7, 4, 0, 8, -4, 7, 5), '#fff0a8', { lw: 1.6, d: 1 }); }],
  heart: [48, 46, (c) => { glow(c, 0, 0, 24, '#ff4f7a', 0.5); form(c, svg('M0 16Q-22 2 -18 -9Q-12 -20 0 -9Q12 -20 18 -9Q22 2 0 16Z'), '#ff4068', { y: [-16, 16], d: 4 }); }],
  magnet: [48, 48, (c) => { glow(c, 0, 0, 24, '#4db8ff', 0.5); form(c, svg('M-16 -14L-6 -14L-6 2Q-6 8 0 8Q6 8 6 2L6 -14L16 -14L16 3Q15 18 0 18Q-15 18 -16 3Z'), '#ff4a5a', { d: 3 }); form(c, rr(-16, -16, 10, 9, 1), '#e8f0ff', { d: 1, lw: 2.5 }); form(c, rr(6, -16, 10, 9, 1), '#e8f0ff', { d: 1, lw: 2.5 }); }],
  bomb: [50, 52, (c) => { glow(c, 0, 4, 24, '#ffb02e', 0.6); form(c, ell(0, 5, 16), '#3b3f78', { d: 5 }); form(c, rr(-5, -15, 10, 7, 2), '#aebbd6', { d: 1, lw: 2.5 }); seg(c, '#e8d9b5', 3, 0, -15, 4, -21, 10, -20); core(c, 12, -20, 4, '#ffb02e', 0); line(c, star(0, 5, 4, 9, 3), '#ffb02e', 3); }],
  chest: [96, 88, (c) => { glow(c, 0, 0, 46, '#ffe14d', 0.6); form(c, rr(-34, -6, 68, 38, 6), '#12a566', { y: [-6, 32], d: 6 }); form(c, svg('M-36 -4Q-36 -34 0 -34Q36 -34 36 -4Z'), '#1fc47c', { y: [-34, -4], d: 6 }); form(c, rr(-38, -8, 76, 10, 3), '#ffc63a', { d: 3 }); for (const x of [-26, 18]) form(c, rr(x, -32, 9, 62, 2), '#ffc63a', { d: 2, lw: 2.5 }); form(c, poly(-9, -12, 9, -12, 11, 6, 0, 14, -11, 6), '#c9d6e6', { d: 2 }); core(c, 0, -2, 4.5, '#5dffb0', 2); }],
  powerorb: [120, 120, (c) => { rad(c, 60, [[0, 1], [0.3, 0.7], [0.5, 0.25], [1, 0]]); line(c, ell(0, 0, 34), W, 4); for (let i = 0; i < 6; i++) at(c, 0, 0, (i * TAU) / 6, () => { c.fillStyle = W; c.fill(poly(-4, -34, 0, -54, 4, -34)); }); }],
  crownmark: [48, 34, (c) => form(c, poly(-19, 13, -21, -9, -9, 0, 0, -14, 9, 0, 21, -9, 19, 13), '#ffc63a', { y: [-14, 13], d: 3 })],
  arrow: [48, 48, (c) => form(c, poly(-14, -16, 20, 0, -14, 16, -6, 0), W, { d: 3 })],
  spike: [40, 60, (c) => form(c, poly(-14, 28, 0, -28, 14, 28), W, { y: [-28, 28], d: 5 })],
  px: [8, 8, (c) => { c.fillStyle = W; c.fillRect(-4, -4, 8, 8); }],
};
function gem(c: Ctx, w: number, h: number, col: string) { glow(c, 0, 0, h * 1.3, col, 0.5); form(c, poly(0, -h, w, -h * 0.3, w * 0.8, h * 0.45, 0, h, -w * 0.8, h * 0.45, -w, -h * 0.3), col, { y: [-h, h], d: 3, lw: 2.5 }); seg(c, 'rgba(255,255,255,.8)', 2, -w * 0.45, -h * 0.35, 0, -h * 0.7); }

/** Six frame comic explosion in greys, tinted at runtime. */
export function drawBoom(c: Ctx, f: number) {
  const k = f / 5, r = 22 + 40 * Math.sqrt(k), a = 1 - k * 0.15;
  c.globalAlpha = a;
  if (f < 3) { c.fillStyle = INK; c.fill(star(0, 0, 9, r + 7, r * 0.72 + 5, f)); c.fillStyle = '#c8c8c8'; c.fill(star(0, 0, 9, r + 2, r * 0.72, f)); c.fillStyle = '#ffffff'; c.fill(star(0, 0, 9, r * 0.72, r * 0.5, f + 0.2)); }
  else for (let i = 0; i < 8; i++) { const q = (i * TAU) / 8 + 0.3, s = 17 * (1 - (k - 0.5) * 1.7) + (i % 3) * 2; if (s < 1) continue; const x = C(q) * r * 0.82, y = S(q) * r * 0.82; c.fillStyle = INK; c.fill(ell(x, y, s + 3)); c.fillStyle = f > 4 ? '#9a9aa8' : '#c8c8c8'; c.fill(ell(x, y, s)); c.fillStyle = '#fff'; c.fill(ell(x - s * 0.25, y - s * 0.3, s * 0.5)); }
  c.globalAlpha = 1;
}

/** Floating relic weapons, pointing right, ~90x60. */
export const WEAPON_ART: Record<WeaponId, (c: Ctx, evo?: boolean) => void> = {
  blaster(c, e) { const G = e ? '#ffe14d' : '#5dffb0'; form(c, poly(-26, 2, -10, 2, -14, 24, -26, 24), '#0c7a50', { d: 3 }); form(c, svg('M-32 -14L14 -14L34 -8L34 6L10 8L-32 8Z'), '#c9d6e6', { y: [-14, 8], metal: true, d: 3 }); form(c, poly(-20, -14, -10, -24, 10, -22, 14, -14), '#12a566', { d: 2 }); core(c, -4, -4, 8, G); form(c, poly(30, -12, 42, -6, 42, 4, 30, 10), '#ffc63a', { d: 2 }); },
  repeater(c, e) { const G = e ? '#ff5ad8' : '#4dc8ff'; for (const y of [-10, 0, 10]) form(c, rr(-4, y - 4, 44, 8, 3), '#aebbd6', { y: [y - 4, y + 4], metal: true, d: 1.5, lw: 2.5 }); form(c, ell(-14, 0, 20, 19), '#2468e8', { d: 5 }); form(c, rr(18, -16, 9, 32, 3), '#ffc63a', { d: 2 }); core(c, -14, 0, 9, G); },
  gauntlets(c, e) { const G = e ? '#c77dff' : '#ffe14d'; form(c, rr(-36, -15, 28, 30, 5), '#c9d6e6', { y: [-15, 15], metal: true, d: 3 }); form(c, blob(-12, -20, 10, -22, 30, -14, 32, 12, 10, 20, -12, 18), '#e08a1e', { d: 5 }); for (const y of [-11, -1, 9]) form(c, ell(26, y, 8, 6), '#ffc63a', { d: 2, lw: 2.5 }); form(c, poly(4, -13, -6, 2, 2, 2, -2, 14, 14, -3, 5, -3, 10, -13), G, { d: 1, lw: 2 }); glow(c, 26, 0, 26, G, 0.5); },
  cannon(c, e) { const G = e ? '#ff4668' : '#ffcf4a'; form(c, svg('M-38 -16L-8 -20L20 -14L42 -20L42 20L20 14L-8 20L-38 16Z'), '#7a35d6', { y: [-20, 20], d: 4 }); form(c, rr(-10, -22, 12, 44, 3), '#ffc63a', { d: 3 }); form(c, poly(38, -23, 48, -18, 48, 18, 38, 23), '#ffc63a', { d: 2 }); core(c, 18, 0, 9, G); form(c, poly(-30, -16, -34, -30, -26, -23, -20, -34, -14, -23, -6, -30, -10, -18), '#ffc63a', { d: 2, lw: 2.5 }); },
  shotgun(c, e) { const G = e ? '#ffe14d' : '#5fd8ff'; form(c, poly(-40, -4, -14, -8, -14, 10, -38, 18), '#8a4a2a', { d: 3 }); for (const y of [-9, 4]) form(c, rr(-16, y - 6, 56, 12, 3), '#8a97b8', { y: [y - 6, y + 6], metal: true, d: 2 }); form(c, rr(2, 4, 24, 12, 4), '#d8362e', { d: 2 }); form(c, rr(-20, -14, 12, 26, 3), '#ffc63a', { d: 2 }); core(c, 40, -9, 4, G, 2); core(c, 40, 4, 4, G, 2); },
  rockets(c, e) { form(c, rr(-36, -20, 60, 40, 8), '#5a2ab0', { y: [-20, 20], d: 5 }); for (const y of [-9, 9]) for (const x of [24, 24]) { form(c, ell(x, y, 8), '#1c1548', { hi: 0, lw: 2.5 }); form(c, ell(x + 2, y, 5), e ? '#ffe14d' : '#ff4f7a', { lw: 0, d: 1 }); } form(c, rr(-26, -26, 36, 9, 3), '#ffc63a', { d: 2 }); core(c, -14, 2, 8, '#c77dff'); },
  blade(c, e) { const G = e ? '#ff4668' : '#a45cff'; glow(c, 14, 0, 44, G, 0.5); form(c, svg('M-10 -8Q20 -24 48 -2Q20 12 -10 8Z'), G, { d: 4 }); seg(c, '#fff', 2.5, -4, -2, 38, -3); form(c, svg('M-16 -20Q-6 -10 -6 0Q-6 10 -16 20L-18 6L-18 -6Z'), '#ffc63a', { d: 2 }); form(c, rr(-38, -5, 22, 10, 4), '#33276b', { d: 2 }); core(c, -13, 0, 5, G, 2); },
  reactor(c, e) { const G = e ? '#ff4668' : '#ff9a2e'; form(c, star(0, 0, 8, 32, 24), '#54628e', { d: 4 }); form(c, ell(0, 0, 22), '#c9d6e6', { y: [-22, 22], metal: true, d: 4 }); core(c, 0, 0, 14, G); for (let i = 0; i < 3; i++) at(c, 0, 0, (i * TAU) / 3, () => form(c, poly(-5, -13, 0, -24, 5, -13), '#ffc63a', { d: 1, lw: 2 })); },
};
