import { Ctx, INK, TAU, at, blob, core, ell, eye, form, glow, limb, line, poly, rr, seg, shade, shadow, star, svg } from './pen';
import type { BossId } from '../data/types';
const S = Math.sin, C = Math.cos;
/** w loop phase, a attack pose 0..1, r rage (phase two) */
type Draw = (c: Ctx, w: number, a: number, r: boolean) => void;

const flame = (c: Ctx, x: number, y: number, s: number, w: number, col: string) => {
  const k = S(w) * 5;
  form(c, svg(`M${x - s * 0.5} ${y}Q${x - s * 0.75} ${y - s * 0.7} ${x - s * 0.2 + k * 0.5} ${y - s * 1.1}Q${x - s * 0.1} ${y - s * 0.8} ${x + k} ${y - s * 1.6}Q${x + s * 0.2} ${y - s} ${x + s * 0.45} ${y - s * 1.15 + k}Q${x + s * 0.75} ${y - s * 0.4} ${x + s * 0.5} ${y}Z`), col, { y: [y - s * 1.6, y], d: 3 });
};
const crystal = (c: Ctx, x: number, y: number, r: number, h: number, wd: number, col: string) => at(c, x, y, r, () => {
  form(c, poly(-wd, 0, -wd * 0.8, -h * 0.7, 0, -h, wd * 0.8, -h * 0.65, wd, 0), col, { y: [-h, 0], d: 3 });
  seg(c, 'rgba(255,255,255,.75)', 2.5, -wd * 0.2, -h * 0.88, -wd * 0.3, -h * 0.1);
});

