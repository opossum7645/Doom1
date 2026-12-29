import { Ctx, INK, TAU, at, blob, core, ell, eye, form, glow, limb, line, poly, rr, seg, shade, shadow, svg } from './pen';
import type { FamilyId } from '../data/types';
const S = Math.sin, C = Math.cos;
type Draw = (c: Ctx, w: number, a: number) => void;

/** Ten families. Origin at the feet, facing right; w = loop phase (radians), a = 1 for the attack pose. */
export const ENEMY_ART: Record<FamilyId, Draw> = {
  // small scarlet runner with oversized head and ears
  imp(c, w, a) {
    shadow(c, 18);
    const b = -Math.abs(S(w)) * 5;
    c.save(); c.translate(0, b);
    const tail = blob(-12, -20, -30, -22 + S(w) * 6, -40, -40 + S(w) * 6, -34, -40 + S(w) * 6, -24, -16);
    form(c, tail, '#d6324a', { d: 2 });
    form(c, poly(-34, -36 + S(w) * 6, -50, -46 + S(w) * 6, -38, -52 + S(w) * 6), '#ffb03a', { d: 2, lw: 2.5 });
    for (const [x, p] of [[6, 0], [-6, Math.PI]]) {
      const fx = x + S(w + p) * 11, up = Math.max(0, C(w + p)) * 7;
      form(c, limb(x, -16, fx, -5 - up - b, 5, 4.5), '#b3223f', { d: 2, lw: 2.5 });
      form(c, ell(fx + 3, -4 - up - b, 7, 4.5), '#5b1238', { d: 1.5, lw: 2.5 });
    }
    form(c, blob(-13, -28, 2, -32, 13, -26, 11, -10, -10, -10), '#e63f50', { d: 3 });
    const h = S(w) * 8 + a * 10;
    for (const [x, s] of [[-12, -1], [12, 1]]) {
      form(c, limb(x, -24, x + 9 + s * 3 + a * 5, -18 - h * s * 0.5 - a * 8, 4.5, 5), '#e63f50', { d: 2, lw: 2.5 });
      seg(c, '#fff2c9', 2.6, x + 12 + s * 3 + a * 5, -20 - h * s * 0.5 - a * 8, x + 19 + s * 3 + a * 5, -22 - h * s * 0.5 - a * 8);
    }
    form(c, poly(-14, -48, -40, -62, -20, -36), '#c42c48', { d: 2 });
    form(c, poly(14, -50, 34, -68, 22, -38), '#c42c48', { d: 2 });
    form(c, blob(-22, -58, 2, -66, 24, -56, 24, -34, 2, -26, -20, -34), '#f2505a', { y: [-66, -26], d: 5 });
    form(c, svg('M-8 -60Q-14 -72 -6 -80Q-2 -68 4 -62Z'), '#ffcf5a', { d: 2, lw: 2.5 });
    form(c, svg('M12 -61Q14 -74 24 -78Q22 -66 20 -58Z'), '#ffcf5a', { d: 2, lw: 2.5 });
    eye(c, -1, -47, 7, 6, '#ffe14d', 0.35); eye(c, 17, -47, 6, 6, '#ffe14d', -0.35);
    c.fillStyle = INK; c.fill(svg('M-4 -38Q8 -34 21 -38Q18 -27 8 -27Q-1 -28 -4 -38Z'));
    c.fillStyle = '#fff'; c.fill(poly(-1, -37, 3, -36, 1, -31)); c.fill(poly(12, -36, 17, -37, 15, -31));
    c.restore();
  },
  // walking furnace with tower shield arms
  brute(c, w, a) {
    shadow(c, 36);
    const b = -Math.abs(S(w)) * 3, r = S(w) * 0.05;
    for (const [x, p] of [[15, 0], [-15, Math.PI]]) {
      const up = Math.max(0, C(w + p)) * 7, fx = x + S(w + p) * 7;
      form(c, limb(x, -34, fx, -14 - up, 12, 13), '#5c6c92', { y: [-46, 0], metal: true, d: 3 });
      form(c, svg(`M${fx - 17} ${-up}L${fx - 13} ${-14 - up}L${fx + 14} ${-14 - up}L${fx + 20} ${-up}Z`), '#3e4a72', { d: 3 });
    }
    c.save(); c.translate(0, b); c.rotate(r);
    form(c, limb(32, -78, 46, -46 - a * 40, 13, 16), '#6f82ad', { d: 4 });
    form(c, blob(-40, -82, -24, -104, 24, -104, 42, -82, 34, -34, -30, -34), '#8496c0', { y: [-106, -32], metal: true, d: 7 });
    form(c, rr(-18, -66, 40, 24, 6), '#2a2f52', { hi: 0 });
    for (let i = 0; i < 4; i++) { seg(c, '#ff8a2a', 5, -11 + i * 9, -60, -11 + i * 9, -48); }
    glow(c, 2, -54, 30, '#ff7a1e', 0.7 + S(w) * 0.2);
    form(c, svg('M-20 -98Q-20 -122 4 -122Q28 -122 28 -98L24 -84L-16 -84Z'), '#6f82ad', { y: [-122, -84], metal: true, d: 4 });
    c.fillStyle = INK; c.fill(rr(-10, -105, 36, 11, 4)); eye(c, 4, -99, 6, 4, '#ff9a2e', 0.1); eye(c, 19, -99, 5, 4, '#ff9a2e', -0.1);
    form(c, svg('M-14 -116Q-34 -120 -40 -140Q-18 -136 -4 -122Z'), '#e8d9b5', { d: 3 });
    form(c, svg('M20 -118Q38 -122 44 -140Q50 -118 28 -108Z'), '#e8d9b5', { d: 3 });
    form(c, limb(-34, -80, -42 + a * 10, -46 - a * 46, 15, 17), '#8496c0', { y: [-96, -30], metal: true, d: 4 });
    for (const [x, y] of [[-42 + a * 10, -42 - a * 46], [48, -42 - a * 40]]) {
      form(c, blob(x - 19, y - 14, x, y - 20, x + 19, y - 14, x + 19, y + 14, x, y + 18, x - 19, y + 14), '#54628e', { d: 5 });
      for (const k of [-9, 0, 9]) form(c, poly(x + k - 4, y - 14, x + k, y - 24, x + k + 4, y - 14), '#ffc23d', { lw: 2, d: 1 });
    }
    c.restore();
  },
  // goblin hugging a bomb
  goblin(c, w, a) {
    shadow(c, 22);
    const b = -Math.abs(S(w)) * 6;
    c.save(); c.translate(0, b);
    for (const [x, p] of [[8, 0], [-8, Math.PI]]) {
      const fx = x + S(w + p) * 9, up = Math.max(0, C(w + p)) * 6;
      form(c, limb(x, -16, fx, -6 - up - b, 6, 5), '#7a4cc0', { d: 2, lw: 2.5 });
      form(c, ell(fx + 3, -4 - up - b, 9, 5), '#ff9d2e', { d: 2, lw: 2.5 });
    }
    form(c, blob(-17, -36, 0, -42, 16, -34, 15, -10, -14, -10), '#8d58d8', { d: 4 });
    form(c, poly(-22, -58, -52, -70 + S(w) * 4, -28, -44), '#7fd13a', { d: 3 });
    form(c, poly(20, -58, 44, -72 + S(w) * 4, 26, -44), '#7fd13a', { d: 3 });
    form(c, blob(-24, -68, 2, -76, 26, -66, 26, -44, 4, -36, -22, -42), '#9be84a', { y: [-76, -36], d: 5 });
    form(c, svg('M-26 -64Q-22 -84 2 -84Q28 -82 29 -62Q0 -72 -26 -64Z'), '#ff7a2e', { d: 3 });
    form(c, ell(-6, -58, 11, 11), '#fff', { hi: 0, lo: 0.15 }); form(c, ell(17, -57, 9, 10), '#fff', { hi: 0, lo: 0.15 });
    c.fillStyle = INK; c.fill(ell(-3, -57, 4 - a, 5 - a)); c.fill(ell(19, -56, 3.5 - a, 4.5 - a));
    c.fill(svg('M-8 -46Q8 -42 23 -47Q18 -36 6 -37Q-4 -38 -8 -46Z')); c.fillStyle = '#fff'; c.fill(svg('M-5 -45Q8 -41 20 -46L18 -42Q8 -38 -3 -42Z'));
    const hot = a ? '#ff3b2e' : '#2b3157';
    form(c, ell(4, -20, 18), hot, { y: [-38, -2], d: 6 });
    form(c, rr(-1, -42, 11, 8, 2), '#8a97b8', { d: 2, lw: 2.5 });
    seg(c, '#e8d9b5', 3, 5, -42, 8, -49, 15, -50); core(c, 16, -51, 3 + S(w * 2) * 1.4 + a * 3, '#ffb02e', 0);
    line(c, svg('M-2 -24L4 -15L10 -24M4 -15L4 -10'), a ? '#ffe14d' : '#ff5a3c', 3);
    form(c, ell(-13, -20, 6), '#9be84a', { d: 2, lw: 2.5 }); form(c, ell(21, -19, 6), '#9be84a', { d: 2, lw: 2.5 });
    c.restore();
  },
  // hooded spirit with ragged wings
  wraith(c, w, a) {
    shadow(c, 18, 0, 0.22);
    c.save(); c.translate(0, -26 + S(w) * 5);
    const f = S(w) * 16 - a * 12;
    glow(c, 0, -34, 56, '#38c6ff', 0.4);
    form(c, blob(-8, -44, -34, -66 - f, -62, -58 - f, -52, -42 - f * 0.4, -56, -28, -36, -28, -30, -16, -10, -24), '#2f7fe0', { d: 4 });
    form(c, blob(12, -44, 34, -68 - f, 58, -60 - f, 50, -44 - f * 0.4, 52, -30, 36, -30, 28, -18, 12, -24), '#2f7fe0', { d: 4 });
    form(c, blob(-16, -40, 14, -40, 18, -10, 8 + S(w) * 4, 6, 4, -4, -6 + S(w + 1) * 5, 16, -10, -2, -22 + S(w + 2) * 4, 4), '#59b8ff', { y: [-44, 14], d: 5 });
    form(c, svg('M-20 -46Q-24 -78 6 -80Q30 -76 26 -46Q20 -34 4 -32Q-14 -34 -20 -46Z'), '#7fd6ff', { y: [-80, -32], d: 5 });
    c.fillStyle = '#101a4a'; c.fill(svg('M-10 -48Q-10 -66 8 -67Q23 -64 21 -48Q16 -39 6 -39Q-6 -40 -10 -48Z'));
    eye(c, -1, -52, 6, 5, '#d9fbff', 0.35); eye(c, 14, -52, 5, 5, '#d9fbff', -0.35);
    c.restore();
  },
  // robed caster with a floating rifle-staff
  sniper(c, w, a) {
    shadow(c, 22);
    c.save(); c.translate(0, S(w) * 1.5);
    form(c, svg(`M-16 -62Q-30 -30 -28 -3Q-14 ${S(w) * 2} -4 -3Q10 3 24 -3Q26 -32 16 -62Z`), '#7a35d6', { y: [-64, 0], d: 5 });
    form(c, svg('M-4 -60L-6 -4L8 -3L8 -60Z'), '#ffc84a', { d: 2, lw: 2.5 });
    form(c, svg('M-26 -58Q0 -76 26 -58Q20 -44 0 -42Q-20 -44 -26 -58Z'), '#4d1fa0', { d: 3 });
    form(c, svg('M-20 -66Q-22 -90 0 -92Q24 -92 22 -66Q12 -56 0 -56Q-14 -56 -20 -66Z'), '#1c1548', { hi: 0.1 });
    form(c, svg('M-36 -80Q-10 -92 -12 -118Q4 -128 22 -116Q14 -100 38 -78Q0 -92 -36 -80Z'), '#9a52f2', { y: [-122, -78], d: 4 });
    form(c, svg('M-15 -96Q2 -102 19 -95L21 -88Q2 -94 -18 -88Z'), '#ffc84a', { lw: 2.5, d: 2 });
    core(c, 7, -73, 8, '#ff4fd8'); c.fillStyle = INK; c.fill(ell(9, -73, 2.4, 6));
    at(c, 14 - a * 6, -44, a ? 0 : 0.18, () => {
      form(c, rr(-24, -5, 66, 10, 4), '#c8d4ee', { y: [-6, 6], metal: true, d: 2 });
      form(c, poly(-26, -9, -10, -9, -8, 12, -24, 14), '#ffc84a', { d: 2 });
      form(c, svg('M40 -12L58 -8L52 0L58 8L40 12L44 0Z'), '#ffc84a', { d: 2 });
      core(c, 47, 0, 5 + a * 4, '#ff4fd8', 2);
    });
    form(c, ell(4 - a * 6, -42, 7), '#4d1fa0', { d: 2 }); form(c, ell(26 - a * 6, -40, 7), '#4d1fa0', { d: 2 });
    c.restore();
  },
  // quadruped colossus with crystal back
  beast(c, w, a) {
    shadow(c, 58);
    const b = S(w * 2) * 2;
    const leg = (x: number, p: number, far: boolean) => {
      const up = Math.max(0, C(w + p)) * 9, fx = x + S(w + p) * 10, col = far ? '#2d1f73' : '#4632a8';
      form(c, limb(x, -44, fx, -14 - up, 15, 12), col, { d: 4 });
      form(c, svg(`M${fx - 15} ${-up}Q${fx - 14} ${-15 - up} ${fx + 2} ${-15 - up}Q${fx + 18} ${-12 - up} ${fx + 19} ${-up}Z`), shade(col, -0.25), { d: 3 });
      for (const k of [2, 9, 16]) form(c, poly(fx + k - 3, -up - 4, fx + k + 4, -up + 1, fx + k - 3, -up + 1), '#d9fff4', { lw: 1.6, d: 0.5 });
    };
    leg(34, 0, true); leg(-26, Math.PI, true);
    c.save(); c.translate(0, b);
    for (const [x, y, h, r] of [[-44, -74, 34, -0.7], [-22, -92, 48, -0.35], [4, -98, 54, 0], [26, -90, 38, 0.35]]) {
      glow(c, x, y - 10, 34, '#2ff0d0', 0.4);
      at(c, x, y, r, () => { form(c, poly(-12, 14, -9, -h * 0.6, 0, -h, 10, -h * 0.55, 12, 14), '#35e0c8', { y: [-h, 14], d: 3 }); seg(c, 'rgba(255,255,255,.7)', 2, -2, -h * 0.85, -3, 4); });
    }
    form(c, blob(-66, -62, -44, -96, 4, -100, 42, -84, 50, -48, 20, -30, -40, -30), '#5a43cc', { y: [-100, -28], d: 9 });
    for (const [x, y, r] of [[-38, -62, 7], [-20, -46, 5], [-10, -72, 6], [-50, -52, 4]]) { c.fillStyle = 'rgba(53,224,200,.75)'; c.fill(ell(x, y, r)); }
    c.restore();
    leg(22, Math.PI, false); leg(-40, 0, false);
    at(c, 46, -62 + b * 1.4, a ? -0.15 : 0.04, () => {
      form(c, svg(`M-10 14Q14 ${26 + a * 14} 40 ${20 + a * 16}L44 ${8 + a * 6}L4 0Z`), '#3b2a94', { d: 4 });
      for (const k of [16, 26, 36]) form(c, poly(k - 4, 14 + a * 8, k, 4 + a * 4, k + 4, 14 + a * 8), '#fff', { lw: 1.8, d: 1 });
      form(c, blob(-26, -26, 6, -34, 34, -16, 50, -4, 48, 10, 20, 10, -20, 18), '#6a52e0', { y: [-34, 14], d: 6 });
      for (const k of [24, 34, 44]) form(c, poly(k - 4, 6, k, 17, k + 4, 6), '#fff', { lw: 1.8, d: 1 });
      form(c, svg('M8 -28Q24 -56 52 -52Q34 -40 26 -18Z'), '#e6ddff', { d: 3 });
      form(c, svg('M-8 -28Q-8 -56 14 -62Q6 -44 10 -26Z'), '#e6ddff', { d: 3 });
      eye(c, 14, -12, 9, 7, '#2ff0d0', 0.3); eye(c, 0, -4, 5, 4, '#2ff0d0', 0.3);
    });
  },
  // red & black plate, great sword and shield
  knight(c, w, a) {
    shadow(c, 28);
    const b = -Math.abs(S(w)) * 4;
    c.save(); c.translate(0, b);
    form(c, blob(-14, -80, 10, -80, 6, -40, -14 + S(w) * 4, -6, -40 + S(w) * 5, -10, -32, -50), '#8c1030', { y: [-84, -4], d: 4 });
    at(c, 28, -52, a ? 1.15 : -0.35 + S(w) * 0.06, () => {
      glow(c, 0, -46, 40, '#ff3a5e', 0.35);
      form(c, poly(-8, -8, -10, -78, 0, -98, 10, -78, 8, -8), '#ff5470', { y: [-98, -8], d: 4 }); seg(c, '#ffd9de', 3, 0, -86, 0, -12);
      form(c, rr(-20, -10, 40, 9, 3), '#ffc23d', { d: 2 }); form(c, rr(-4, -2, 8, 20, 3), '#3a2140', { d: 1 });
    });
    for (const [x, p] of [[9, 0], [-9, Math.PI]]) {
      const fx = x + S(w + p) * 12, up = Math.max(0, C(w + p)) * 8;
      form(c, limb(x, -36, fx, -12 - up - b, 9, 8), '#4a3566', { y: [-44, 0], metal: true, d: 3 });
      form(c, svg(`M${fx - 11} ${-up - b}L${fx - 9} ${-13 - up - b}L${fx + 5} ${-13 - up - b}L${fx + 19} ${-up - b}Z`), '#d42a4c', { d: 2 });
    }
    form(c, svg('M-25 -82Q0 -92 26 -82L16 -38L-14 -38Z'), '#3f2c5c', { y: [-88, -36], metal: true, d: 5 });
    form(c, poly(-9, -80, 12, -80, 7, -46, 1, -40, -5, -46), '#d42a4c', { d: 3 });
    form(c, limb(23, -78, 28, -52, 9, 9), '#4a3566', { d: 3 });
    form(c, svg('M-20 -92Q-22 -120 3 -122Q28 -120 26 -92L20 -80L4 -74L-12 -80Z'), '#4a3566', { y: [-122, -76], metal: true, d: 4 });
    form(c, svg('M-20 -98L4 -90L27 -98L24 -84L4 -76L-14 -84Z'), '#d42a4c', { d: 3 });
    eye(c, -4, -99, 7, 5, '#ffdf3f', 0.3); eye(c, 15, -99, 6, 5, '#ffdf3f', -0.3);
    form(c, svg('M-16 -112Q-42 -112 -46 -138Q-22 -136 -4 -121Z'), '#ffc23d', { d: 3 }); form(c, svg('M22 -114Q42 -116 46 -138Q26 -136 12 -121Z'), '#ffc23d', { d: 3 });
    form(c, ell(-26, -80, 14, 12), '#d42a4c', { d: 3 }); form(c, poly(-36, -88, -50, -98, -40, -76), '#ffc23d', { d: 2, lw: 2.5 });
    form(c, svg('M-46 -70L-18 -74L-12 -46Q-18 -26 -32 -20Q-46 -30 -48 -48Z'), '#54407c', { y: [-74, -20], metal: true, d: 4 });
    core(c, -30, -48, 7, '#ff4668');
    c.restore();
  },
  // translucent slug full of plasma
  leech(c, w, a) {
    shadow(c, 26);
    const s = S(w) * 4;
    glow(c, 0, -20, 50, '#ff4fd0', 0.45);
    form(c, blob(-46 - s, -10, -34, -28, -12, -34 - s, 14, -32, 30 + s, -20, 28 + s, -3, -10, -1, -38, -2), '#e63bb8', { y: [-38, 0], d: 6 });
    for (let i = 0; i < 4; i++) { const x = -30 + i * 14, r = 5 + S(w + i) * 1.5; core(c, x, -17 - i * 1.6 - s * 0.4, r, '#ffe04d', 2); }
    form(c, svg(`M12 -30Q14 ${-50 - s} 34 ${-46 - s}Q54 -42 50 -20Q46 -6 30 -6Q14 -10 12 -30Z`), '#ff6ad8', { y: [-50, -4], d: 5 });
    const m = 9 + a * 4;
    form(c, ell(42, -24, m * 0.72, m), '#4b0a4e', { hi: 0, d: 2 });
    for (let i = 0; i < 6; i++) { const q = (i * TAU) / 6; form(c, poly(42 + C(q) * m * 0.72, -24 + S(q) * m, 42 + C(q + 0.5) * m * 0.72, -24 + S(q + 0.5) * m, 42 + C(q + 0.25) * m * 0.25, -24 + S(q + 0.25) * m * 0.3), '#fff', { lw: 1.2, hi: 0, lo: 0 }); }
    for (const [x, r] of [[22, -0.5], [34, 0.1]]) at(c, x, -46 - s, r, () => { form(c, limb(0, 0, 0, -14, 3.5, 3), '#ff6ad8', { d: 1, lw: 2.5 }); core(c, 0, -17, 5, '#7dfcff', 2.5); });
  },
  // cloaked killer, twin neon daggers
  assassin(c, w, a) {
    shadow(c, 20);
    c.save(); c.translate(0, -Math.abs(S(w)) * 5); c.rotate(0.12);
    form(c, blob(-12, -66, 4, -66, 0, -38, -22 + S(w) * 5, -4, -50 + S(w) * 6, -14, -30, -44), '#241a52', { d: 4 });
    for (const [x, p] of [[6, 0], [-6, Math.PI]]) {
      const fx = x + S(w + p) * 16, up = Math.max(0, C(w + p)) * 8;
      form(c, limb(x, -30, fx, -5 - up, 6, 4.5), '#33276b', { d: 2 });
      form(c, svg(`M${fx - 6} ${-up}L${fx - 4} ${-8 - up}L${fx + 5} ${-8 - up}L${fx + 14} ${-up}Z`), '#1a1340', { d: 1, lw: 2.5 });
    }
    form(c, svg('M-15 -66Q0 -72 16 -66L10 -28L-10 -28Z'), '#3d2f80', { y: [-70, -26], d: 4 });
    seg(c, '#b84dff', 3.5, -13, -60, 8, -34); seg(c, '#b84dff', 3.5, 12, -60, -7, -34);
    for (const [x, y, r] of [[22 + a * 10, -46 - a * 12, a ? 1.3 : 0.7], [-16 + a * 24, -42 - a * 2, a ? 1.7 : 2.3]]) {
      form(c, limb(x > 15 ? 12 : -12, -60, x, y, 5, 5), '#33276b', { d: 2, lw: 2.5 });
      at(c, x, y, r, () => { glow(c, 0, -18, 24, '#d06bff', 0.6); form(c, svg('M-4 -2Q-9 -24 4 -40Q9 -20 4 -2Z'), '#e0a0ff', { d: 2, lw: 2.5 }); form(c, rr(-7, -4, 14, 5, 2), '#ffc23d', { lw: 2, d: 1 }); });
    }
    form(c, svg('M-20 -74Q-26 -104 -2 -112Q24 -112 26 -84Q24 -66 6 -62Q-14 -62 -20 -74Z'), '#33276b', { y: [-112, -62], d: 5 });
    form(c, svg('M-10 -106Q-34 -112 -40 -100Q-26 -100 -20 -88Z'), '#33276b', { d: 2 });
    c.fillStyle = '#0c0828'; c.fill(svg('M-8 -80Q-8 -98 10 -98Q24 -96 23 -82Q20 -72 8 -70Q-6 -72 -8 -80Z'));
    eye(c, 1, -84, 7, 4.5, '#d06bff', 0.3); eye(c, 17, -84, 5.5, 4.5, '#d06bff', -0.3);
    form(c, svg('M-16 -70Q4 -58 22 -70L20 -60Q2 -50 -16 -60Z'), '#b84dff', { d: 2, lw: 2.5 });
    c.restore();
  },
  // demon marshal with burning banner
  commander(c, w, a) {
    shadow(c, 32);
    const b = S(w) * 2;
    c.save(); c.translate(0, b);
    seg(c, INK, 9, -30, -4, -34, -146); seg(c, '#d99a3a', 4.5, -30, -4, -34, -146);
    form(c, svg(`M-34 -142Q-56 ${-136 + S(w) * 4} -78 ${-144 + S(w + 1) * 5}L-68 ${-120 + S(w) * 4}L-80 ${-98 + S(w + 1) * 5}Q-56 ${-92 + S(w) * 4} -33 -98Z`), '#e8332c', { d: 4 });
    form(c, poly(-54, -130, -46, -118, -54, -106, -62, -118), '#ffc23d', { d: 1.5, lw: 2.5 }); form(c, poly(-41, -144, -34, -164, -27, -144), '#ffc23d', { d: 2 });
    for (const [x, p] of [[10, 0], [-10, Math.PI]]) {
      const fx = x + S(w + p) * 8, up = Math.max(0, C(w + p)) * 5;
      form(c, limb(x, -36, fx, -12 - up - b, 10, 9), '#7c1f1c', { d: 3 });
      form(c, svg(`M${fx - 13} ${-up - b}L${fx - 10} ${-14 - up - b}L${fx + 8} ${-14 - up - b}L${fx + 17} ${-up - b}Z`), '#33182e', { d: 2 });
    }
    form(c, svg('M-32 -86Q0 -100 34 -86L20 -34Q0 -28 -18 -34Z'), '#c9402a', { y: [-94, -30], d: 6 });
    form(c, svg('M-20 -84Q2 -92 24 -84L16 -52L2 -42L-12 -52Z'), '#ffb531', { y: [-90, -42], metal: true, d: 4 });
    core(c, 3, -68, 8, '#ff5a1e');
    form(c, limb(30, -82, 46, -66 - a * 40, 10, 11), '#c9402a', { d: 3 }); glow(c, 48, -72 - a * 42, 34, '#ff7a1e', 0.8);
    form(c, svg(`M38 ${-68 - a * 40}Q34 ${-90 - a * 40} 48 ${-102 - a * 40 + S(w) * 4}Q50 ${-90 - a * 40} 60 ${-88 - a * 40}Q62 ${-72 - a * 40} 50 ${-64 - a * 40}Z`), '#ffb531', { d: 3 });
    form(c, limb(-28, -82, -32, -58, 11, 11), '#c9402a', { d: 3 });
    form(c, blob(-22, -112, 2, -124, 28, -112, 26, -88, 6, -78, -18, -88), '#e8533a', { y: [-122, -78], d: 5 });
    form(c, svg('M-14 -112Q-46 -106 -50 -142Q-34 -128 -4 -122Z'), '#33182e', { d: 3 }); form(c, svg('M20 -114Q50 -106 56 -142Q40 -128 10 -122Z'), '#33182e', { d: 3 });
    eye(c, -3, -102, 8, 6, '#ffe14d', 0.35); eye(c, 17, -102, 7, 6, '#ffe14d', -0.35);
    c.fillStyle = INK; c.fill(svg('M-6 -92Q8 -88 22 -92Q16 -80 6 -81Q-2 -82 -6 -92Z')); c.fillStyle = '#fff'; c.fill(poly(-2, -91, 3, -90, 1, -84)); c.fill(poly(13, -90, 18, -91, 15, -84));
    form(c, svg('M-42 -92Q-30 -106 -16 -94L-20 -78L-40 -76Z'), '#ffb531', { y: [-104, -76], metal: true, d: 3 }); form(c, svg('M22 -94Q38 -104 48 -90L44 -76L26 -78Z'), '#ffb531', { y: [-104, -76], metal: true, d: 3 });
    c.restore();
  },
};

/** half-width, height above feet, depth below feet of each frame in world units */
export const ENEMY_BOX: Record<FamilyId, [number, number, number]> = {
  imp: [54, 90, 10], brute: [72, 148, 16], goblin: [56, 96, 12], wraith: [68, 128, 10], sniper: [78, 128, 12],
  beast: [104, 160, 22], knight: [100, 162, 14], leech: [66, 78, 12], assassin: [72, 122, 12], commander: [88, 172, 14],
};