export const BOSS_ART: Record<BossId, Draw> = {
  // locomotive ogre
  behemoth(c, w, a, r) {
    const hot = r ? '#ff3d1e' : '#ff9a2a', M = r ? '#8a6a86' : '#7d8fb8', b = S(w) * 3;
    shadow(c, 84);
    for (const x of [-34, 34]) { form(c, limb(x, -56, x, -26, 22, 20), shade(M, -0.25), { y: [-80, 0], metal: true, d: 5 }); form(c, svg(`M${x - 32} 0L${x - 26} -26L${x + 24} -26L${x + 34} 0Z`), '#3b4675', { d: 5 }); for (const k of [-16, 0, 16]) form(c, poly(x + k - 6, 0, x + k, -14, x + k + 6, 0), '#ffc23d', { d: 1.5, lw: 2 }); }
    c.save(); c.translate(0, b);
    for (const x of [-46, -22]) { form(c, rr(x - 10, -206, 20, 60, 4), '#4d5a88', { y: [-206, -150], d: 4 }); form(c, rr(x - 13, -214, 26, 12, 4), '#ffc23d', { d: 2 }); c.fillStyle = `rgba(230,235,255,.75)`; c.fill(ell(x + S(w + x) * 6, -226 - C(w) * 5, 12)); c.fill(ell(x + 10 + S(w + x) * 8, -238, 9)); }
    form(c, limb(72, -132, 98, -76 - a * 90, 24, 28), shade(M, -0.12), { y: [-160, -40], metal: true, d: 7 });
    form(c, blob(-86, -120, -60, -172, 0, -182, 64, -172, 88, -120, 62, -50, -58, -50), M, { y: [-182, -44], metal: true, d: 12, lw: 4 });
    form(c, ell(4, -92, 38, 36), '#3b4675', { d: 5, lw: 4 }); form(c, ell(4, -92, 28, 27), '#2a1230', { hi: 0 });
    glow(c, 4, -92, 70, hot, 0.7); flame(c, 4, -70, 24, w * 2, hot); flame(c, 2, -70, 13, w * 2 + 1, '#ffe88a');
    for (const k of [-18, -6, 6, 18]) seg(c, INK, 4.5, 4 + k, -92 - Math.sqrt(729 - k * k), 4 + k, -92 + Math.sqrt(729 - k * k));
    for (let i = 0; i < 8; i++) { const q = (i * TAU) / 8; form(c, ell(4 + C(q) * 33, -92 + S(q) * 32, 3.6), '#ffc23d', { lw: 1.8, d: 1 }); }
    form(c, svg('M-30 -160Q-34 -204 10 -206Q52 -204 50 -160L40 -138L-20 -138Z'), shade(M, 0.1), { y: [-206, -136], metal: true, d: 6, lw: 4 });
    c.fillStyle = INK; c.fill(rr(-18, -178, 62, 17, 6)); eye(c, 0, -170, 11, 7, hot, 0.25); eye(c, 30, -170, 10, 7, hot, -0.25);
    form(c, svg('M-24 -152L46 -152L38 -132L30 -142L20 -130L10 -142L0 -130L-10 -142L-18 -132Z'), '#ffc23d', { d: 3 });
    form(c, svg('M-24 -192Q-74 -190 -84 -236Q-44 -230 -6 -206Z'), '#efe2c2', { d: 5 }); form(c, svg('M40 -194Q86 -192 98 -236Q58 -230 22 -206Z'), '#efe2c2', { d: 5 });
    form(c, limb(-74, -130, -94 + a * 16, -70 - a * 100, 27, 30), M, { y: [-160, -30], metal: true, d: 8, lw: 4 });
    for (const [x, y] of [[-96 + a * 18, -60 - a * 104], [102, -66 - a * 94]]) { form(c, blob(x - 34, y - 26, x, y - 36, x + 34, y - 26, x + 34, y + 24, x, y + 34, x - 34, y + 24), '#54649a', { d: 8, lw: 4 }); for (const k of [-18, 0, 18]) form(c, poly(x + k - 8, y - 26, x + k, y - 46, x + k + 8, y - 26), '#ffc23d', { d: 2 }); }
    form(c, svg('M-104 -132Q-96 -176 -54 -172L-46 -140Q-72 -118 -104 -132Z'), '#4d5a88', { d: 5, lw: 4 }); form(c, svg('M56 -172Q98 -174 106 -132Q76 -118 50 -140Z'), '#4d5a88', { d: 5, lw: 4 });
    c.restore();
  },
  // empress of fire, floating gown of flame
  ember(c, w, a, r) {
    const F = r ? '#ff2e6e' : '#ff5a24', G = '#ffc53d', b = S(w) * 6 - 14;
    shadow(c, 56, 0, 0.26);
    c.save(); c.translate(0, b);
    glow(c, 0, -110, 130, F, 0.45);
    for (let i = 0; i < 7; i++) { const q = -0.95 + i * 0.317; at(c, 0, -130, q, () => flame(c, 0, -54, i % 2 ? 26 : 36, w + i, i % 2 ? '#ffb02e' : F)); }
    form(c, blob(-20, -96, 20, -96, 46, -40, 66 + S(w) * 6, 4, 40, -6, 24 + S(w + 1) * 5, 14, 6, -4, -14 + S(w + 2) * 5, 14, -34, -6, -66 + S(w + 3) * 6, 6, -46, -40), F, { y: [-100, 10], d: 9, lw: 4 });
    form(c, blob(-10, -92, 12, -92, 24, -40, 30, -4, 8, 0, -4, -8, -20, 0, -18, -40), '#ffb02e', { y: [-96, 4], d: 5 });
    form(c, limb(26, -128, 50 + a * 6, -112 - a * 44, 8, 7), '#ffd2a8', { d: 3 }); form(c, limb(-26, -128, -50 - a * 6, -112 - a * 44, 8, 7), '#ffd2a8', { d: 3 });
    for (const s of [-1, 1]) { const x = s * (54 + a * 6), y = -118 - a * 46; glow(c, x, y - 12, 44, '#ffb02e', 0.8); flame(c, x, y + 6, 20 + a * 8, w * 2 + s, '#ffb02e'); }
    form(c, svg('M-32 -138Q0 -152 32 -138L20 -88Q0 -80 -20 -88Z'), '#7d1238', { y: [-146, -84], d: 6 });
    form(c, svg('M-24 -136L0 -122L24 -136L14 -98L0 -88L-14 -98Z'), G, { y: [-140, -88], metal: true, d: 3 }); core(c, 0, -116, 8, '#ff4a2a');
    form(c, svg('M-58 -128Q-52 -158 -22 -146L-26 -128Q-40 -118 -58 -128Z'), G, { y: [-154, -120], metal: true, d: 3 }); form(c, svg('M58 -128Q52 -158 22 -146L26 -128Q40 -118 58 -128Z'), G, { y: [-154, -120], metal: true, d: 3 });
    form(c, svg('M-24 -180Q-24 -206 2 -206Q28 -206 27 -180Q26 -156 3 -148Q-20 -156 -24 -180Z'), '#ffd9b0', { d: 5 });
    form(c, svg('M-30 -168Q-38 -212 2 -214Q42 -212 34 -166Q26 -190 6 -196Q-18 -192 -30 -168Z'), F, { d: 4 });
    eye(c, -8, -178, 9, 7, '#ff7a1e', 0.3); eye(c, 16, -178, 8, 7, '#ff7a1e', -0.3);
    seg(c, '#a3183a', 4, -3, -160, 5, -158, 13, -161);
    form(c, poly(-30, -200, -42, -240, -20, -222, -10, -252, 2, -226, 16, -254, 24, -222, 46, -240, 34, -200, 2, -206), G, { y: [-250, -200], metal: true, d: 4 }); core(c, 2, -214, 6, '#ff2e6e');
    c.restore();
  },
  // storm lion-crab lord with giant claw
  thunderclaw(c, w, a, r) {
    const B = r ? '#6a35e8' : '#2468e8', Y = '#ffe14d', b = -Math.abs(S(w)) * 4;
    shadow(c, 70);
    for (const [x, p] of [[-28, 0], [30, Math.PI]]) { form(c, limb(x, -60, x + S(w + p) * 6 + 4, -18, 18, 14), shade(B, -0.3), { d: 5 }); form(c, svg(`M${x - 22} 0Q${x - 18} -22 ${x + 4} -22Q${x + 28} -18 ${x + 32} 0Z`), '#ffc23d', { d: 4 }); }
    c.save(); c.translate(0, b);
    glow(c, 0, -120, 130, '#4db8ff', 0.3 + a * 0.3);
    for (const [x, q] of [[-54, -0.6], [-34, -0.25], [40, 0.3], [58, 0.65]]) at(c, x, -150, q, () => form(c, poly(-9, 10, -13, -34, 2, -30, -4, -72, 16, -20, 4, -22, 12, 10), Y, { d: 3 }));
    form(c, limb(54, -124, 74, -84 - a * 40, 18, 17), B, { d: 5 }); form(c, ell(78, -78 - a * 44, 20), shade(B, 0.2), { d: 5 }); for (const k of [-0.5, 0, 0.5]) at(c, 78, -78 - a * 44, 1.4 + k - a, () => form(c, poly(-6, -14, 0, -44, 6, -14), '#fff2c0', { d: 2 }));
    form(c, blob(-62, -128, -36, -160, 38, -160, 64, -126, 42, -50, -40, -50), B, { y: [-164, -46], d: 11, lw: 4 });
    form(c, svg('M-40 -140Q0 -156 42 -140L30 -78L0 -58L-28 -78Z'), '#ffc23d', { y: [-150, -58], metal: true, d: 6 });
    form(c, poly(8, -132, -16, -98, 0, -98, -8, -70, 22, -108, 5, -108, 16, -132), '#fff', { d: 2, ink: '#1c3fa8' }); glow(c, 2, -100, 50, '#6fd0ff', 0.7);
    for (let i = 0; i < 9; i++) { const q = -Math.PI * 1.08 + (i * Math.PI * 1.16) / 8; at(c, 4 + C(q) * 34, -176 + S(q) * 32, q + Math.PI / 2, () => form(c, poly(-14, 10, 0, -30 - S(w + i) * 5, 14, 10), i % 2 ? Y : '#ff9d2e', { d: 3 })); }
    form(c, blob(-34, -190, 4, -212, 42, -188, 40, -156, 6, -134, -28, -156), shade(B, 0.22), { y: [-208, -134], d: 7, lw: 4 });
    eye(c, -8, -178, 12, 9, Y, 0.35); eye(c, 24, -178, 10, 9, Y, -0.35);
    form(c, ell(10, -160, 15, 10), '#dfeaff', { d: 3 }); form(c, svg('M4 -168L18 -168L11 -160Z'), INK, { hi: 0, lo: 0, lw: 1 });
    c.fillStyle = INK; c.fill(svg('M-8 -152Q10 -146 28 -152Q22 -138 10 -138Q-2 -140 -8 -152Z')); for (const k of [-3, 20]) { c.fillStyle = '#fff'; c.fill(poly(k, -151, k + 6, -150, k + 3, -140)); }
    at(c, -62, -128, -a * 0.9, () => {
      form(c, limb(0, 0, -26, 40, 20, 18), B, { d: 6 });
      at(c, -34, 54, 0.25, () => { form(c, svg('M-26 -22Q-56 20 -30 66Q-20 92 4 96Q-10 60 2 30Z'), '#ff9d2e', { y: [-22, 96], d: 7, lw: 4 }); form(c, svg(`M22 -20Q56 ${14 - a * 10} ${40 + a * 8} 60Q34 84 14 92Q18 58 2 30Z`), '#ffc23d', { y: [-22, 92], d: 6, lw: 4 }); form(c, ell(-2, -10, 28, 24), B, { d: 6 }); core(c, -2, -10, 9, Y); });
    });
    c.restore();
  },
  // floating stone giant around a black hole
  colossus(c, w, a, r) {
    const R = r ? '#7a2fa0' : '#4a3f9a', G = r ? '#ff4fd8' : '#a45cff';
    shadow(c, 80, 0, 0.28);
    const f = (k: number) => S(w + k) * 5;
    glow(c, 0, -110, 150, G, 0.35);
    const rock = (x: number, y: number, s: number, q: number, col = R) => at(c, x, y, q, () => { form(c, poly(-s, -s * 0.5, -s * 0.4, -s, s * 0.5, -s * 0.9, s, -s * 0.2, s * 0.8, s * 0.7, 0, s, -s * 0.8, s * 0.6), col, { y: [-s, s], d: s * 0.16 + 1, lw: 4 }); seg(c, G, 2.5, -s * 0.4, -s * 0.3, 0, 0, -s * 0.15, s * 0.5); });
    rock(-36, -26 + f(0), 24, 0.2, shade(R, -0.15)); rock(38, -26 + f(2), 24, -0.3, shade(R, -0.15)); rock(-30, -56 + f(1), 17, 0.8); rock(32, -56 + f(3), 17, 0.4);
    rock(88, -146 + f(2) - a * 10, 26, 0.5); rock(106, -98 + f(3) - a * 50, 32, 0.1);
    form(c, blob(-62, -152, -30, -186, 30, -186, 64, -150, 52, -80, 0, -58, -50, -80), R, { y: [-188, -60], d: 11, lw: 4 });
    c.fillStyle = '#05020f'; c.fill(ell(0, -122, 36)); line(c, ell(0, -122, 36), INK, 5);
    for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -122); c.rotate(w + i * 2.1); c.beginPath(); for (let k = 0; k < 24; k++) { const q = k * 0.17, d = 34 - k * 1.25; c.lineTo(C(q) * d, S(q) * d); } c.strokeStyle = i ? G : '#fff'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); c.restore(); }
    line(c, ell(0, -122, 38 + a * 5), G, 4); glow(c, 0, -122, 70, G, 0.7);
    rock(0, -214 + f(4) * 0.6, 36, 0); eye(c, -13, -214 + f(4) * 0.6, 12, 8, G, 0.3); eye(c, 17, -214 + f(4) * 0.6, 11, 8, G, -0.3);
    crystal(c, -26, -238 + f(4) * 0.6, -0.5, 44, 10, G); crystal(c, 2, -246 + f(4) * 0.6, 0, 54, 12, G); crystal(c, 28, -238 + f(4) * 0.6, 0.5, 44, 10, G);
    rock(-84, -148 + f(1) - a * 10, 32, -0.4); crystal(c, -98, -168 + f(1) - a * 10, -0.5, 38, 10, G); rock(-108, -94 + f(0) - a * 50, 38, 0.2); 
  },
  // clockwork serpent-eel devouring time
  chronos(c, w, a, r) {
    const T = r ? '#e0483c' : '#1fa8a0', G = '#ffcb45';
    shadow(c, 74);
    const gear = (x: number, y: number, R: number, q: number, col: string) => at(c, x, y, q, () => { form(c, star(0, 0, 12, R, R * 0.8), col, { d: 4 }); form(c, ell(0, 0, R * 0.45), shade(col, -0.4), { d: 2 }); });
    gear(-52, -150, 52, w / 12, '#b8792a'); gear(50, -168, 36, -w / 12, '#d99a3a');
    const seg2: [number, number, number][] = [[-74, -14, 15], [-50, -22, 21], [-18, -30, 27], [18, -36, 31], [38, -64, 33], [28, -100, 34], [6, -130, 34]];
    seg2.forEach(([x, y, q], i) => { const dx = S(w + i * 0.8) * 5; form(c, ell(x + dx, y, q, q * 0.92), i % 2 ? T : shade(T, -0.18), { y: [y - q, y + q], d: 7, lw: 4 }); form(c, svg(`M${x + dx - q * 0.7} ${y - q * 0.5}L${x + dx - q * 0.9} ${y - q * 1.25}L${x + dx - q * 0.1} ${y - q * 0.85}Z`), G, { d: 2 }); form(c, ell(x + dx + q * 0.2, y + q * 0.15, q * 0.42), '#fff3d0', { d: 2, lw: 2.5 }); at(c, x + dx + q * 0.2, y + q * 0.15, w + i, () => { seg(c, INK, 2.5, 0, 0, 0, -q * 0.3); seg(c, '#e0483c', 2, 0, 0, q * 0.2, 0); }); });
    at(c, 8, -176, S(w) * 0.05 - a * 0.1, () => {
      glow(c, 0, -10, 100, G, 0.3);
      form(c, svg(`M-20 14Q20 ${40 + a * 26} 74 ${22 + a * 30}L70 ${6 + a * 14}L0 0Z`), shade(T, -0.2), { d: 5 });
      c.fillStyle = '#3a0c2c'; if (a) c.fill(svg(`M0 0L66 ${4}L68 ${14 + a * 14}Q30 ${22 + a * 16} 0 14Z`));
      form(c, blob(-52, -30, -20, -60, 30, -52, 72, -24, 82, -2, 60, 10, 0, 10, -40, 14), T, { y: [-60, 12], d: 9, lw: 4 });
      for (const k of [20, 36, 52, 66]) form(c, poly(k - 6, 5, k, 24, k + 6, 5), '#fff', { d: 1.5, lw: 2 });
      form(c, svg('M-16 -52Q-50 -66 -58 -100Q-20 -96 10 -58Z'), G, { d: 5 }); form(c, svg('M14 -54Q10 -84 30 -106Q46 -78 36 -46Z'), G, { d: 5 });
      form(c, ell(14, -22, 25), G, { d: 4, lw: 4 }); form(c, ell(14, -22, 18), '#fff8dc', { hi: 0, d: 3 }); at(c, 14, -22, -w * 2, () => seg(c, INK, 4, 0, 0, 0, -13)); at(c, 14, -22, w, () => seg(c, '#e0483c', 4, 0, 0, 9, 0)); core(c, 14, -22, 5, r ? '#ff3b2e' : '#2ff0d0', 2);
      c.fillStyle = INK; c.fill(ell(68, -16, 4, 3));
    });
  },
  // faceted dragon with stained-glass wings
  dragon(c, w, a, r) {
    const K = r ? '#ff5ab0' : '#35c8f5', D = r ? '#a3247c' : '#2a62d8', f = S(w) * 18;
    shadow(c, 76, 0, 0.28);
    c.save(); c.translate(0, -18 + S(w) * 4);
    for (const s of [-1, 1]) at(c, s * 26, -138, 0, () => {
      form(c, poly(0, 0, 40, -70 - f, 104, -96 - f, 92, -52 - f * 0.6, 116, -30 - f * 0.3, 84, -8, 88, 24, 52, 14, 34, 40, 8, 26), D, { y: [-110, 40], d: 7, lw: 4 });
      for (const [p, q] of [[poly(12, -4, 44, -58 - f, 84, -76 - f, 58, -20), '#8ff0ff'], [poly(16, 4, 62, -14, 98, -30 - f * 0.3, 74, -4), '#c79bff'], [poly(14, 12, 74, 2, 76, 14, 42, 6), '#ffb8ec']] as [Path2D, string][]) { c.fillStyle = q; c.globalAlpha = 0.85; c.fill(p); c.globalAlpha = 1; line(c, p, INK, 2.5); }
    }, s, 1);
    form(c, blob(-20, -40, 20, -40, 24, -10, 60, 0, 92, -18 + S(w) * 6, 70, 14, 10, 18, -20, 0), D, { d: 5 }); crystal(c, 88, -8 + S(w) * 6, 1.1, 34, 10, '#8ff0ff');
    for (const x of [-30, 26]) { form(c, limb(x, -56, x + 4, -10, 18, 13), D, { d: 5 }); for (const k of [-8, 4, 16]) form(c, poly(x + k - 5, -4, x + k + 4, 12, x + k + 8, -4), '#fff', { d: 1, lw: 2 }); }
    form(c, blob(-44, -110, -24, -150, 26, -150, 46, -108, 34, -40, 0, -26, -34, -40), K, { y: [-152, -26], d: 10, lw: 4 });
    for (let i = 0; i < 4; i++) form(c, poly(-22 + i * 3, -128 + i * 24, 24 - i * 3, -128 + i * 24, 16 - i * 2, -108 + i * 24, -14 + i * 2, -108 + i * 24), i % 2 ? '#d9fbff' : '#b0ecff', { d: 2, lw: 2.5 });
    crystal(c, -40, -138, -0.8, 40, 11, '#c79bff'); crystal(c, 42, -138, 0.8, 40, 11, '#c79bff');
    form(c, limb(0, -140, 8, -180, 24, 20), K, { d: 6 });
    at(c, 12, -196, -a * 0.2, () => {
      form(c, svg(`M-20 10Q16 ${28 + a * 22} 56 ${18 + a * 24}L54 4L0 -2Z`), D, { d: 4 }); if (a) glow(c, 56, 12, 60, '#8ff0ff', 1);
      form(c, poly(-34, -20, -16, -44, 20, -40, 52, -18, 66, -6, 60, 8, 14, 10, -26, 12), K, { y: [-44, 12], d: 7, lw: 4 });
      for (const k of [22, 36, 50]) form(c, poly(k - 5, 5, k, 18, k + 5, 5), '#fff', { d: 1, lw: 2 });
      crystal(c, -22, -34, -0.9, 52, 11, '#c79bff'); crystal(c, -4, -42, -0.45, 60, 11, '#8ff0ff'); crystal(c, 14, -40, 0, 34, 8, '#ffb8ec');
      eye(c, 18, -16, 12, 9, '#fff06a', 0.3); c.fillStyle = INK; c.fill(ell(56, -8, 3.5, 2.5));
    });
    c.restore();
  },
  // kraken king
  abyssal(c, w, a, r) {
    const K = r ? '#b02a6e' : '#16706e', L = r ? '#ffb03a' : '#5dffd2';
    shadow(c, 84);
    for (let i = 0; i < 6; i++) {
      const s = i < 3 ? -1 : 1, k = i % 3, x0 = s * (16 + k * 16), x1 = s * (52 + k * 26), up = a * (30 + k * 14), y1 = -14 - up - S(w + i) * 10;
      const col = shade(K, k * -0.1);
      form(c, svg(`M${x0 - 12} -64Q${x1} ${-60 - k * 8} ${x1 + s * 8} ${y1}Q${x1 + s * 22} ${y1 + 14} ${x1 + s * 30} ${y1 - 12}Q${x1 + s * 34} ${y1 + 26} ${x1 - s * 6} ${y1 + 14}Q${x1 - s * 16} ${-26} ${x0 + 12} -30Z`), col, { d: 5, lw: 4 });
      for (const q of [0.35, 0.6]) form(c, ell(x0 + (x1 - x0) * q + s * 4, -44 + q * 12, 5, 4), '#ffd0e8', { d: 1, lw: 2 });
    }
    glow(c, 0, -120, 120, L, 0.25);
    form(c, blob(-50, -110, -30, -132, 30, -132, 52, -108, 44, -44, 0, -26, -44, -44), '#3a2c78', { y: [-134, -28], d: 9, lw: 4 });
    form(c, svg('M-34 -118L0 -104L34 -118L24 -62L0 -46L-24 -62Z'), '#ffc23d', { y: [-120, -46], metal: true, d: 5 }); core(c, 0, -84, 12, L);
    at(c, 66, -96 - a * 20, 0.12, () => { seg(c, INK, 10, 0, 86, 0, -76); seg(c, '#ffc23d', 5, 0, 86, 0, -76); form(c, svg('M-26 -76Q-28 -110 -20 -126L-14 -96L-5 -94L0 -138L5 -94L14 -96L20 -126Q28 -110 26 -76L0 -66Z'), '#ffc23d', { y: [-138, -66], metal: true, d: 4 }); core(c, 0, -82, 7, L); });
    form(c, limb(40, -118, 64, -92 - a * 20, 13, 12), K, { d: 4 }); form(c, limb(-42, -118, -66 - a * 8, -90 - a * 50, 13, 12), K, { d: 4 }); glow(c, -68 - a * 8, -94 - a * 52, 40, L, a * 0.8 + 0.2);
    form(c, svg('M-44 -160Q-52 -228 4 -234Q58 -228 50 -160Q44 -132 4 -128Q-38 -132 -44 -160Z'), shade(K, 0.1), { y: [-234, -128], d: 10, lw: 4 });
    for (const [x, y, q] of [[-24, -206, 6], [-6, -216, 4], [28, -210, 5], [-34, -186, 4]]) { c.fillStyle = rgbaL(L); c.fill(ell(x, y, q)); }
    for (let i = 0; i < 5; i++) { const x = -26 + i * 15; form(c, limb(x, -146, x + S(w + i) * 6, -112 + (i % 2) * 8, 8, 4), K, { d: 3 }); }
    eye(c, -14, -168, 14, 10, L, 0.35); eye(c, 26, -168, 12, 10, L, -0.35);
    form(c, poly(-46, -196, -58, -238, -30, -220, -16, -256, 4, -226, 24, -256, 38, -220, 64, -238, 52, -196, 4, -208), '#ffc23d', { y: [-254, -196], metal: true, d: 4 });
    core(c, 4, -218, 6, '#ff4fa0');
  },
  // floating six-armed mage construct
  titan(c, w, a, r) {
    const P = r ? '#d42a6a' : '#7a3be0', G = '#ffcf4a', L = r ? '#ffef5a' : '#6ff5ff', b = S(w) * 6 - 20;
    shadow(c, 66, 0, 0.26);
    c.save(); c.translate(0, b);
    at(c, 0, -140, w / 8, () => { line(c, ell(0, 0, 92), INK, 9); line(c, ell(0, 0, 92), G, 5); line(c, star(0, 0, 6, 88, 50), L, 3); for (let i = 0; i < 8; i++) at(c, C((i * TAU) / 8) * 92, S((i * TAU) / 8) * 92, (i * TAU) / 8, () => form(c, poly(0, -9, 9, 0, 0, 9, -9, 0), L, { d: 1.5, lw: 2.5 })); });
    glow(c, 0, -140, 130, L, 0.3);
    form(c, svg(`M-28 -84Q-50 -36 -30 0L-12 -14L${S(w) * 4} 18L14 -14L32 0Q50 -36 28 -84Z`), P, { y: [-86, 14], d: 8, lw: 4 });
    form(c, poly(-10, -80, 10, -80, 6, -20, 0, -4, -6, -20), G, { d: 2 });
    [[-1, -150, 0], [1, -150, 1], [-1, -124, 2], [1, -124, 3], [-1, -98, 4], [1, -98, 5]].forEach(([s, y, i]) => {
      const spread = 72 - Math.abs(y + 124) * 0.35, hx = s * (spread + 12 + a * 8), hy = y - 6 + (y + 124) * 0.9 - a * 22 + S(w + i) * 5;
      form(c, limb(s * 30, y, s * spread * 0.78, y + 12, 11, 9), P, { d: 4 }); form(c, limb(s * spread * 0.78, y + 12, hx, hy, 10, 12), G, { d: 3 });
      form(c, ell(hx, hy, 13), P, { d: 3 }); core(c, hx, hy - 20, 6 + a * 4, i % 2 ? L : '#ff7af0', 2.5);
    });
    form(c, svg('M-46 -158Q0 -178 46 -158L32 -84Q0 -70 -32 -84Z'), P, { y: [-172, -76], d: 9, lw: 4 });
    form(c, svg('M-30 -154Q0 -166 30 -154L20 -108L0 -92L-20 -108Z'), G, { y: [-162, -92], metal: true, d: 4 }); core(c, 0, -130, 13, L);
    form(c, svg('M-30 -186Q-32 -226 2 -228Q36 -226 34 -186L24 -164L2 -154L-20 -164Z'), G, { y: [-228, -154], metal: true, d: 6, lw: 4 });
    form(c, svg('M-20 -196L24 -196L20 -174L2 -164L-16 -174Z'), '#2c1666', { hi: 0 }); core(c, 2, -184, 9, L); c.fillStyle = INK; c.fill(ell(3, -184, 2.5, 6));
    form(c, svg('M-22 -214Q-60 -226 -62 -262Q-28 -256 -6 -228Z'), P, { d: 4 }); form(c, svg('M26 -214Q64 -226 66 -262Q32 -256 10 -228Z'), P, { d: 4 }); form(c, poly(-9, -224, 2, -268, 13, -224), G, { d: 3 });
    c.restore();
  },
  // war machine on treads
  prime(c, w, a, r) {
    const R = r ? '#3a3f58' : '#d8362e', M = '#aebbd6', L = r ? '#ff3b2e' : '#4dc8ff', b = S(w * 2) * 1.5;
    shadow(c, 96);
    for (const x of [-52, 52]) { form(c, rr(x - 38, -44, 76, 44, 20), '#39406b', { d: 6, lw: 4 }); for (let i = 0; i < 4; i++) { form(c, ell(x - 24 + i * 16, -20, 8), '#8a97b8', { d: 2, lw: 2.5 }); at(c, x - 24 + i * 16, -20, w, () => seg(c, INK, 2, -5, 0, 5, 0)); } }
    c.save(); c.translate(0, b);
    form(c, rr(-44, -70, 88, 34, 8), '#54628e', { d: 5 });
    for (const s of [-1, 1]) at(c, s * 62, -176, 0, () => { form(c, rr(-28, -34, 56, 44, 8), R, { y: [-34, 10], d: 6, lw: 4 }); for (const [x, y] of [[-14, -22], [0, -22], [14, -22], [-14, -6], [0, -6], [14, -6]]) { form(c, ell(x, y, 6), '#1c2040', { hi: 0, lw: 2.5 }); form(c, ell(x, y, 3), a ? '#ffe14d' : '#ff8a2a', { hi: 0, lo: 0, lw: 0 }); } });
    form(c, svg('M-60 -168L60 -168L74 -128L48 -66L-48 -66L-74 -128Z'), R, { y: [-168, -64], d: 11, lw: 4 });
    form(c, svg('M-44 -160L44 -160L30 -108L-30 -108Z'), M, { y: [-160, -108], metal: true, d: 5 });
    form(c, star(0, -116, 6, 30, 26), '#39406b', { d: 4, lw: 4 }); core(c, 0, -116, 17 + a * 4, L); line(c, poly(0, -128, 10, -110, -10, -110), '#fff', 3);
    for (const x of [-34, -22, 22, 34]) seg(c, '#ffc23d', 5, x, -90, x * 0.95, -76);
    for (const s of [-1, 1]) {
      const y = -110 - a * 26; form(c, limb(s * 74, -142, s * 92, y, 16, 15), M, { y: [-160, -90], metal: true, d: 5 });
      at(c, s * 96, y + 8, s * -0.12, () => { form(c, rr(-20, -20, 40, 46, 8), R, { d: 6, lw: 4 }); form(c, rr(-14, 22, 28, 34, 4), '#54628e', { y: [22, 56], metal: true, d: 4 }); form(c, rr(-18, 48, 36, 12, 4), '#ffc23d', { d: 2 }); glow(c, 0, 60, 30 + a * 24, L, 0.5 + a * 0.5); });
    }
    form(c, svg('M-28 -176L-32 -208L-14 -224L18 -224L36 -208L32 -176L16 -166L-12 -166Z'), M, { y: [-224, -166], metal: true, d: 5, lw: 4 });
    form(c, poly(-26, -204, 30, -204, 26, -188, -22, -188), INK, { hi: 0, lo: 0 }); c.fillStyle = L; c.fill(poly(-22, -201, -2, -198, -4, -192, -18, -192)); c.fill(poly(26, -201, 8, -198, 10, -192, 22, -192)); glow(c, 2, -196, 40, L, 0.8);
    form(c, poly(-30, -212, -60, -250, -14, -226), R, { d: 4 }); form(c, poly(34, -212, 64, -250, 18, -226), R, { d: 4 }); form(c, poly(-6, -222, 2, -254, 10, -222), '#ffc23d', { d: 2 });
    for (const x of [-6, 2, 10]) seg(c, INK, 3, x, -182, x, -172);
    c.restore();
  },
  // final: throne god, golden mask and four wings
  overlord(c, w, a, r) {
    const K = r ? '#7a0f3c' : '#2a2160', G = '#ffcf4a', L = r ? '#ff3d5e' : '#63ffb4', b = S(w) * 6 - 22;
    shadow(c, 84, 0, 0.28);
    c.save(); c.translate(0, b);
    glow(c, 0, -150, 170, L, 0.35);
    for (const s of [-1, 1]) for (const [y, q, len] of [[-150, -0.35, 1.12], [-120, 0.4, 0.88]]) at(c, s * 24, y, 0, () => at(c, 0, 0, q - S(w) * 0.12 - a * 0.25, () => { for (let i = 4; i >= 0; i--) at(c, 0, 0, i * 0.2 - 0.15, () => form(c, svg(`M0 -8Q${50 * len} -24 ${(112 - i * 9) * len} ${-2}Q${56 * len} 14 0 10Z`), i % 2 ? shade(G, -0.18) : G, { d: 3, lw: 3 })); }), s, 1);
    at(c, 2, -214, 0, () => { line(c, ell(0, 0, 58), INK, 11); line(c, ell(0, 0, 58), G, 6); for (let i = 0; i < 12; i++) at(c, 0, 0, (i * TAU) / 12 + w / 12, () => form(c, poly(-6, -60, 0, i % 2 ? -76 : -92, 6, -60), i % 2 ? L : G, { d: 1.5, lw: 2.5 })); });
    form(c, svg(`M-34 -110Q-76 -40 -62 4Q-40 -8 -28 8Q-14 -6 ${S(w) * 4} 14Q14 -6 30 8Q42 -8 64 4Q76 -40 34 -110Z`), K, { y: [-112, 10], d: 10, lw: 4 });
    form(c, svg('M-14 -104L14 -104L22 -8L0 6L-22 -8Z'), L, { y: [-104, 6], d: 4 }); form(c, poly(-8, -100, 8, -100, 10, -30, 0, -14, -10, -30), G, { y: [-100, -14], metal: true, d: 2 });
    form(c, svg('M-52 -170Q0 -190 52 -170L34 -96Q0 -84 -34 -96Z'), K, { y: [-182, -90], d: 9, lw: 4 });
    form(c, svg('M-36 -166Q0 -178 36 -166L24 -118L0 -100L-24 -118Z'), G, { y: [-172, -100], metal: true, d: 5 }); core(c, 0, -142, 14 + a * 3, L);
    for (const s of [-1, 1]) { const hx = s * (76 + a * 10), hy = -124 - a * 62 + S(w + s) * 4; form(c, limb(s * 46, -156, s * 64, -128 - a * 20, 14, 12), K, { d: 5 }); form(c, limb(s * 64, -128 - a * 20, hx, hy, 12, 15), G, { d: 4 }); glow(c, hx, hy, 46, L, 0.4 + a * 0.6); form(c, ell(hx, hy, 15), K, { d: 4 }); form(c, svg(`M${s * 34} -178Q${s * 54} -200 ${s * 82} -186L${s * 72} -152L${s * 40} -156Z`), G, { y: [-196, -150], metal: true, d: 4, lw: 4 }); }
    form(c, svg('M-32 -206Q-34 -246 3 -248Q40 -246 38 -206Q36 -180 3 -164Q-30 -180 -32 -206Z'), G, { y: [-248, -164], metal: true, d: 7, lw: 4 });
    form(c, svg('M-8 -204L3 -212L14 -204L10 -180L3 -172L-4 -180Z'), shade(G, 0.35), { d: 2, lw: 2.5 });
    eye(c, -13, -210, 11, 8, L, 0.3); eye(c, 21, -210, 10, 8, L, -0.3);
    form(c, poly(-32, -234, -44, -278, -22, -254, -10, -296, 3, -260, 16, -296, 28, -254, 50, -278, 38, -234, 3, -244), shade(G, 0.1), { y: [-296, -234], metal: true, d: 4 }); core(c, 3, -252, 7, L);
    c.restore();
  },
};
const rgbaL = (h: string) => h + 'cc';
export const BOSS_BOX: [number, number, number] = [160, 320, 28];
